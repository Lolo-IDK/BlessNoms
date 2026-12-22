import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Package, Clock3 } from "lucide-react";
import type { Listing } from "../types";
import { CATEGORIES, STORES } from "../data/seed";
import { formatDistance, formatRM, formatTime } from "../lib/format";

interface Props {
  listing: Listing;
  distance?: number;
}

export function ListingCard({ listing, distance }: Props) {
  const store = STORES.find((item) => item.id === listing.storeId);
  const category = CATEGORIES.find((item) => item.id === listing.category);

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-white/70 transition duration-300 hover:-translate-y-1 hover:border-forest/20 hover:shadow-[0_22px_44px_-30px_rgba(22,57,43,0.6)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <img
          src={listing.image}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full bg-cream/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest shadow-sm">
            {category?.short ?? listing.category}
          </span>
          {listing.price === 0 ? (
            <span className="rounded-full bg-forest px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream">
              Free
            </span>
          ) : (
            <span className="rounded-full bg-amber px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest">
              Subsidised
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-moss">
          {store?.brand}
          <span className="text-line">·</span>
          <span className="normal-case tracking-normal text-muted">
            {store?.area}
          </span>
        </p>
        <h3 className="mt-1.5 font-display text-[1.15rem] leading-snug text-forest">
          {listing.title}
        </h3>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <Package size={13} className="text-moss" />
            {listing.portions} {listing.unit}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 size={13} className="text-moss" />
            {formatTime(listing.pickupStart)}
          </span>
          <span className="col-span-2 flex items-center gap-1.5">
            <MapPin size={13} className="text-moss" />
            {distance !== undefined
              ? `${formatDistance(distance)} away`
              : store?.address.split(",")[0]}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-line/80 pt-4">
          <span className="text-sm font-semibold text-forest">
            {listing.price === 0
              ? "No charge"
              : `${formatRM(listing.price)} / ${listing.unit.replace(/s$/, "")}`}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-clay">
            Reserve
            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
