export interface Room {
  id: string;
  slug: string;
  name: string;
  category: "standard" | "superior" | "deluxe" | "standard-fan" | "medium" | "executive" | "family";
  description: string;
  shortDescription: string;
  price: number;
  maxGuests: number;
  bedType: string;
  size: number; // sqm
  amenities: string[];
  images: string[];
  available: boolean;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  icon: string;
  images: string[];
  features: string[];
}

export interface Guest {
  name: string;
  email: string;
  phone: string;
  idType: "ktp" | "passport" | "sim";
  idNumber: string;
  specialRequests?: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  guest: Guest;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalPrice: number;
  status: BookingStatus;
  paymentMethod?: string;
  createdAt: string;
}

export type PaymentMethod =
  | "bca_va"
  | "mandiri_va"
  | "bni_va"
  | "qris"
  | "credit_card";

export interface PaymentOption {
  id: PaymentMethod;
  name: string;
  icon: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  image: string;
}

export interface Testimonial {
  name: string;
  rating: number;
  text: string;
  date: string;
  origin: string;
}
