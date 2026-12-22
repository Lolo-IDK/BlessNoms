import { Navigate, Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react";
import { useStore } from "../lib/store";
import { DonorDashboard } from "./dashboard/DonorDashboard";
import { RecipientDashboard } from "./dashboard/RecipientDashboard";
import { AdminDashboard } from "./dashboard/AdminDashboard";

const roleLabel = {
  donor: "Donor workspace",
  recipient: "Recipient workspace",
  admin: "Coordinator console",
} as const;

export function Dashboard() {
  const { currentUser, loading } = useStore();

  if (loading) {
    return (
      <div className="shell py-20">
        <div className="h-3 w-32 animate-pulse rounded-full bg-sand" />
        <div className="mt-5 h-10 w-64 animate-pulse rounded-2xl bg-sand" />
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-32 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/signin?redirect=/dashboard" replace />;
  }

  const firstName = currentUser.name.split(" ")[0];

  return (
    <div className="shell pb-12 pt-10">
      <div className="flex flex-col gap-5 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">{roleLabel[currentUser.role]}</span>
          <h1 className="mt-3 font-display text-4xl leading-none text-forest sm:text-[2.9rem]">
            Hello, {firstName}.
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span className="font-medium text-forest">
              {currentUser.organization}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={12} /> {currentUser.area}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                currentUser.verified
                  ? "border-moss/30 bg-moss/10 text-moss"
                  : "border-amber/40 bg-amber/15 text-[#8a5c12]"
              }`}
            >
              <BadgeCheck size={11} />
              {currentUser.verified ? "Verified partner" : "Pending verification"}
            </span>
          </div>
        </div>
        <Link to="/browse" className="btn-outline btn-sm self-start sm:self-auto">
          Browse surplus <ArrowUpRight size={13} />
        </Link>
      </div>

      <div className="mt-8">
        {currentUser.role === "donor" && <DonorDashboard user={currentUser} />}
        {currentUser.role === "recipient" && (
          <RecipientDashboard user={currentUser} />
        )}
        {currentUser.role === "admin" && <AdminDashboard />}
      </div>
    </div>
  );
}
