import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  Leaf,
  MapPin,
  PackageCheck,
  Utensils,
} from "lucide-react";
import type { User } from "../../types";
import { AREAS, STORES } from "../../data/seed";
import { useStore } from "../../lib/store";
import { distanceKm, formatTime } from "../../lib/format";
import { StatCard } from "../../components/StatCard";
import { StatusPill } from "../../components/StatusPill";
import { ListingCard } from "../../components/ListingCard";

export function RecipientDashboard({ user }: { user: User }) {
  const { listings, reservations, updateReservation } = useStore();

  const myReservations = [...reservations]
    .filter((reservation) => reservation.recipientId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const active = myReservations.filter(
    (reservation) =>
      reservation.status === "pending" || reservation.status === "confirmed",
  );

  const kgClaimed = myReservations
    .filter(
      (reservation) =>
        reservation.status === "confirmed" || reservation.status === "collected",
    )
    .reduce((sum, reservation) => {
      const listing = listings.find((item) => item.id === reservation.listingId);
      if (!listing) return sum;
      const perPortion = listing.weightKg / Math.max(1, listing.portions);
      return sum + perPortion * reservation.portions;
    }, 0);

  const collected = myReservations.filter(
    (reservation) => reservation.status === "collected",
  ).length;

  const areaPoint = AREAS.find((area) => area.name === user.area) ?? AREAS[0];
  const recommendations = listings
    .filter((listing) => listing.status === "available")
    .map((listing) => {
      const store = STORES.find((item) => item.id === listing.storeId);
      return {
        listing,
        distance: store
          ? distanceKm(areaPoint, { lat: store.lat, lng: store.lng })
          : 99,
      };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);

  return (
    <div className="space-y-10">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active reservations"
          value={active.length}
          hint="pending confirmation or ready"
          icon={CalendarClock}
          tone="dark"
        />
        <StatCard
          label="Portions claimed"
          value={myReservations
            .filter((item) => item.status !== "cancelled")
            .reduce((sum, item) => sum + item.portions, 0)}
          hint="across all time"
          icon={Utensils}
        />
        <StatCard
          label="Food received"
          value={`${kgClaimed.toFixed(1)} kg`}
          hint="confirmed and collected"
          icon={Leaf}
        />
        <StatCard
          label="Completed pickups"
          value={collected}
          hint="recorded in your impact log"
          icon={PackageCheck}
        />
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-forest">
              Your reservations
            </h2>
            <p className="mt-1 text-sm text-muted">
              Show the collection code at the counter once the donor confirms.
            </p>
          </div>
          <Link to="/browse" className="btn-outline btn-sm">
            Reserve more <ArrowRight size={13} />
          </Link>
        </div>

        {myReservations.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-line bg-white/40 px-6 py-14 text-center">
            <p className="font-display text-2xl text-forest">
              Nothing reserved yet
            </p>
            <p className="mt-1 text-sm text-muted">
              Tonight's surplus from Jaya Grocer and Tous les Jours is already
              live.
            </p>
            <Link to="/browse" className="btn-primary mt-5">
              Find surplus nearby
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {myReservations.map((reservation) => {
              const listing = listings.find(
                (item) => item.id === reservation.listingId,
              );
              const store = listing
                ? STORES.find((item) => item.id === listing.storeId)
                : undefined;
              return (
                <div
                  key={reservation.id}
                  className="flex flex-col gap-4 rounded-2xl border border-line bg-white/60 p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={listing?.image}
                    alt=""
                    className="h-20 w-full shrink-0 rounded-xl object-cover sm:w-24"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={reservation.status} />
                      <span className="text-[10px] uppercase tracking-[0.12em] text-muted">
                        {reservation.code}
                      </span>
                    </div>
                    <p className="mt-2 truncate font-display text-lg text-forest">
                      {listing?.title ?? "Listing removed"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {store?.name} · {reservation.portions}{" "}
                      {listing?.unit ?? "portions"}
                      {listing &&
                        ` · pickup ${formatTime(
                          listing.pickupStart,
                        )} – ${formatTime(listing.pickupEnd)}`}
                    </p>
                    {reservation.note && (
                      <p className="mt-1 truncate text-[11px] italic text-muted">
                        “{reservation.note}”
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {listing && (
                      <Link
                        to={`/listing/${listing.id}`}
                        className="btn-outline btn-sm"
                      >
                        View
                      </Link>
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl text-forest">
              Closest to {user.area}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <MapPin size={13} /> Ranked by pickup distance
            </p>
          </div>
          <Link
            to="/browse"
            className="text-xs font-semibold text-forest hover:text-clay"
          >
            See all
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recommendations.map(({ listing, distance }) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              distance={distance}
            />
          ))}
        </div>
        {recommendations.length === 0 && (
          <p className="mt-4 rounded-2xl border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
            Everything nearby has been claimed. Check back after 6pm.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-sand/60 px-6 py-6">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-moss">
          Collection reminder
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-forest/80">
          Bring a cooler bag for chilled items, your own crates for produce, and
          the collection code above. If your plans change, cancel at least an
          hour before the pickup window closes so another organisation nearby can
          take the food.
        </p>
      </section>
    </div>
  );
}
