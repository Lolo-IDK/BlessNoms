import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Info,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "../lib/store";
import { AREAS, CATEGORIES, STORES } from "../data/seed";
import {
  distanceKm,
  formatDistance,
  formatRM,
  formatTime,
} from "../lib/format";
import { ListingCard } from "../components/ListingCard";

export function ListingDetail() {
  const { id } = useParams();
  const { listings, users, currentUser, reserve } = useStore();
  const [portions, setPortions] = useState(1);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const listing = listings.find((item) => item.id === id);

  if (!listing) {
    return (
      <div className="shell py-24 text-center">
        <p className="font-display text-3xl text-forest">
          That listing has been collected
        </p>
        <p className="mt-2 text-sm text-muted">
          Surplus moves quickly. Browse what's available now instead.
        </p>
        <Link to="/browse" className="btn-primary mt-6">
          Back to listings
        </Link>
      </div>
    );
  }

  const store = STORES.find((item) => item.id === listing.storeId);
  const donor = listing.donor ?? users.find((user) => user.id === listing.donorId);
  const category = CATEGORIES.find((item) => item.id === listing.category);
  const areaPoint = AREAS[0];
  const distance = store
    ? distanceKm(areaPoint, { lat: store.lat, lng: store.lng })
    : 0;

  const related = listings
    .filter(
      (item) =>
        item.id !== listing.id &&
        item.status === "available" &&
        item.category === listing.category,
    )
    .slice(0, 3);

  const isRecipient = currentUser?.role === "recipient";
  const soldOut = listing.status !== "available";

  const handleReserve = async () => {
    setError("");
    setSubmitting(true);
    try {
      const result = await reserve(listing.id, portions, note);
      if (!result.ok) {
        setError(result.error ?? "Could not reserve this listing.");
        return;
      }
      setConfirmation(result.code ?? "");
    } finally {
      setSubmitting(false);
    }
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${store?.name ?? ""} ${store?.address ?? ""}`,
  )}`;

  return (
    <div className="shell pb-10 pt-8">
      <Link
        to="/browse"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted transition hover:text-forest"
      >
        <ArrowLeft size={13} /> All surplus
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{category?.label}</span>
            {listing.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
            {soldOut && (
              <span className="rounded-full bg-clay/10 px-3 py-1.5 text-xs font-semibold text-clay">
                Fully reserved
              </span>
            )}
          </div>

          <h1 className="mt-4 max-w-2xl font-display text-3xl leading-[1.08] text-forest sm:text-[2.9rem]">
            {listing.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <span className="flex items-center gap-1.5 font-medium text-forest">
              <Building2 size={14} className="text-moss" />
              {store?.name}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-moss" />
              {formatDistance(distance)} from Bandar Sunway
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 size={14} className="text-moss" />
              Listed {listing.listedAgo}
            </span>
          </div>

          <div className="mt-6 overflow-hidden rounded-[2rem] border border-line">
            <img
              src={listing.image}
              alt={listing.title}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Package,
                label: "Available",
                value: `${listing.portions} ${listing.unit}`,
              },
              {
                icon: CalendarClock,
                label: "Pickup",
                value: `${formatTime(listing.pickupStart)} – ${formatTime(
                  listing.pickupEnd,
                )}`,
              },
              {
                icon: ShieldCheck,
                label: "Allergens",
                value: listing.allergens.length
                  ? listing.allergens.join(", ")
                  : "None declared",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-line bg-white/60 p-4"
              >
                <item.icon size={15} className="text-moss" />
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-medium text-forest">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <section className="mt-8">
            <h2 className="text-xl text-forest">About this rescue</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {listing.description}
            </p>
            <div className="mt-5 rounded-2xl bg-sand/70 p-4 text-sm text-forest/80">
              <p className="flex items-start gap-2">
                <Info size={15} className="mt-0.5 shrink-0 text-clay" />
                Bring your own bags or crates, and a cooler if the listing is
                chilled. Ask for the duty manager at the collection counter —
                they'll have your reservation code.
              </p>
            </div>
          </section>

          <section className="mt-8 rounded-3xl border border-line bg-white/60 p-5">
            <h2 className="text-lg text-forest">Pickup point</h2>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-forest">{store?.name}</p>
                <p className="mt-1 text-sm text-muted">{store?.address}</p>
                <p className="mt-1 text-xs text-muted">{store?.area}</p>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-outline btn-sm shrink-0"
              >
                Open in Maps <ExternalLink size={12} />
              </a>
            </div>
            <div className="relative mt-4 h-28 overflow-hidden rounded-2xl bg-sand">
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "linear-gradient(#d9cdb6 1px, transparent 1px), linear-gradient(90deg, #d9cdb6 1px, transparent 1px)",
                  backgroundSize: "26px 26px",
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex items-center gap-2 rounded-full bg-forest px-3.5 py-2 text-xs font-semibold text-cream shadow-lg">
                  <MapPin size={13} className="text-amber" />
                  {store?.brand}
                </span>
              </div>
              <span className="absolute bottom-2 right-3 text-[10px] uppercase tracking-[0.14em] text-muted">
                {formatDistance(distance)} from Bandar Sunway
              </span>
            </div>
          </section>

          {donor && (
            <section className="mt-5 rounded-3xl border border-line bg-white/60 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest text-sm font-semibold text-cream">
                  {donor.name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <div className="flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-forest">
                    {donor.name}
                    {donor.verified && (
                      <BadgeCheck size={14} className="text-moss" />
                    )}
                  </p>
                  <p className="text-xs text-muted">{donor.organization}</p>
                </div>
                <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
                  <Phone size={12} /> Shared after confirmation
                </span>
              </div>
            </section>
          )}
        </div>

        {/* Reservation panel */}
        <aside className="lg:sticky lg:top-28">
          <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_24px_50px_-40px_rgba(22,57,43,0.7)]">
            <div className="flex items-baseline justify-between">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-moss">
                Reserve this rescue
              </p>
              <span className="rounded-full bg-sand px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-forest/70">
                {listing.dayLabel}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-4xl text-forest">
                {listing.price === 0 ? "Free" : formatRM(listing.price)}
              </span>
              {listing.price > 0 && (
                <span className="text-sm text-muted">
                  per {listing.unit.replace(/s$/, "")}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted">
              Retail value {formatRM(listing.retailValue)} ·{" "}
              {listing.weightKg} kg total
            </p>

            <div className="my-5 h-px bg-line" />

            {confirmation ? (
              <div className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-moss/15 text-moss">
                  <CheckCircle2 size={24} />
                </span>
                <p className="mt-3 font-display text-xl text-forest">
                  Reserved for your kitchen
                </p>
                <p className="mt-1 text-sm text-muted">
                  {portions} {listing.unit} from {store?.brand}. The donor will
                  confirm shortly.
                </p>
                <div className="mt-4 rounded-xl border border-dashed border-forest/25 bg-sand/60 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                    Collection code
                  </p>
                  <p className="mt-1 font-display text-2xl tracking-wide text-forest">
                    {confirmation}
                  </p>
                </div>
                <div className="mt-5 space-y-2">
                  <Link to="/dashboard" className="btn-primary w-full">
                    Track reservation
                  </Link>
                  <Link to="/browse" className="btn-ghost w-full">
                    Keep browsing
                  </Link>
                </div>
              </div>
            ) : soldOut ? (
              <div className="rounded-xl bg-sand/70 p-4 text-center">
                <p className="text-sm font-medium text-forest">
                  This listing is fully reserved
                </p>
                <p className="mt-1 text-xs text-muted">
                  New surplus is listed every evening across Bandar Sunway.
                </p>
                <Link to="/browse" className="btn-primary mt-4 w-full">
                  Browse other listings
                </Link>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="label mb-0">Quantity</span>
                  <div className="flex items-center gap-3 rounded-full border border-line px-3 py-1.5">
                    <button
                      onClick={() => setPortions((value) => Math.max(1, value - 1))}
                      className="text-forest disabled:text-line"
                      disabled={portions <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-forest">
                      {portions}
                    </span>
                    <button
                      onClick={() =>
                        setPortions((value) =>
                          Math.min(listing.portions, value + 1),
                        )
                      }
                      className="text-forest disabled:text-line"
                      disabled={portions >= listing.portions}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-muted">
                  {listing.portions} {listing.unit} left · max {listing.portions}
                </p>

                <label className="label mt-5" htmlFor="reservation-note">
                  Note for the donor (optional)
                </label>
                <textarea
                  id="reservation-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="field min-h-[76px] resize-y text-sm"
                  placeholder="e.g. Collecting for Friday's community dinner, 60 plates."
                />

                {error && (
                  <p className="mt-3 rounded-xl bg-clay/10 px-3 py-2 text-xs text-clay">
                    {error}
                  </p>
                )}

                {isRecipient ? (
                  <button
                    onClick={() => void handleReserve()}
                    disabled={submitting}
                    className="btn-primary mt-4 w-full"
                  >
                    {submitting
                      ? "Reserving…"
                      : `Reserve ${portions} ${listing.unit}`}
                  </button>
                ) : currentUser ? (
                  <div className="mt-4 rounded-xl bg-sand/70 p-3 text-center">
                    <p className="text-xs text-forest/80">
                      You're signed in as a {currentUser.role}. Reservations are
                      for recipient organisations.
                    </p>
                    <Link to="/dashboard" className="btn-ghost btn-sm mt-1">
                      Go to dashboard
                    </Link>
                  </div>
                ) : (
                  <Link
                    to={`/signin?redirect=/listing/${listing.id}`}
                    className="btn-primary mt-4 w-full"
                  >
                    Sign in to reserve
                  </Link>
                )}

                <ul className="mt-5 space-y-2 text-[11px] text-muted">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={12} className="text-moss" />
                    No payment required for free listings
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={12} className="text-moss" />
                    Donor confirms within the pickup window
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={12} className="text-moss" />
                    Location shared only after confirmation
                  </li>
                </ul>
              </>
            )}
          </div>

          <p className="mt-3 px-2 text-center text-[10px] leading-relaxed text-muted">
            BlessNoms does not handle payment for food. Subsidised listings cover
            packing or transport cost only.
          </p>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl text-forest">
              More {category?.short.toLowerCase()} nearby
            </h2>
            <Link
              to="/browse"
              className="text-xs font-semibold text-forest hover:text-clay"
            >
              See all
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => {
              const itemStore = STORES.find((store) => store.id === item.storeId);
              return (
                <ListingCard
                  key={item.id}
                  listing={item}
                  distance={
                    itemStore
                      ? distanceKm(areaPoint, {
                          lat: itemStore.lat,
                          lng: itemStore.lng,
                        })
                      : undefined
                  }
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
