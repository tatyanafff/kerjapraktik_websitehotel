

// Communicates with http://localhost:3000/api/db

const DB_API_URL = "/api/db";

export type UserRole = "user" | "admin";

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  name: string;
  phone: string;
  email: string;
  photoBase64?: string;
  nik?: string;
  address?: string;
  gender?: "L" | "P" | "";
  birthDate?: string;
  nationality?: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export type PaymentMethod = "kasir" | "qris_bca" | "qris_umum";
export type PaymentStatus = "pending" | "confirmed";

export interface Booking {
  id: string;
  userId: string;
  guestName: string;
  guestPhone: string;
  roomSlug: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalPrice: number;
  paymentMethod: string;
  bookingStatus: BookingStatus;
  paymentStatus: string;
  paymentProof?: string;
  email?: string;
  no_hp?: string;
  jumlah_tamu?: number;
  specialRequests?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  body: string;
  read: boolean;
  createdAt: string;
}

interface DBState {
  hsw_accounts: UserAccount[];
  hsw_profiles: UserProfile[];
  hsw_bookings: Booking[];
  hsw_messages: Message[];
  hsw_session: UserAccount | null;
}

export async function fetchDB(): Promise<DBState> {
  const res = await fetch(DB_API_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch DB");
  return res.json();
}

async function patchDB(key: keyof DBState, value: unknown): Promise<void> {
  await fetch(DB_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ [key]: value }),
  });
}

export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash.toString(16);
}

export async function getAllAccounts(): Promise<UserAccount[]> {
  const db = await fetchDB();
  return db.hsw_accounts || [];
}

export async function findAccountByEmail(
  email: string
): Promise<UserAccount | undefined> {
  const accounts = await getAllAccounts();
  return accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
}

export async function getAllBookings(): Promise<Booking[]> {
  try {
    const res = await fetch("http://localhost:5000/api/bookings", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch bookings from backend");
    const data = await res.json();

    return data.map((b: any) => ({
      id: b.id,
      userId: b.email, 
      guestName: b.nama || b.guestName || "Tamu",
      guestPhone: b.no_hp || b.guestPhone || "-",
      roomSlug: b.roomSlug || "standard",
      roomName: b.tipe_kamar || b.roomName || "-",
      checkIn: b.checkin || b.checkIn || "-",
      checkOut: b.checkout || b.checkOut || "-",
      nights: b.nights || 0,
      totalPrice: b.totalPrice || 0,
      paymentMethod: b.payment_method || "qris",
      bookingStatus: b.status || "pending",
      paymentStatus: b.payment_status || "pending",
      paymentProof: b.payment_proof,
      email: b.email,
      no_hp: b.no_hp,
      jumlah_tamu: b.jumlah_tamu,
      createdAt: b.created_at || new Date().toISOString()
    }));
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return [];
  }
}

export async function updateBookingStatus(
  bookingId: string,
  bookingStatus?: BookingStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  try {
    if (bookingStatus) {
      await fetch(`http://localhost:5000/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: bookingStatus }),
      });
    }
    if (paymentStatus) {
      await fetch(`http://localhost:5000/api/bookings/${bookingId}/payment-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_status: paymentStatus }),
      });
    }
  } catch (error) {
    console.error("Error updating status:", error);
    throw error;
  }
}

export async function getAllMessages(): Promise<Message[]> {
  const db = await fetchDB();
  return (db.hsw_messages || []).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function markMessageRead(id: string): Promise<void> {
  const db = await fetchDB();
  const messages = db.hsw_messages || [];
  const idx = messages.findIndex((m) => m.id === id);
  if (idx >= 0) {
    messages[idx].read = true;
    await patchDB("hsw_messages", messages);
  }
}

const ADMIN_SESSION_KEY = "hsw_admin_session";

export function getAdminSession(): UserAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

export function setAdminSession(account: UserAccount): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(account));
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ADMIN_SESSION_KEY);
}
