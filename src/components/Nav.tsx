import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useStore } from "../lib/store";
import { Logo } from "./Logo";

const anchors = [
  { label: "Browse Surplus", to: "/browse" },
  { label: "How it Works", to: "/#how" },
  { label: "Impact", to: "/#impact" },
  { label: "Cost Estimator", to: "/#estimator" },
];

const roleLabel = {
  donor: "Donor dashboard",
  recipient: "Recipient dashboard",
  admin: "Admin console",
} as const;

export function Nav() {
  const { currentUser, signOut } = useStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {anchors.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-forest/70 transition-colors hover:bg-forest/5 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          {currentUser ? (
            <>
              <Link
                to="/dashboard"
                className="chip border-forest/15 bg-white/60 py-2 text-forest hover:border-forest/30"
              >
                <LayoutDashboard size={14} />
                {roleLabel[currentUser.role]}
              </Link>
              <Link
                to="/dashboard"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-xs font-semibold text-cream"
                title={currentUser.name}
              >
                {currentUser.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </Link>
              <button
                onClick={handleSignOut}
                className="rounded-full p-2 text-forest/50 transition hover:bg-forest/5 hover:text-forest"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/signin?mode=signup" className="btn-primary btn-sm">
                Join BlessNoms
                <ArrowUpRight size={14} />
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-full border border-line p-2.5 text-forest sm:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-cream px-5 pb-6 pt-3 sm:hidden">
          <nav className="flex flex-col">
            {anchors.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="border-b border-line/70 py-3 text-sm font-medium text-forest"
              >
                {item.label}
              </Link>
            ))}
            {currentUser ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="border-b border-line/70 py-3 text-sm font-medium text-forest"
                >
                  {roleLabel[currentUser.role]}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="py-3 text-left text-sm font-medium text-clay"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-4 flex gap-2">
                <Link
                  to="/signin"
                  onClick={() => setOpen(false)}
                  className="btn-outline flex-1"
                >
                  Sign in
                </Link>
                <Link
                  to="/signin?mode=signup"
                  onClick={() => setOpen(false)}
                  className="btn-primary flex-1"
                >
                  Join
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
