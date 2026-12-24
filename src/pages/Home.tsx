import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  Leaf,
  MapPin,
  PackageCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useStore } from "../lib/store";
import { AREAS, STORES } from "../data/seed";
import { ListingCard } from "../components/ListingCard";
import { CostEstimator } from "../components/CostEstimator";
import { distanceKm, formatTime } from "../lib/format";

const steps = [
  {
    title: "Join with your role",
    body: "Grocers, bakeries and kitchens register as donors. Community fridges, student unions and kitchens register as recipients. Every account is linked to an organisation and a neighbourhood.",
    icon: BadgeCheck,
  },
  {
    title: "Post or claim surplus",
    body: "Donors list what is left at the end of the day with a pickup window and quantity. Recipients filter by neighbourhood, category and distance, then reserve what their kitchen can use.",
    icon: UtensilsCrossed,
  },
  {
    title: "Collect and close the loop",
    body: "Reservations move from pending to confirmed to collected. The platform records every portion, so the meals redirected can be counted and reported.",
    icon: PackageCheck,
  },
];


export function Home() {
  const { listings } = useStore();
  const featured = listings
    .filter((listing) => listing.status === "available")
    .slice(0, 3);
  const sunway = AREAS[0];
  const liveListings = listings.filter((listing) => listing.status === "available");
  const portionsAvailable = liveListings.reduce((sum, listing) => sum + listing.portions, 0);
  const kgListed = Math.round(liveListings.reduce((sum, listing) => sum + listing.weightKg, 0));
  const storesListing = new Set(liveListings.map((listing) => listing.storeId)).size;
  const neighbourhoodCount = new Set(STORES.map((store) => store.area)).size;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-amber/15 blur-3xl" />
        <div className="absolute -left-40 top-56 h-80 w-80 rounded-full bg-moss/10 blur-3xl" />
        <div className="shell relative grid items-center gap-14 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.03fr_0.97fr] lg:gap-10">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest/70">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-clay opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-clay" />
              </span>
              Bandar Sunway · Klang Valley
            </span>

            <h1 className="mt-6 font-display text-[2.85rem] leading-[0.98] text-forest sm:text-6xl lg:text-[4.15rem]">
              Good food deserves
              <br />
              a <em className="italic text-clay">second plate.</em>
            </h1>

            <p className="mt-6 max-w-lg text-[1.02rem] leading-relaxed text-muted">
              BlessNoms connects Klang Valley grocers, bakeries and kitchens
              with communities, so surplus bread, produce and
              prepared meals reach a neighbour's table instead of a bin.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/browse" className="btn-primary">
                Browse surplus food
                <ArrowUpRight size={16} />
              </Link>
              <Link
                to="/signin?mode=signup&role=donor"
                className="btn-outline"
              >
                List your surplus
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <p className="text-xs leading-relaxed text-muted">
                <strong className="font-semibold text-forest">
                  {STORES.length} pickup locations
                </strong>{" "}
                across {neighbourhoodCount} neighbourhoods,
                <br />
                from Subang Jaya to Bangsar South.
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-3 rotate-2 rounded-[2.5rem] border border-line bg-sand/80" />
            <div className="relative overflow-hidden rounded-[2rem]">
              <img
                src="/images/produce-shelves.jpg"
                alt="Fresh produce on the shelves of a Klang Valley grocer"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/35 via-transparent to-transparent" />
            </div>

            <div className="absolute -left-2 top-6 rounded-2xl border border-line bg-cream/95 px-4 py-3 shadow-[0_18px_40px_-28px_rgba(22,57,43,0.7)] sm:-left-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                Pickup window
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-forest">
                <Clock3 size={13} />
                {formatTime("20:00")} – {formatTime("21:30")}
              </p>
            </div>

            <div className="absolute -right-2 bottom-8 w-[11.5rem] rounded-2xl bg-forest px-4 py-4 text-cream shadow-[0_22px_44px_-26px_rgba(22,57,43,0.9)] sm:-right-5">
              <Leaf size={16} className="text-amber" />
              <p className="mt-2 font-display text-2xl leading-none">24 loaves</p>
              <p className="mt-1 text-[11px] text-cream/60">
                listed tonight at Sunway Pyramid
              </p>
            </div>
          </div>
        </div>

        <div className="shell">
          <div className="grid grid-cols-2 gap-y-8 border-y border-line py-8 sm:grid-cols-4 sm:divide-x sm:divide-line">
            {[
              { value: liveListings.length, label: "live listings" },
              { value: portionsAvailable.toLocaleString("en-MY"), label: "portions available" },
              { value: `${kgListed} kg`, label: "surplus listed" },
              { value: STORES.length, label: "pickup locations" },
            ].map((stat, index) => (
              <div key={stat.label} className={index > 0 ? "sm:pl-8" : ""}>
                <p className="font-display text-3xl text-forest">{stat.value}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="shell pb-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Sparkles size={13} /> Live tonight
            </span>
            <h2 className="mt-3 max-w-md font-display text-3xl leading-tight text-forest sm:text-[2.6rem]">
              Rescued near you, ready for pickup
            </h2>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-clay"
          >
            See all listings <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((listing) => {
            const store = STORES.find((item) => item.id === listing.storeId);
            const distance = store
              ? distanceKm(sunway, { lat: store.lat, lng: store.lng })
              : undefined;
            return (
              <ListingCard
                key={listing.id}
                listing={listing}
                distance={distance}
              />
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="shell scroll-mt-24 py-16">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">How BlessNoms works</span>
            <h2 className="mt-3 font-display text-3xl leading-tight text-forest sm:text-[2.7rem]">
              From shelf to shared table in three steps
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              A three-tier platform: a responsive frontend for donors,
              recipients and coordinators; a matching engine that ranks surplus
              by distance and pickup window; and a record of every reservation
              for impact reporting.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Link to="/browse" className="btn-outline btn-sm">
                Find food <ArrowRight size={13} />
              </Link>
              <Link to="/signin?mode=signup" className="btn-ghost btn-sm">
                Create an account
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute bottom-6 left-[1.45rem] top-6 w-px border-l border-dashed border-line" />
            <div className="space-y-8">
              {steps.map((step, index) => (
                <div key={step.title} className="relative flex gap-5">
                  <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-cream text-sm font-semibold text-forest">
                    0{index + 1}
                  </span>
                  <div className="rounded-2xl border border-line bg-white/60 p-5">
                    <div className="flex items-center gap-2">
                      <step.icon size={15} className="text-moss" />
                      <h3 className="text-lg text-forest">{step.title}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Impact */}
      <section id="impact" className="shell scroll-mt-24 py-6">
        <div className="overflow-hidden rounded-[2.5rem] bg-forest text-cream">
          <div className="grid gap-10 p-7 sm:p-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-amber">
                <Leaf size={13} /> Recorded, not estimated
              </span>
              <h2 className="mt-4 font-display text-3xl leading-tight sm:text-[2.7rem]">
                Every crate logged is a meal that stays in the neighbourhood
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/65">
                When a Klang Valley store lists surplus, we record the weight,
                the pickup window and the organisation that collected it. Those
                records are the basis for impact reporting as the platform grows.
              </p>
              <div className="mt-7 grid grid-cols-2 gap-4">
                <div>
                  <p className="font-display text-3xl text-amber">
                    {liveListings.length}
                  </p>
                  <p className="text-xs text-cream/55">live listings right now</p>
                </div>
                <div>
                  <p className="font-display text-3xl text-amber">{kgListed} kg</p>
                  <p className="text-xs text-cream/55">
                    of surplus listed for collection
                  </p>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[1.75rem]">
              <img
                src="/images/volunteers-food-rescue.jpg"
                alt="Volunteers unloading boxes of rescued food"
                className="aspect-[5/4] w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-cream/95 p-4 text-forest">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                  Listed right now
                </p>
                <p className="mt-1 text-sm font-medium">
                  {kgListed} kg · {liveListings.length} listings · {storesListing} pickup locations
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Estimator */}
      <section id="estimator" className="scroll-mt-24 py-16">
        <div className="shell">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">
              <Sparkles size={13} /> Cost visibility
            </span>
            <h2 className="mt-3 font-display text-3xl leading-tight text-forest sm:text-[2.7rem]">
              Know what a meal costs before you cook it
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Planning a community dinner? Estimate ingredient costs against
              current Klang Valley prices, adjust quantities, and see which
              ingredient moves the budget most.
            </p>
          </div>
          <div className="mt-9">
            <CostEstimator />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="shell pt-12">
        <div className="relative overflow-hidden rounded-[2.5rem]">
          <img
            src="/images/market-fruit-stall.jpg"
            alt="A wet market stall piled with local fruit"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-forest/80" />
          <div className="relative px-7 py-16 text-center sm:px-16 sm:py-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/80">
              <MapPin size={12} /> Bandar Sunway first
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl leading-tight text-cream sm:text-[3rem]">
              There's a crate with your community's name on it
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-cream/70">
              Join the stores already listing surplus and the kitchens already
              collecting it. Setting up takes a few minutes.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/signin?mode=signup&role=donor" className="btn-light">
                Become a donor
              </Link>
              <Link
                to="/signin?mode=signup&role=recipient"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/30 px-5 py-3 text-sm font-semibold text-cream transition hover:bg-cream/10"
              >
                Register as a recipient <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
