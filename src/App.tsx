import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { RefreshCw, X } from "lucide-react";
import { useStore } from "./lib/store";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { Browse } from "./pages/Browse";
import { ListingDetail } from "./pages/ListingDetail";
import { Auth } from "./pages/Auth";
import { Dashboard } from "./pages/Dashboard";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1));
      if (element) {
        const timer = window.setTimeout(
          () => element.scrollIntoView({ behavior: "smooth", block: "start" }),
          80,
        );
        return () => window.clearTimeout(timer);
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

function NotFound() {
  return (
    <div className="shell py-24 text-center">
      <span className="eyebrow justify-center">404</span>
      <h1 className="mt-3 font-display text-4xl text-forest">
        This shelf is empty
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        The page you're looking for has moved or never existed. There is still
        good food waiting on the listings page.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link to="/" className="btn-primary">
          Back home
        </Link>
        <Link to="/browse" className="btn-outline">
          Browse surplus
        </Link>
      </div>
    </div>
  );
}

function ApiStatus() {
  const { error, refresh, dismissError } = useStore();
  if (!error) return null;

  return (
    <div className="border-b border-clay/20 bg-clay/10">
      <div className="shell flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs text-clay">
        <p>{error}</p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => void refresh()}
            className="inline-flex items-center gap-1.5 rounded-full border border-clay/30 px-2.5 py-1 font-semibold transition hover:bg-clay/10"
          >
            <RefreshCw size={11} /> Retry
          </button>
          <button
            onClick={dismissError}
            className="rounded-full p-1 transition hover:bg-clay/10"
            aria-label="Dismiss"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollManager />
      <Nav />
      <ApiStatus />
      <main className="flex-1" id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/signin" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
