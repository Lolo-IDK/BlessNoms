const express = require("express");
const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const Reservation = require("../models/Reservation");
const { requireAuth, requireRole } = require("../middleware/auth");
const { listingJSON, reservationJSON } = require("../serializers");
const { STATUSES, canTransition, canActorSetStatus } = require("../lib/reservationRules");

const router = express.Router();
const DONOR_FIELDS = "name role organization area verified";

function makeCode() {
  return `BN-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

async function reload(listingId) {
  return Listing.findById(listingId).populate("donor", DONOR_FIELDS);
}

router.get("/", requireAuth, async (req, res) => {
  const filter = {};

  if (req.user.role === "recipient") {
    filter.recipient = req.user._id;
  } else if (req.user.role === "donor") {
    const listingIds = await Listing.find({ donor: req.user._id }).distinct("_id");
    filter.listing = { $in: listingIds };
  }

  const reservations = await Reservation.find(filter)
    .sort({ createdAt: -1 })
    .populate("listing")
    .populate("recipient", DONOR_FIELDS);

  res.json({ reservations: reservations.map(reservationJSON) });
});

router.post("/", requireAuth, requireRole("recipient"), async (req, res) => {
  const { listingId, note } = req.body ?? {};
  const portions = Number(req.body?.portions);

  if (!mongoose.isValidObjectId(listingId)) {
    return res.status(400).json({ error: "That listing identifier is not valid." });
  }
  if (!Number.isInteger(portions) || portions < 1) {
    return res.status(400).json({ error: "Choose at least one portion." });
  }

  // Atomic decrement: two recipients cannot claim the same portions.
  const listing = await Listing.findOneAndUpdate(
    { _id: listingId, status: "available", portions: { $gte: portions } },
    { $inc: { portions: -portions } },
    { returnDocument: "after" },
  );

  if (!listing) {
    const exists = await Listing.findById(listingId);
    if (!exists) return res.status(404).json({ error: "Listing not found." });
    if (exists.status !== "available") {
      return res
        .status(409)
        .json({ error: "This listing is no longer available." });
    }
    return res.status(409).json({
      error: `Only ${exists.portions} ${exists.unit} left — choose a smaller quantity.`,
    });
  }

  if (listing.portions === 0) {
    await Listing.updateOne({ _id: listing._id }, { $set: { status: "reserved" } });
  }

  let reservation;
  try {
    for (let attempt = 0; attempt < 5 && !reservation; attempt += 1) {
      try {
        reservation = await Reservation.create({
          listing: listing._id,
          recipient: req.user._id,
          portions,
          code: makeCode(),
          note: note?.trim().slice(0, 500) ?? "",
        });
      } catch (error) {
        if (error.code !== 11000 || attempt === 4) throw error;
      }
    }
  } catch (error) {
    await Listing.updateOne(
      { _id: listing._id },
      { $inc: { portions }, $set: { status: "available" } },
    );
    throw error;
  }

  await reservation.populate([
    { path: "listing" },
    { path: "recipient", select: DONOR_FIELDS },
  ]);

  return res.status(201).json({
    reservation: reservationJSON(reservation),
    listing: listingJSON(await reload(listing._id)),
  });
});

router.patch("/:id/status", requireAuth, async (req, res) => {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: "Unknown reservation status." });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "That reservation identifier is not valid." });
  }

  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ error: "Reservation not found." });

  const listing = await Listing.findById(reservation.listing);
  if (!listing) return res.status(404).json({ error: "The listing no longer exists." });

  const isRecipient = reservation.recipient.toString() === req.user._id.toString();
  const isDonor = listing.donor.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!canActorSetStatus(status, { isRecipient, isDonor, isAdmin })) {
    return res.status(403).json({
      error:
        status === "cancelled"
          ? "Only the recipient can cancel this claim."
          : "Only the donor can update collection status.",
    });
  }

  if (!canTransition(reservation.status, status)) {
    return res.status(400).json({
      error: `Cannot move a ${reservation.status} reservation to ${status}.`,
    });
  }

  const updated = await Reservation.findOneAndUpdate(
    { _id: reservation._id, status: reservation.status },
    { $set: { status } },
    { returnDocument: "after" },
  );
  if (!updated) {
    return res
      .status(409)
      .json({ error: "That reservation changed. Refresh and try again." });
  }

  if (status === "cancelled") {
    await Listing.updateOne(
      { _id: listing._id, status: { $ne: "closed" } },
      { $inc: { portions: updated.portions }, $set: { status: "available" } },
    );
  }

  await updated.populate([
    { path: "listing" },
    { path: "recipient", select: DONOR_FIELDS },
  ]);

  res.json({
    reservation: reservationJSON(updated),
    listing: listingJSON(await reload(listing._id)),
  });
});

module.exports = router;