import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  HeartHandshake,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useStore } from "../lib/store";
import { AREAS } from "../data/seed";
import type { Role } from "../types";

const roles: {
  id: Role;
  title: string;
  icon: typeof Store;
  body: string;
}[] = [
  {
    id: "donor",
    title: "Donor",
    icon: Store,
    body: "A grocer, bakery or kitchen with surplus food to list.",
  },
  {
    id: "recipient",
    title: "Recipient",
    icon: HeartHandshake,
    body: "A community fridge, kitchen, shelter or student union.",
  },
];

const demoAccounts = [
  {
    label: "Demo donor",
    email: "donor@blessnoms.my",
    note: "Jaya Grocer, Sunway Pyramid",
  },
  {
    label: "Demo recipient",
    email: "recipient@blessnoms.my",
    note: "Student/Low-Income Household",
  },
  {
    label: "Demo admin",
    email: "admin@blessnoms.my",
    note: "Bandar Sunway Food Rescue Network",
  },
];

export function Auth() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { signIn, signUp, currentUser } = useStore();
  const [mode, setMode] = useState<"signin" | "signup">(
    params.get("mode") === "signup" ? "signup" : "signin",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState(AREAS[0].name);
  const [role, setRole] = useState<Role>(
    params.get("role") === "recipient" ? "recipient" : "donor",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const redirect = params.get("redirect");

  useEffect(() => {
    if (currentUser) navigate(redirect ?? "/dashboard", { replace: true });
  }, [currentUser, navigate, redirect]);

  const orgLabel = "Store or business name";

  // Fields the user left empty or got wrong on the last submit attempt.
  const [missing, setMissing] = useState<string[]>([]);
  const fieldClass = (id: string) =>
    missing.includes(id) ? "field border-clay ring-2 ring-clay/20" : "field";
  const clear = (id: string) =>
    setMissing((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : prev));
  const validPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").length;
    return /^\+?[0-9\s()-]+$/.test(value.trim()) && digits >= 8 && digits <= 15;
  };

  const handleSignIn = async () => {
    setError("");
    const absent = [!email.trim() && "email", !password && "password"].filter(Boolean) as string[];
    if (absent.length) {
      setMissing(absent);
      setError("Please fill in all required fields (marked *).");
      return;
    }
    setMissing([]);
    setBusy(true);
    try {
      const result = await signIn(email, password);
      if (!result.ok) setError(result.error ?? "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async () => {
    setError("");
    const absent = [
      !name.trim() && "name",
      !phone.trim() && "phone",
      role === "donor" && !organization.trim() && "organization",
      !email.trim() && "signup-email",
      !password && "signup-password",
    ].filter(Boolean) as string[];
    if (absent.length) {
      setMissing(absent);
      setError("Please fill in all required fields (marked *).");
      return;
    }
    if (!validPhone(phone)) {
      setMissing(["phone"]);
      setError("Enter a valid phone number, for example +60 12-345 6789.");
      return;
    }
    if (password.length < 8) {
      setMissing(["signup-password"]);
      setError("Choose a password with at least 8 characters.");
      return;
    }
    setMissing([]);
    setBusy(true);
    try {
      const result = await signUp({
        name,
        email,
        password,
        role,
        organization: role === "donor" ? organization : name,
        area,
        phone,
      });
      if (!result.ok) setError(result.error ?? "Could not create the account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell grid gap-10 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:py-16">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden rounded-[2.25rem] bg-forest lg:block">
        <img
          src="/images/volunteers-food-rescue.jpg"
          alt="Volunteers moving boxes of rescued food"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/70 to-forest/30" />
        <div className="relative flex h-full flex-col justify-between p-9 text-cream">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-amber">
              BlessNoms · Klang Valley
            </p>
            <h2 className="mt-5 max-w-sm font-display text-[2.4rem] leading-[1.06]">
              Food waste is a logistics problem. We're fixing the logistics.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/65">
              One account gives your organisation a storefront for surplus, a
              reservation queue, and a record of every meal moved.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                icon: BadgeCheck,
                text: "Role-based dashboards for donors, recipients and coordinators",
              },
              {
                icon: Building2,
                text: "Distance-based matching across Bandar Sunway and Subang Jaya",
              },
              {
                icon: ShieldCheck,
                text: "Contact details shared only after a reservation is confirmed",
              },
            ].map((item) => (
              <div key={item.text} className="flex items-start gap-3">
                <item.icon size={16} className="mt-0.5 shrink-0 text-amber" />
                <p className="text-xs leading-relaxed text-cream/70">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-lg">
        <span className="eyebrow">
          {mode === "signin" ? "Welcome back" : "Join the network"}
        </span>
        <h1 className="mt-3 font-display text-4xl leading-none text-forest">
          {mode === "signin" ? "Sign in to BlessNoms" : "Create your account"}
        </h1>
        <p className="mt-3 text-sm text-muted">
          {mode === "signin"
            ? "Use your organisation email to pick up where you left off."
            : "Tell us who you are and which community you serve. Coordinators review new partner accounts before they can publish."}
        </p>

        <div className="mt-6 flex rounded-full border border-line bg-white/60 p-1">
          {(
            [
              { key: "signin", label: "Sign in" },
              { key: "signup", label: "Create account" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setMode(item.key);
                setError("");
              }}
              className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                mode === item.key
                  ? "bg-forest text-cream"
                  : "text-forest/60 hover:text-forest"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {mode === "signin" ? (
          <div className="mt-6 space-y-4">
            <div>
              <label className="label label-required" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={fieldClass("email")}
                aria-required="true"
                value={email}
                onChange={(event) => { setEmail(event.target.value); clear("email"); }}
                placeholder="you@organisation.my"
              />
            </div>
            <div>
              <label className="label label-required" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className={fieldClass("password")}
                aria-required="true"
                value={password}
                onChange={(event) => { setPassword(event.target.value); clear("password"); }}
                placeholder="••••••••"
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSignIn();
                }}
              />
            </div>

            {error && (
              <p className="rounded-xl bg-clay/10 px-3 py-2 text-sm text-clay">
                {error}
              </p>
            )}

            <button
              onClick={() => void handleSignIn()}
              disabled={busy}
              className="btn-primary w-full"
            >
              {busy ? "Signing in…" : "Sign in"} <ArrowRight size={15} />
            </button>

            <div className="rounded-2xl border border-dashed border-line bg-sand/50 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Demo accounts · password: blessnoms
              </p>
              <div className="mt-3 grid gap-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account.email}
                    onClick={() => {
                      setEmail(account.email);
                      setPassword("blessnoms");
                      setError("");
                    }}
                    className="flex items-center justify-between rounded-xl border border-line bg-white/80 px-3 py-2 text-left transition hover:border-forest/30"
                  >
                    <span>
                      <span className="block text-xs font-semibold text-forest">
                        {account.label}
                      </span>
                      <span className="block text-[10px] text-muted">
                        {account.note}
                      </span>
                    </span>
                    <span className="text-[10px] text-muted">Fill</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div>
              <span className="label">I'm joining as</span>
              <div className="grid gap-2 sm:grid-cols-3">
                {roles.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setRole(item.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      role === item.id
                        ? "border-forest bg-forest text-cream"
                        : "border-line bg-white/70 text-forest hover:border-forest/30"
                    }`}
                  >
                    <item.icon
                      size={16}
                      className={role === item.id ? "text-amber" : "text-moss"}
                    />
                    <span className="mt-2 block text-sm font-semibold">
                      {item.title}
                    </span>
                    <span
                      className={`mt-1 block text-[10px] leading-relaxed ${
                        role === item.id ? "text-cream/60" : "text-muted"
                      }`}
                    >
                      {item.body}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label label-required" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  className={fieldClass("name")}
                aria-required="true"
                  value={name}
                  onChange={(event) => { setName(event.target.value); clear("name"); }}
                  placeholder="Aisyah Rahman"
                />
              </div>
              <div>
                <label className="label label-required" htmlFor="phone">
                  Phone
                </label>
                <input
                  id="phone"
                  className={fieldClass("phone")}
                aria-required="true"
                  value={phone}
                  onChange={(event) => { setPhone(event.target.value); clear("phone"); }}
                  placeholder="+60 12-345 6789"
                />
              </div>
            </div>

            {role === "donor" && (
              <div>
                <label className="label label-required" htmlFor="organization">
                  {orgLabel}
                </label>
                <input
                  id="organization"
                  className={fieldClass("organization")}
                aria-required="true"
                  value={organization}
                  onChange={(event) => { setOrganization(event.target.value); clear("organization"); }}
                  placeholder="Jaya Grocer — Sunway Pyramid"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label label-required" htmlFor="signup-email">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  className={fieldClass("signup-email")}
                aria-required="true"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); clear("signup-email"); }}
                  placeholder="you@organisation.my"
                />
              </div>
              <div>
                <label className="label label-required" htmlFor="signup-area">
                  Primary area
                </label>
                <select
                  id="signup-area"
                  className="field"
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                >
                  {AREAS.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label label-required" htmlFor="signup-password">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                className={fieldClass("signup-password")}
                aria-required="true"
                value={password}
                onChange={(event) => { setPassword(event.target.value); clear("signup-password"); }}
                placeholder="At least 8 characters"
              />
            </div>

            <p className="text-[11px] text-muted">
              Fields marked <span className="font-semibold text-clay">*</span> are required.
            </p>

            <p className="rounded-xl bg-sand/60 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
              Your phone number and exact pickup address are visible only to
              organisations you have a confirmed reservation with. Coordinator
              accounts are provisioned by the network.
            </p>

            {error && (
              <p className="rounded-xl bg-clay/10 px-3 py-2 text-sm text-clay">
                {error}
              </p>
            )}

            <button
              onClick={() => void handleSignUp()}
              disabled={busy}
              className="btn-primary w-full"
            >
              {busy ? "Creating account…" : "Create account"}{" "}
              <ArrowRight size={15} />
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-muted">
          Demo build — accounts and reservations are stored by the BlessNoms
          API. Use a seeded demo account, or register a new organisation.{" "}
          <Link to="/browse" className="link-underline text-forest">
            Browse without signing in
          </Link>
        </p>
      </div>
    </div>
  );
}
