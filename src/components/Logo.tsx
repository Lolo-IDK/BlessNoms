import { Link } from "react-router-dom";

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const text = tone === "light" ? "text-cream" : "text-forest";
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5"
      aria-label="BlessNoms home"
    >
      <img
        src="/logo.png"
        alt="BlessNoms icon"
        className="h-9 w-9 object-contain"
      />
      <span className={`font-display text-[1.35rem] leading-none ${text}`}>
        Bless<span className="text-clay">Noms</span>
      </span>
    </Link>
  );
}
