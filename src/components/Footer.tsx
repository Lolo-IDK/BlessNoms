import { Link } from "react-router-dom";
import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { Logo } from "./Logo";
import { useStore } from "../lib/store";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Browse Surplus", to: "/browse" },
      { label: "List Surplus Food", to: "/signin?mode=signup" },
      { label: "How it Works", to: "/#how" },
      { label: "Cost Estimator", to: "/#estimator" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Impact in Klang Valley", to: "/#impact" },
      { label: "Donor dashboard", to: "/signin" },
    ],
  },
];

export function Footer() {
  const { resetDemo, currentUser } = useStore();
  return (
    <footer className="mt-20 bg-forest text-cream/80">
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/65">
            A food redistribution platform for the Klang Valley. We connect
            grocers, bakeries and kitchens with community organisations so
            surplus food becomes someone's dinner.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full border border-cream/15 px-3 py-1.5 text-cream/70">
              Bandar Sunway
            </span>
            <span className="rounded-full border border-cream/15 px-3 py-1.5 text-cream/70">
              Subang Jaya
            </span>
            <span className="rounded-full border border-cream/15 px-3 py-1.5 text-cream/70">
              Kuala Lumpur
            </span>
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cream/45">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-cream/70 transition hover:text-cream"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cream/45">
            About
          </p>
          <ul className="mt-4 space-y-3 text-sm text-cream/70">
            <li className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-amber" />
              Bandar Sunway, Selangor
            </li>
          </ul>
          <Link
            to="/signin?mode=signup"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber hover:text-cream"
          >
            Create an account <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="shell flex flex-col gap-3 py-6 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 BlessNoms. Built for Bandar Sunway communities.</p>
          <div className="flex items-center gap-5">
            <span className="rounded-full bg-cream/10 px-2.5 py-1">
              Demo data · API-backed
            </span>
            {currentUser?.role === "admin" && (
              <button
                onClick={() => void resetDemo()}
                className="transition hover:text-cream"
              >
                Reset demo data
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
