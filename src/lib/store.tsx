import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Listing,
  ListingDraft,
  Reservation,
  SignUpInput,
  User,
} from "../types";
import { api, ApiError, clearToken, getToken, setToken } from "./api";
import { getCurrentPosition, type GeoOrigin } from "./geolocation";

interface State {
  users: User[];
  listings: Listing[];
  reservations: Reservation[];
  currentUser: User | null;
}

const emptyState: State = {
  users: [],
  listings: [],
  reservations: [],
  currentUser: null,
};

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface ReservationResult extends ActionResult {
  code?: string;
}

interface StoreValue extends State {
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  dismissError: () => void;
  signIn: (email: string, password: string) => Promise<ActionResult>;
  signUp: (input: SignUpInput) => Promise<ActionResult>;
  signOut: () => void;
  createListing: (draft: ListingDraft) => Promise<ActionResult>;
  updateListing: (id: string, draft: ListingDraft) => Promise<ActionResult>;
  deleteListing: (id: string) => Promise<ActionResult>;
  reserve: (
    listingId: string,
    portions: number,
    note: string,
  ) => Promise<ReservationResult>;
  updateReservation: (
    id: string,
    status: Reservation["status"],
  ) => Promise<ActionResult>;
  resetDemo: () => Promise<ActionResult>;
  origin: GeoOrigin | null;
  locating: boolean;
  locationError: string | null;
  useMyLocation: () => Promise<void>;
  clearLocation: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const messageFor = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(emptyState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState<GeoOrigin | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    let currentUser: User | null = null;
    let users: User[] = [];
    let reservations: Reservation[] = [];

    if (getToken()) {
      try {
        const me = await api.me();
        currentUser = me.user;
        const [directory, claims] = await Promise.all([
          api.users(),
          api.reservations(),
        ]);
        users = directory.users;
        reservations = claims.reservations;
      } catch (caught) {
        if (caught instanceof ApiError && caught.status === 401) {
          clearToken();
        } else {
          throw caught;
        }
      }
    }

    const { listings } = await api.listings();
    setState({ users, listings, reservations, currentUser });
    setError(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } catch (caught) {
        if (!cancelled) setError(messageFor(caught));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      try {
        const { token, user } = await api.login(email.trim(), password);
        setToken(token);
        const [directory, claims] = await Promise.all([
          api.users(),
          api.reservations(),
        ]);
        setState((prev) => ({
          ...prev,
          currentUser: user,
          users: directory.users,
          reservations: claims.reservations,
        }));
        setError(null);
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: messageFor(caught) };
      }
    },
    [],
  );

  const signUp = useCallback(
    async (input: SignUpInput): Promise<ActionResult> => {
      try {
        const { token, user } = await api.register(input);
        setToken(token);
        const [directory, claims] = await Promise.all([
          api.users(),
          api.reservations(),
        ]);
        setState((prev) => ({
          ...prev,
          currentUser: user,
          users: directory.users,
          reservations: claims.reservations,
        }));
        setError(null);
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: messageFor(caught) };
      }
    },
    [],
  );

  const signOut = useCallback(() => {
    clearToken();
    setState((prev) => ({
      ...prev,
      currentUser: null,
      users: [],
      reservations: [],
    }));
  }, []);

  const createListing = useCallback(
    async (draft: ListingDraft): Promise<ActionResult> => {
      try {
        const { listing } = await api.createListing(draft);
        setState((prev) => ({
          ...prev,
          listings: [listing, ...prev.listings],
        }));
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: messageFor(caught) };
      }
    },
    [],
  );

  const updateListing = useCallback(
    async (id: string, draft: ListingDraft): Promise<ActionResult> => {
      try {
        const { listing } = await api.updateListing(id, draft);
        setState((prev) => ({
          ...prev,
          listings: prev.listings.map((item) =>
            item.id === id ? listing : item,
          ),
        }));
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: messageFor(caught) };
      }
    },
    [],
  );

  const deleteListing = useCallback(async (id: string): Promise<ActionResult> => {
    try {
      await api.deleteListing(id);
      setState((prev) => ({
        ...prev,
        listings: prev.listings.filter((item) => item.id !== id),
        reservations: prev.reservations.filter(
          (reservation) => reservation.listingId !== id,
        ),
      }));
      return { ok: true };
    } catch (caught) {
      return { ok: false, error: messageFor(caught) };
    }
  }, []);

  const reserve = useCallback(
    async (
      listingId: string,
      portions: number,
      note: string,
    ): Promise<ReservationResult> => {
      try {
        const { reservation, listing } = await api.createReservation({
          listingId,
          portions,
          note,
        });
        setState((prev) => ({
          ...prev,
          reservations: [reservation, ...prev.reservations],
          listings: prev.listings.map((item) =>
            item.id === listing.id ? listing : item,
          ),
        }));
        return { ok: true, code: reservation.code };
      } catch (caught) {
        return { ok: false, error: messageFor(caught) };
      }
    },
    [],
  );

  const updateReservation = useCallback(
    async (
      id: string,
      status: Reservation["status"],
    ): Promise<ActionResult> => {
      try {
        const { reservation, listing } = await api.updateReservationStatus(
          id,
          status,
        );
        setState((prev) => ({
          ...prev,
          reservations: prev.reservations.map((item) =>
            item.id === id ? reservation : item,
          ),
          listings: prev.listings.map((item) =>
            item.id === listing.id ? listing : item,
          ),
        }));
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: messageFor(caught) };
      }
    },
    [],
  );

  const resetDemo = useCallback(async (): Promise<ActionResult> => {
    try {
      await api.resetDemo();
      clearToken();
      setState(emptyState);
      await refresh();
      return { ok: true };
    } catch (caught) {
      return { ok: false, error: messageFor(caught) };
    }
  }, [refresh]);

  // Held in memory only: the position is never sent to the server or saved.
  const useMyLocation = useCallback(async () => {
    setLocating(true);
    setLocationError(null);
    try {
      setOrigin(await getCurrentPosition());
    } catch (caught) {
      setLocationError(messageFor(caught));
    } finally {
      setLocating(false);
    }
  }, []);

  const clearLocation = useCallback(() => {
    setOrigin(null);
    setLocationError(null);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      loading,
      error,
      refresh,
      dismissError: () => setError(null),
      signIn,
      signUp,
      signOut,
      createListing,
      updateListing,
      deleteListing,
      reserve,
      updateReservation,
      resetDemo,
      origin,
      locating,
      locationError,
      useMyLocation,
      clearLocation,
    }),
    [
      state,
      loading,
      error,
      refresh,
      signIn,
      signUp,
      signOut,
      createListing,
      updateListing,
      deleteListing,
      reserve,
      updateReservation,
      resetDemo,
      origin,
      locating,
      locationError,
      useMyLocation,
      clearLocation,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
