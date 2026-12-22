import type {
  Listing,
  ListingDraft,
  Reservation,
  SignUpInput,
  User,
} from "../types";
import type { CostEstimate, MealPreset, PriceItem } from "./costTypes";

const TOKEN_KEY = "blessnoms.token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getToken();
  const { method = "GET", body, signal } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "Can't reach the BlessNoms API. Start the server with npm run server.",
      0,
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    /* empty response body */
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
    }),

  register: (input: SignUpInput) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: input,
    }),

  me: () => request<{ user: User }>("/auth/me"),

  users: () => request<{ users: User[] }>("/users"),

  listings: () => request<{ listings: Listing[] }>("/listings"),

  createListing: (draft: ListingDraft) =>
    request<{ listing: Listing }>("/listings", { method: "POST", body: draft }),

  updateListing: (id: string, draft: ListingDraft) =>
    request<{ listing: Listing }>(`/listings/${id}`, {
      method: "PUT",
      body: draft,
    }),

  deleteListing: (id: string) =>
    request<{ ok: true }>(`/listings/${id}`, { method: "DELETE" }),

  reservations: () => request<{ reservations: Reservation[] }>("/reservations"),

  createReservation: (body: {
    listingId: string;
    portions: number;
    note?: string;
  }) =>
    request<{ reservation: Reservation; listing: Listing }>("/reservations", {
      method: "POST",
      body,
    }),

  updateReservationStatus: (
    id: string,
    status: Reservation["status"],
  ) =>
    request<{ reservation: Reservation; listing: Listing }>(
      `/reservations/${id}/status`,
      { method: "PATCH", body: { status } },
    ),

  costConfig: () =>
    request<{ priceIndex: PriceItem[]; presets: MealPreset[] }>("/cost/config"),

  estimateCost: (
    body: { ingredients: { id: string; qty: number; unit: string }[]; servings: number },
    signal?: AbortSignal,
  ) =>
    request<{ estimate: CostEstimate }>("/cost/estimate", {
      method: "POST",
      body,
      signal,
    }),

  resetDemo: () => request<{ ok: true }>("/dev/reset", { method: "POST" }),
};
