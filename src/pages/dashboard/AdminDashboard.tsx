import { useState } from "react";
import {
  BadgeCheck,
  Building2,
  ClipboardList,
  Store,
  Trash2,
  Users,
} from "lucide-react";
import { STORES } from "../../data/seed";
import { useStore } from "../../lib/store";
import { StatCard } from "../../components/StatCard";
import { StatusPill } from "../../components/StatusPill";

export function AdminDashboard() {
  const { listings, reservations, users, updateReservation, deleteListing } =
    useStore();
  const [tab, setTab] = useState<"listings" | "reservations" | "accounts">(
    "listings",
  );

  const activeListings = listings.filter(
    (listing) => listing.status === "available",
  );
  const verifiedStores = STORES.filter((store) => store.verified);
  const donors = users.filter((user) => user.role === "donor");
  const recipients = users.filter((user) => user.role === "recipient");
  const activeClaims = reservations.filter((r) => r.status !== "cancelled");
  const collectedClaims = reservations.filter((r) => r.status === "collected");
  const collectionRate = activeClaims.length
    ? Math.round((collectedClaims.length / activeClaims.length) * 100)
    : 0;
  const kgListed = Math.round(listings.reduce((sum, l) => sum + l.weightKg, 0));
  const activeAreas = new Set(
    listings.map((l) => STORES.find((store) => store.id === l.storeId)?.area).filter(Boolean),
  ).size;
  const collectedPortions = reservations
    .filter((reservation) => reservation.status === "collected")
    .reduce((sum, reservation) => sum + reservation.portions, 0);

  const tabs = [
    { key: "listings", label: "Listings", count: listings.length },
    { key: "reservations", label: "Reservations", count: reservations.length },
    { key: "accounts", label: "Accounts", count: users.length },
  ] as const;

  return (
    <div className="space-y-9">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Meals redirected"
          value={collectedPortions.toLocaleString("en-MY")}
          hint="portions marked as collected"
          icon={ClipboardList}
          tone="dark"
        />
        <StatCard
          label="Live listings"
          value={activeListings.length}
          hint={`${listings.length} total this cycle`}
          icon={Store}
        />
        <StatCard
          label="Verified partners"
          value={verifiedStores.length}
          hint={`${STORES.length} stores on the platform`}
          icon={BadgeCheck}
        />
        <StatCard
          label="Organisation accounts"
          value={donors.length + recipients.length}
          hint={`${donors.length} donors · ${recipients.length} recipients`}
          icon={Users}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-line bg-forest px-6 py-6 text-cream">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-amber">
            Network health
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {[
              { value: `${collectionRate}%`, label: "of active claims collected" },
              { value: `${kgListed} kg`, label: "surplus listed in total" },
              { value: activeAreas, label: "neighbourhoods with listings" },
            ].map((item) => (
              <div key={item.label}>
                <p className="font-display text-3xl leading-none text-cream">
                  {item.value}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-cream/55">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-cream/15 pt-4 text-xs leading-relaxed text-cream/60">
            {reservations.filter((item) => item.status === "pending").length}{" "}
            reservations are waiting on donor confirmation across Bandar Sunway,
            USJ and Bangsar South.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white/60 p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Verification queue
          </p>
          <div className="mt-3 space-y-2">
            {STORES.filter((store) => !store.verified).map((store) => (
              <div
                key={store.id}
                className="flex items-center justify-between rounded-xl border border-line bg-white/70 px-3 py-2.5"
              >
                <div>
                  <p className="text-xs font-semibold text-forest">
                    {store.name}
                  </p>
                  <p className="text-[10px] text-muted">
                    {store.area} · awaiting documents
                  </p>
                </div>
                <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8a5c12]">
                  Review
                </span>
              </div>
            ))}
            {users
              .filter((user) => !user.verified)
              .map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-white/70 px-3 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-forest">
                      {user.organization}
                    </p>
                    <p className="text-[10px] text-muted">
                      {user.role} · {user.area}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8a5c12]">
                    Review
                  </span>
                </div>
              ))}
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center gap-1 rounded-full border border-line bg-white/60 p-1">
          {tabs.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === item.key
                  ? "bg-forest text-cream"
                  : "text-forest/60 hover:text-forest"
              }`}
            >
              {item.label}
              <span className="ml-1.5 opacity-60">{item.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white/60">
          {tab === "listings" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-5 py-3 font-semibold">Listing</th>
                    <th className="px-4 py-3 font-semibold">Donor</th>
                    <th className="px-4 py-3 font-semibold">Quantity</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Moderate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {listings.map((listing) => {
                    const store = STORES.find(
                      (item) => item.id === listing.storeId,
                    );
                    const donor = users.find(
                      (user) => user.id === listing.donorId,
                    );
                    return (
                      <tr key={listing.id}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={listing.image}
                              alt=""
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                            <div>
                              <p className="max-w-[17rem] truncate font-medium text-forest">
                                {listing.title}
                              </p>
                              <p className="text-[11px] text-muted">
                                {store?.brand} · {store?.area}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {donor?.organization ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {listing.portions} {listing.unit}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                              listing.status === "available"
                                ? "border-forest/25 bg-forest/10 text-forest"
                                : "border-line bg-sand text-muted"
                            }`}
                          >
                            {listing.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Remove this listing from the platform?",
                                )
                              ) {
                                void deleteListing(listing.id);
                              }
                            }}
                            className="rounded-full p-2 text-muted transition hover:bg-clay/10 hover:text-clay"
                            aria-label={`Remove ${listing.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "reservations" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-5 py-3 font-semibold">Code</th>
                    <th className="px-4 py-3 font-semibold">Listing</th>
                    <th className="px-4 py-3 font-semibold">Recipient</th>
                    <th className="px-4 py-3 font-semibold">Portions</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {reservations.map((reservation) => {
                    const listing = listings.find(
                      (item) => item.id === reservation.listingId,
                    );
                    const recipient = users.find(
                      (item) => item.id === reservation.recipientId,
                    );
                    return (
                      <tr key={reservation.id}>
                        <td className="px-5 py-3 text-[11px] font-semibold text-forest">
                          {reservation.code}
                        </td>
                        <td className="max-w-[16rem] truncate px-4 py-3 text-xs text-forest/80">
                          {listing?.title ?? "Removed listing"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {recipient?.organization ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {reservation.portions}
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill status={reservation.status} />
                        </td>
                        <td className="px-5 py-3 text-right">
                          {reservation.status === "pending" && (
                            <button
                              onClick={() =>
                                void updateReservation(reservation.id, "confirmed")
                              }
                              className="text-[11px] font-semibold text-forest hover:underline"
                            >
                              Confirm
                            </button>
                          )}
                          {reservation.status === "confirmed" && (
                            <button
                              onClick={() =>
                                void updateReservation(reservation.id, "collected")
                              }
                              className="text-[11px] font-semibold text-moss hover:underline"
                            >
                              Mark collected
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "accounts" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-5 py-3 font-semibold">Organisation</th>
                    <th className="px-4 py-3 font-semibold">Contact</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Area</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-5 py-3">
                        <p className="text-xs font-semibold text-forest">
                          {user.organization}
                        </p>
                        <p className="text-[10px] text-muted">{user.name}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {user.email}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-forest/70">
                          {user.role === "donor" ? (
                            <Building2 size={11} />
                          ) : (
                            <Users size={11} />
                          )}
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {user.area}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-[0.1em] ${
                            user.verified ? "text-moss" : "text-[#8a5c12]"
                          }`}
                        >
                          {user.verified ? "Verified" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
