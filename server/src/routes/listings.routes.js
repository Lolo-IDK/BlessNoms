const express = require("express");
const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const Store = require("../models/Store");
const Reservation = require("../models/Reservation");
const { requireAuth, requireRole } = require("../middleware/auth");
const { listingJSON } = require("../serializers");

const router = express.Router();

const CATEGORIES = ["bakery", "produce", "prepared", "dairy", "pantry", "beverages"];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DONOR_FIELDS = "name role organization area verified";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function validateDraft(body, { partial = false } = {}) {
  const errors = [];
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || has("title")) {
    if (!body.title?.trim()) errors.push("Give the listing a title.");
  }
  if (!partial || has("category")) {
    if (!CATEGORIES.includes(body.category)) errors.push("Choose a valid category.");
  }
  if (!partial || has("pickupStart")) {
    if (!TIME_PATTERN.test(body.pickupStart ?? "")) {
      errors.push("Pickup start must be a time like 18:30.");
    }
  }
  if (!partial || has("pickupEnd")) {
    if (!TIME_PATTERN.test(body.pickupEnd ?? "")) {
      errors.push("Pickup end must be a time like 20:00.");
    }
  }
  if (!partial || has("portions")) {
    const portions = Number(body.portions);
    if (!Number.isFinite(portions) || portions <= 0) {
      errors.push("Quantity must be more than zero.");
    }
  }
  if (has("price") && (Number.isNaN(Number(body.price)) || Number(body.price) < 0)) {
    errors.push("Price cannot be negative.");
  }
  if (has("weightKg") && (Number.isNaN(Number(body.weightKg)) || Number(body.weightKg) < 0)) {
    errors.push("Weight cannot be negative.");
  }
  if (has("retailValue") && (Number.isNaN(Number(body.retailValue)) || Number(body.retailValue) < 0)) {
    errors.push("Retail value cannot be negative.");
  }
  return errors;
}

function pickFields(body) {
  const allowed = [
    "title",
    "description",
    "category",
    "unit",
    "weightKg",
    "retailValue",
    "price",
    "pickupStart",
    "pickupEnd",
    "dayLabel",
    "listedAgo",
    "tags",
    "allergens",
    "image",
  ];
  const patch = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      patch[key] = body[key];
    }
  }
  if (Array.isArray(body.tags)) patch.tags = body.tags.map(String).slice(0, 12);
  if (Array.isArray(body.allergens)) {
    patch.allergens = body.allergens.map(String).slice(0, 12);
  }
  return patch;
}

router.get("/", async (req, res) => {
  const { category, area, q, status, sort } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (status) filter.status = status;
  if (area) {
    const stores = await Store.find({ area }).select("slug");
    filter.storeSlug = { $in: stores.map((store) => store.slug) };
  }
  if (q?.trim()) {
    const pattern = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [{ title: pattern }, { description: pattern }, { tags: pattern }];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    portions: { portions: -1 },
    pickup: { pickupStart: 1 },
  };
  const listings = await Listing.find(filter)
    .sort(sortMap[sort] ?? sortMap.newest)
    .populate("donor", DONOR_FIELDS);

  res.json({ listings: listings.map(listingJSON) });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "That listing identifier is not valid." });
  }
  const listing = await Listing.findById(req.params.id).populate("donor", DONOR_FIELDS);
  if (!listing) return res.status(404).json({ error: "Listing not found." });
  res.json({ listing: listingJSON(listing) });
});

router.post("/", requireAuth, requireRole("donor"), async (req, res) => {
  const body = req.body ?? {};
  const errors = validateDraft(body);
  if (!body.storeId) errors.push("Choose a pickup store.");
  if (errors.length) return res.status(400).json({ error: errors[0] });

  const store = await Store.findOne({ slug: body.storeId });
  if (!store) return res.status(400).json({ error: "That pickup store is not registered." });

  const listing = await Listing.create({
    ...pickFields(body),
    storeSlug: store.slug,
    portions: Number(body.portions),
    unit: body.unit?.trim() || "portions",
    pickupStart: body.pickupStart,
    pickupEnd: body.pickupEnd,
    donor: req.user._id,
    status: "available",
    dayLabel: "Today",
    listedAgo: "just now",
  });

  await listing.populate("donor", DONOR_FIELDS);
  return res.status(201).json({ listing: listingJSON(listing) });
});

router.put("/:id", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "That listing identifier is not valid." });
  }
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });

  const isOwner = listing.donor.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ error: "You can only edit your own listings." });
  }

  const body = req.body ?? {};
  const errors = validateDraft(body, { partial: true });
  if (errors.length) return res.status(400).json({ error: errors[0] });

  if (body.storeId && body.storeId !== listing.storeSlug) {
    const store = await Store.findOne({ slug: body.storeId });
    if (!store) return res.status(400).json({ error: "That pickup store is not registered." });
    listing.storeSlug = store.slug;
  }

  Object.assign(listing, pickFields(body));
  if (body.portions !== undefined) listing.portions = Number(body.portions);
  if (body.unit !== undefined) listing.unit = String(body.unit).trim() || listing.unit;

  if (listing.status !== "closed") {
    listing.status = listing.portions > 0 ? "available" : "reserved";
  }

  await listing.save();
  await listing.populate("donor", DONOR_FIELDS);
  res.json({ listing: listingJSON(listing) });
});

router.delete("/:id", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "That listing identifier is not valid." });
  }
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });

  const isOwner = listing.donor.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ error: "You can only remove your own listings." });
  }

  await Reservation.deleteMany({ listing: listing._id });
  await listing.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
