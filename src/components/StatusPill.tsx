import type { ReservationStatus } from "../types";

const styles: Record<ReservationStatus, string> = {
  pending: "border-amber/40 bg-amber/15 text-[#8a5c12]",
  confirmed: "border-forest/25 bg-forest/10 text-forest",
  collected: "border-moss/30 bg-moss/10 text-moss",
  cancelled: "border-line bg-sand text-muted",
};

const labels: Record<ReservationStatus, string> = {
  pending: "Awaiting donor",
  confirmed: "Confirmed",
  collected: "Collected",
  cancelled: "Cancelled",
};

export function StatusPill({ status }: { status: ReservationStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[status]}
    </span>
  );
}
