import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  ClipboardList,
  Clock3,
  Leaf,
  Package,
  Pencil,
  Plus,
  Trash2,
  Utensils,
} from "lucide-react";
import type { Listing, User } from "../../types";
import { STORES } from "../../data/seed";
import { useStore } from "../../lib/store";
import { formatTime } from "../../lib/format";
import { StatCard } from "../../components/StatCard";
import { Modal } from "../../components/Modal";
import { ListingForm } from "../../components/ListingForm";
import { StatusPill } from "../../components/StatusPill";

export function DonorDashboard({ user }: { user: User }) {
  const {
    listings,
    reservations,
    users,
    createListing,
    updateListing,
    deleteListing,
    updateReservation,
  } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Listing | null>(null);

  const myListings = listings.filter((listing) => listing.donorId === user.id);
  const myIds = new Set(myListings.map((listing) => listing.id));
  const incoming = reservations.filter((reservation) =>
    myIds.has(reservation.listingId),
  );

  const available = myListings.filter((listing) => listing.status === "available");
  const portionsLeft = available.reduce(
    (sum, listing) => sum + listing.portions,
    0,
  );
  const pending = incoming.filter((reservation) => reservation.status === "pending");
  const collectedPortions = incoming
    .filter((reservation) => reservation.status === "collected")
    .reduce((sum, reservation) => sum + reservation.portions, 0);

  const defaultStore =
    STORES.find((store) => user.organization.includes(store.brand)) ?? STORES[0];

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-10">
      <section>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Live listings"
            value={available.length}
            hint={`${myListings.length} listed in total`}
            icon={Utensils}
            tone="dark"
          />
          <StatCard
            label="Portions available"
            value={portionsLeft}
            hint="ready for collection tonight"
            icon={Package}
          />
          <StatCard
            label="Awaiting your confirmation"
            value={pending.length}
            hint="claimed by recipient organisations"
            icon={ClipboardList}
          />
          <StatCard
            label="Portions handed over"
            value={collectedPortions}
            hint="recorded as meals redirected"
            icon={Leaf}
          />
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-forest">Your surplus</h2>
            <p className="mt-1 text-sm text-muted">
              Post what's left at the end of the day. Keep quantities current so
              collectors know what's waiting.
            </p>
          </div>
          <button onClick={() => setFormOpen(true)} className="btn-primary btn-sm">
            <Plus size={14} /> New listing
          </button>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white/60">
          {myListings.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display text-2xl text-forest">
                No surplus listed yet
              </p>
              <p className="mt-1 text-sm text-muted">
                Add your first listing and nearby kitchens can claim it today.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-5 py-3 font-semibold">Surplus</th>
                    <th className="px-4 py-3 font-semibold">Quantity</th>
                    <th className="px-4 py-3 font-semibold">Pickup</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {myListings.map((listing) => {
                    const store = STORES.find(
                      (item) => item.id === listing.storeId,
                    );
                    return (
                      <tr key={listing.id} className="align-middle">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={listing.image}
                              alt=""
                              className="h-11 w-11 rounded-lg object-cover"
                            />
                            <div>
                              <p className="max-w-[18rem] truncate font-medium text-forest">
                                {listing.title}
                              </p>
                              <p className="text-[11px] text-muted">
                                {store?.brand}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {listing.portions} {listing.unit}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          <span className="flex items-center gap-1.5">
                            <Clock3 size={12} />
                            {formatTime(listing.pickupStart)} –{" "}
                            {formatTime(listing.pickupEnd)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                              listing.status === "available"
                                ? "border-forest/25 bg-forest/10 text-forest"
                                : "border-line bg-sand text-muted"
                            }`}
                          >
                            {listing.status === "available"
                              ? "Available"
                              : "Fully reserved"}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setEditing(listing)}
                              className="rounded-full p-2 text-muted transition hover:bg-forest/5 hover:text-forest"
                              aria-label={`Edit ${listing.title}`}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Remove this listing? Reservations for it will also be removed.",
                                  )
                                ) {
                                  void deleteListing(listing.id);
                                }
                              }}
                              className="rounded-full p-2 text-muted transition hover:bg-clay/10 hover:text-clay"
                              aria-label={`Delete ${listing.title}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-forest">
              Incoming reservations
            </h2>
            <p className="mt-1 text-sm text-muted">
              Confirm a claim when you've set the boxes aside, then mark it
              collected once the organisation arrives.
            </p>
          </div>
          <span className="chip">{incoming.length} total</span>
        </div>

        {incoming.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-line bg-white/40 px-6 py-12 text-center">
            <p className="text-sm text-muted">
              No reservations yet. They'll appear here the moment a recipient
              claims your surplus.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {incoming.map((reservation) => {
              const listing = listings.find(
                (item) => item.id === reservation.listingId,
              );
              const recipient = users.find(
                (item) => item.id === reservation.recipientId,
              );
              return (
                <div
                  key={reservation.id}
                  className="rounded-2xl border border-line bg-white/60 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-forest">
                        {recipient?.organization}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {recipient?.name} · {recipient?.area}
                      </p>
                    </div>
                    <StatusPill status={reservation.status} />
                  </div>

                  <p className="mt-3 text-sm text-forest/80">
                    {reservation.portions}{" "}
                    {listing?.unit ?? "portions"} of{" "}
                    <span className="font-medium">{listing?.title}</span>
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Code {reservation.code}
                    {listing &&
                      ` · pickup ${formatTime(listing.pickupStart)} – ${formatTime(
                        listing.pickupEnd,
                      )}`}
                  </p>
                  {reservation.note && (
                    <p className="mt-3 rounded-lg bg-sand/60 px-3 py-2 text-xs italic text-forest/70">
                      “{reservation.note}”
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line/70 pt-3">
                    {reservation.status === "pending" && (
                      <button
                        onClick={() =>
                          void updateReservation(reservation.id, "confirmed")
                        }
                        className="btn-primary btn-sm"
                      >
                        <Check size={13} /> Confirm claim
                      </button>
                    )}
                    {reservation.status === "confirmed" && (
                      <button
                        onClick={() =>
                          void updateReservation(reservation.id, "collected")
                        }
                        className="btn-primary btn-sm"
                      >
                        <Check size={13} /> Mark collected
                      </button>
                    )}
                    {(reservation.status === "pending" ||
                      reservation.status === "confirmed") && (
                      <button
                        onClick={() =>
                          void updateReservation(reservation.id, "cancelled")
                        }
                        className="btn-ghost btn-sm text-clay hover:bg-clay/10"
                      >
                        Cancel
                      </button>
                    )}
                    {reservation.status === "collected" && (
                      <p className="text-xs text-moss">
                        Handed over · {reservation.portions} portions recorded
                      </p>
                    )}
                    {reservation.status === "cancelled" && (
                      <p className="text-xs text-muted">
                        Cancelled — quantity returned to your listing.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-forest px-6 py-6 text-cream sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-amber">
              Monthly summary
            </p>
            <p className="mt-2 max-w-xl font-display text-2xl leading-snug">
              {myListings.length} listings ·{" "}
              {myListings.reduce((sum, listing) => sum + listing.weightKg, 0).toFixed(
                1,
              )}{" "}
              kg of food offered to Bandar Sunway organisations
            </p>
          </div>
          <Link
            to="/#estimator"
            className="btn-light btn-sm shrink-0 self-start sm:self-auto"
          >
            Estimate a meal cost
          </Link>
        </div>
      </section>

      <Modal
        open={formOpen}
        title="List surplus food"
        description="Recipients see this immediately. Photos and allergen notes help them plan."
        onClose={closeForm}
      >
        <ListingForm
          defaultStoreId={defaultStore.id}
          onSubmit={createListing}
          onDone={closeForm}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="Edit listing"
        description="Update quantities as boxes are claimed."
        onClose={closeForm}
      >
        {editing && (
          <ListingForm
            listing={editing}
            defaultStoreId={defaultStore.id}
            onSubmit={(draft) => updateListing(editing.id, draft)}
            onDone={closeForm}
          />
        )}
      </Modal>
    </div>
  );
}
