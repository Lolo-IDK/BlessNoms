import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: "light" | "dark";
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "light",
}: Props) {
  const dark = tone === "dark";
  return (
    <div
      className={`rounded-2xl border p-5 ${
        dark
          ? "border-forest bg-forest text-cream"
          : "border-line bg-white/60 text-forest"
      }`}
    >
      <div className="flex items-start justify-between">
        <p
          className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
            dark ? "text-cream/50" : "text-muted"
          }`}
        >
          {label}
        </p>
        <Icon size={15} className={dark ? "text-amber" : "text-moss"} />
      </div>
      <p className="mt-4 font-display text-3xl leading-none">{value}</p>
      {hint && (
        <p
          className={`mt-2 text-[11px] ${
            dark ? "text-cream/50" : "text-muted"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
