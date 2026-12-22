export type Role = "donor" | "recipient" | "admin";

export type CategoryId =
  | "bakery"
  | "produce"
  | "prepared"
  | "dairy"
  | "pantry"
  | "beverages";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  organization: string;
  area: string;
  phone: string;
  verified: boolean;
}

export interface Store {
  id: string;
  name: string;
  brand: string;
  address: string;
  area: string;
  lat: number;
  lng: number;
  verified: boolean;
}

export type ListingStatus = "available" | "reserved" | "closed";

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  donorId: string;
  storeId: string;
  portions: number;
  unit: string;
  weightKg: number;
  retailValue: number;
  price: number;
  pickupStart: string;
  pickupEnd: string;
  dayLabel: string;
  listedAgo: string;
  tags: string[];
  allergens: string[];
  image: string;
  status: ListingStatus;
  donor?: {
    id: string;
    name: string;
    role: Role;
    organization: string;
    area: string;
    verified: boolean;
  };
}

export type ReservationStatus = "pending" | "confirmed" | "collected" | "cancelled";

export interface Reservation {
  id: string;
  listingId: string;
  recipientId: string;
  portions: number;
  status: ReservationStatus;
  createdAt: string;
  code: string;
  note?: string;
}

export interface Area {
  name: string;
  lat: number;
  lng: number;
}

export interface ListingDraft {
  title: string;
  description: string;
  category: CategoryId;
  storeId: string;
  portions: number;
  unit: string;
  weightKg: number;
  retailValue: number;
  price: number;
  pickupStart: string;
  pickupEnd: string;
  tags: string[];
  allergens: string[];
  image: string;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  role: Role;
  organization: string;
  area: string;
  phone: string;
}
