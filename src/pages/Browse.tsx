import { useMemo, useState } from "react";
import {
  Crosshair,
  LocateFixed,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useStore } from "../lib/store";
import { AREAS, CATEGORIES, STORES } from "../data/seed";
import { ListingCard } from "../components/ListingCard";
import { distanceKm } from "../lib/format";

const radii = [1, 3, 5, 10, 25];
const allTags = ["Halal", "Vegetarian", "Baked today", "Cooked today", "Chilled"];

type SortKey = "nearest" | "soonest" | "most";
type PriceKey = "all" | "free" | "subsidised";

export function Browse() {
  const {
    listings,
    origin,
    locating,
    locationError,
    useMyLocation,
    clearLocation,
  } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [area, setArea] = useState(AREAS[0].name);
  const [radius, setRadius] = useState(10);
  const [price, setPrice] = useState<PriceKey>("all");
  const [tags, setTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("nearest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const areaPoint = AREAS.find((item) => item.name === area) ?? AREAS[0];
  const distanceFrom = origin ?? areaPoint;
  const outsideValley =
    origin !== null && distanceKm(origin, AREAS[0]) > 30;

  const results = useMemo(() => {
    return listings
      .filter((listing) => listing.status === "available")
      .map((listing) => {
        const store = STORES.find((item) => item.id === listing.storeId);
        return {
          listing,
          distance: store
            ? distanceKm(distanceFrom, { lat: store.lat, lng: store.lng })
            : 99,
        };
      })
      .filter(({ listing, distance }) => {
        if (distance > radius) return false;
        if (category !== "all" && listing.category !== category) return false;
        if (price === "free" && listing.price !== 0) return false;
        if (price === "subsidised" && listing.price === 0) return false;
        if (tags.length > 0 && !tags.every((tag) => listing.tags.includes(tag))) {
          return false;
        }
        if (query.trim()) {
          const haystack = `${listing.title} ${listing.description} ${
            STORES.find((item) => item.id === listing.storeId)?.name ?? ""
          }`.toLowerCase();
          if (!haystack.includes(query.trim().toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === "nearest") return a.distance - b.distance;
        if (sort === "most") return b.listing.portions - a.listing.portions;
        return a.listing.pickupStart.localeCompare(b.listing.pickupStart);
      });
  }, [listings, distanceFrom, radius, category, price, tags, query, sort]);

  const activeFilters =
    (category !== "all" ? 1 : 0) +
    (price !== "all" ? 1 : 0) +
    tags.length +
    (radius !== 10 ? 1 : 0) +
    (origin ? 1 : area !== AREAS[0].name ? 1 : 0);

  const clearAll = () => {
    setQuery("");
    setCategory("all");
    setArea(AREAS[0].name);
    setRadius(10);
    setPrice("all");
    setTags([]);
    setSort("nearest");
    clearLocation();
  };

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="label">Category</p>
        <div className="space-y-1">
          <button
            onClick={() => setCategory("all")}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
              category === "all"
                ? "bg-forest text-cream"
                : "text-forest/75 hover:bg-forest/5"
            }`}
          >
            All surplus
            <span className="text-[10px] opacity-70">
              {listings.filter((item) => item.status === "available").length}
            </span>
          </button>
          {CATEGORIES.map((item) => {
            const count = listings.filter(
              (listing) =>
                listing.category === item.id && listing.status === "available",
            ).length;
            return (
              <button
                key={item.id}
                onClick={() => setCategory(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                  category === item.id
                    ? "bg-forest text-cream"
                    : "text-forest/75 hover:bg-forest/5"
                }`}
              >
                {item.label}
                <span className="text-[10px] opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="area">
          Neighbourhood
        </label>
        <select
          id="area"
          value={area}
          onChange={(event) => {
            setArea(event.target.value);
            if (origin) clearLocation();
          }}
          className="field"
        >
          {AREAS.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => void useMyLocation()}
          disabled={locating}
          className="btn-outline btn-sm mt-2 w-full disabled:opacity-60"
        >
          <Crosshair size={13} className={locating ? "animate-spin" : ""} />
          {locating
            ? "Finding you…"
            : origin
              ? "Update my location"
              : "Use my location"}
        </button>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          {origin ? (
            <>
              <span className="flex items-start gap-1.5">
                <LocateFixed size={12} className="mt-0.5 shrink-0 text-moss" />
                <span>
                  Distances start from your spot (±
                  {Math.round(origin.accuracy)} m), not from the neighbourhood.{" "}
                  <button
                    onClick={clearLocation}
                    className="font-semibold text-clay hover:underline"
                  >
                    Clear
                  </button>
                </span>
              </span>
              {outsideValley && (
                <span className="mt-1.5 block text-clay">
                  You are outside the Klang Valley, so widen the radius.
                </span>
              )}
            </>
          ) : (
            "Your browser asks once for permission. We keep only a rough point on this device."
          )}
        </p>
        {locationError && (
          <p className="mt-2 rounded-lg bg-clay/10 px-2.5 py-2 text-[11px] text-clay">
            {locationError}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="label mb-0">Within</span>
          <span className="text-xs font-semibold text-forest">{radius} km</span>
        </div>
        <input
          type="range"
          min={1}
          max={25}
          step={1}
          value={radius}
          onChange={(event) => setRadius(Number(event.target.value))}
          className="mt-3 w-full accent-forest"
          aria-label="Search radius in kilometres"
        />
        <div className="mt-2 flex justify-between text-[10px] text-muted">
          {radii.map((value) => (
            <span key={value}>{value}km</span>
          ))}
        </div>
      </div>

      <div>
        <span className="label">Pricing</span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: "all", label: "Any" },
              { key: "free", label: "Free" },
              { key: "subsidised", label: "Subsidised" },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              onClick={() => setPrice(option.key)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                price === option.key
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-white/60 text-forest/70 hover:border-forest/30"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="label">Good to know</span>
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() =>
                setTags((prev) =>
                  prev.includes(tag)
                    ? prev.filter((item) => item !== tag)
                    : [...prev, tag],
                )
              }
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                tags.includes(tag)
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-white/60 text-forest/70 hover:border-forest/30"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {activeFilters > 0 && (
        <button
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-clay hover:underline"
        >
          <X size={12} /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="shell pb-10 pt-10">
      <div className="flex flex-col gap-5 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">Surplus near you</span>
          <h1 className="mt-3 font-display text-4xl leading-none text-forest sm:text-5xl">
            Good food, going tonight
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Every listing is real surplus from a Klang Valley store or bakery,
            listed with a pickup window. Reserve what your kitchen can collect,
            and leave the rest for another organisation.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="flex h-2 w-2 rounded-full bg-moss" />
          {listings.filter((item) => item.status === "available").length}{" "}
          listings available now
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{filterPanel}</div>
        </aside>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sourdough, produce, Jaya Grocer…"
                className="field pl-10"
                aria-label="Search listings"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFiltersOpen((value) => !value)}
                className="btn-outline btn-sm lg:hidden"
              >
                <SlidersHorizontal size={14} />
                Filters
                {activeFilters > 0 && (
                  <span className="rounded-full bg-forest px-1.5 text-[10px] text-cream">
                    {activeFilters}
                  </span>
                )}
              </button>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="field w-auto py-2.5 text-xs"
                aria-label="Sort listings"
              >
                <option value="nearest">Nearest first</option>
                <option value="soonest">Soonest pickup</option>
                <option value="most">Most portions</option>
              </select>
            </div>
          </div>

          {filtersOpen && (
            <div className="mt-4 rounded-2xl border border-line bg-white/70 p-5 lg:hidden">
              {filterPanel}
            </div>
          )}

          <div className="mt-6 flex items-baseline justify-between">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">
              {results.length} {results.length === 1 ? "listing" : "listings"} ·{" "}
              {origin ? "near your location" : area}
            </p>
            <span className="text-xs text-muted">Pickup today</span>
          </div>

          {results.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-line bg-white/50 px-6 py-16 text-center">
              <p className="font-display text-2xl text-forest">
                Nothing in this radius right now
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                Try widening the distance or clearing a filter. New surplus is
                listed through the evening as stores close.
              </p>
              <button onClick={clearAll} className="btn-primary mt-6">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map(({ listing, distance }) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  distance={distance}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
