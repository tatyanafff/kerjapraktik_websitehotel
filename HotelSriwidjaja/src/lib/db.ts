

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

export interface ResetToken {
  email: string;
  token: string;
  expiresAt: number;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export type PaymentMethod =
  | "kasir"
  | "qris_bca"
  | "qris_umum";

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
  paymentMethod: PaymentMethod;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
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

const KEYS = {
  ACCOUNTS: "hsw_accounts",
  PROFILES: "hsw_profiles",
  BOOKINGS: "hsw_bookings",
  MESSAGES: "hsw_messages",
  SESSION: "hsw_session",
  RESET_TOKENS: "hsw_reset_tokens",
};

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) || "[]") as T[];
  } catch {
    return [];
  }
}

function write<T>(key: string, data: T[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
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

export function getAllAccounts(): UserAccount[] {
  return read<UserAccount>(KEYS.ACCOUNTS);
}

export function findAccountByEmail(email: string): UserAccount | undefined {
  return getAllAccounts().find(
    (a) => a.email.toLowerCase() === email.toLowerCase()
  );
}

export function createAccount(
  email: string,
  password: string,
  name: string,
  phone: string
): UserAccount {
  const accounts = getAllAccounts();
  const existing = accounts.find(
    (a) => a.email.toLowerCase() === email.toLowerCase()
  );
  if (existing) throw new Error("Email sudah terdaftar.");
  const id = generateId();
  const newAccount: UserAccount = {
    id,
    email,
    passwordHash: simpleHash(password),
    role: "user",
    createdAt: new Date().toISOString(),
  };
  write(KEYS.ACCOUNTS, [...accounts, newAccount]);

  const profiles = read<UserProfile>(KEYS.PROFILES);
  const profile: UserProfile = { userId: id, name, phone, email };
  write(KEYS.PROFILES, [...profiles, profile]);

  return newAccount;
}

export function generateResetToken(email: string): string {
  const tokens = read<ResetToken>(KEYS.RESET_TOKENS);
  const token = generateId() + generateId(); 
  const expiresAt = Date.now() + 60 * 60 * 1000; 

  const newTokens = tokens.filter(t => t.email.toLowerCase() !== email.toLowerCase());
  newTokens.push({ email, token, expiresAt });
  write(KEYS.RESET_TOKENS, newTokens);

  return token;
}

export function validateResetToken(email: string, token: string): boolean {
  const tokens = read<ResetToken>(KEYS.RESET_TOKENS);
  const found = tokens.find(t => t.email.toLowerCase() === email.toLowerCase() && t.token === token);

  if (!found) return false;
  if (Date.now() > found.expiresAt) return false; 

  return true;
}

export function updatePassword(email: string, newPassword: string): void {
  const accounts = getAllAccounts();
  const idx = accounts.findIndex(a => a.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) throw new Error("Akun tidak ditemukan");

  accounts[idx].passwordHash = simpleHash(newPassword);
  write(KEYS.ACCOUNTS, accounts);

  const tokens = read<ResetToken>(KEYS.RESET_TOKENS);
  const newTokens = tokens.filter(t => t.email.toLowerCase() !== email.toLowerCase());
  write(KEYS.RESET_TOKENS, newTokens);
}

export function getSession(): UserAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEYS.SESSION);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

export function setSession(account: UserAccount): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.SESSION, JSON.stringify(account));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEYS.SESSION);
}

export function getProfile(userId: string): UserProfile | undefined {
  return read<UserProfile>(KEYS.PROFILES).find((p) => p.userId === userId);
}

export function saveProfile(profile: UserProfile): void {
  const profiles = read<UserProfile>(KEYS.PROFILES);
  const idx = profiles.findIndex((p) => p.userId === profile.userId);
  if (idx >= 0) {
    profiles[idx] = profile;
  } else {
    profiles.push(profile);
  }
  write(KEYS.PROFILES, profiles);
}

export function getAllBookings(): Booking[] {
  return read<Booking>(KEYS.BOOKINGS);
}

export function getBookingsByUser(userId: string): Booking[] {
  return getAllBookings().filter((b) => b.userId === userId);
}

export function saveBooking(booking: Booking): void {
  const bookings = getAllBookings();
  const idx = bookings.findIndex((b) => b.id === booking.id);
  if (idx >= 0) {
    bookings[idx] = booking;
  } else {
    bookings.push(booking);
  }
  write(KEYS.BOOKINGS, bookings);
}

export function createBooking(data: Omit<Booking, "id" | "createdAt">): Booking {
  const booking: Booking = {
    ...data,
    id: "SRW-" + generateId(),
    createdAt: new Date().toISOString(),
  };
  saveBooking(booking);
  return booking;
}

export function updateBookingStatus(
  bookingId: string,
  bookingStatus?: BookingStatus,
  paymentStatus?: PaymentStatus
): void {
  const bookings = getAllBookings();
  const idx = bookings.findIndex((b) => b.id === bookingId);
  if (idx >= 0) {
    if (bookingStatus) bookings[idx].bookingStatus = bookingStatus;
    if (paymentStatus) bookings[idx].paymentStatus = paymentStatus;
    write(KEYS.BOOKINGS, bookings);
  }
}

export function getAllMessages(): Message[] {
  return read<Message>(KEYS.MESSAGES).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function saveMessage(data: Omit<Message, "id" | "read" | "createdAt">): Message {
  const messages = read<Message>(KEYS.MESSAGES);
  const msg: Message = {
    ...data,
    id: generateId(),
    read: false,
    createdAt: new Date().toISOString(),
  };
  write(KEYS.MESSAGES, [...messages, msg]);
  return msg;
}

export function markMessageRead(id: string): void {
  const messages = read<Message>(KEYS.MESSAGES);
  const idx = messages.findIndex((m) => m.id === id);
  if (idx >= 0) {
    messages[idx].read = true;
    write(KEYS.MESSAGES, messages);
  }
}

export function seedAdmin(): void {
  const accounts = getAllAccounts();
  const hasAdmin = accounts.some((a) => a.role === "admin");
  if (!hasAdmin) {
    const adminAccount: UserAccount = {
      id: "ADMIN001",
      email: "admin@hotelsriwidjaja.com",
      passwordHash: simpleHash("admin123"),
      role: "admin",
      createdAt: new Date().toISOString(),
    };
    write(KEYS.ACCOUNTS, [...accounts, adminAccount]);
    const profiles = read<UserProfile>(KEYS.PROFILES);
    const adminProfile: UserProfile = {
      userId: "ADMIN001",
      name: "Admin Hotel Sriwidjaja",
      phone: "+62 821 7913 5555",
      email: "admin@hotelsriwidjaja.com",
    };
    write(KEYS.PROFILES, [...profiles, adminProfile]);
  }
}
