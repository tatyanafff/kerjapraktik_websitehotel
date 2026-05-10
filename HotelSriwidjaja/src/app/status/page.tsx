"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

type BookingStatus = "pending" | "confirmed" | "rejected" | "checked_in" | "checked_out" | string;
type PaymentStatus = "pending" | "waiting_confirmation" | "confirmed" | "rejected" | "pay_at_cashier" | string;

interface BookingRecord {
  id: string;
  nama: string;
  email: string;
  no_hp: string;
  tipe_kamar: string;
  checkin: string;
  checkout: string;
  payment_method: string;
  payment_status: PaymentStatus;
  status: BookingStatus;
  created_at: string;
  permintaan_khusus?: string;
  alasan_tolak?: string;
}

const BOOKING_STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Konfirmasi Admin",
  confirmed: "Booking Diterima",
  rejected: "Booking Ditolak",
  checked_in: "Sudah Check-In",
  checked_out: "Selesai / Check-Out",
};

const BOOKING_STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  pending: { bg: "#fef9c3", color: "#854d0e" },
  confirmed: { bg: "#f0fdf4", color: "#15803d" },
  rejected: { bg: "#fef2f2", color: "#b91c1c" },
  checked_in: { bg: "#eff6ff", color: "#1d4ed8" },
  checked_out: { bg: "#f8fafc", color: "#475569" },
};

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pending: "Belum Dibayar / Menunggu Pembayaran",
  pay_at_cashier: "Bayar di Kasir saat Check-In",
  waiting_confirmation: "Bukti Pembayaran Menunggu Konfirmasi",
  confirmed: "Pembayaran Lunas",
  rejected: "Pembayaran Ditolak",
};

const PAYMENT_STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  pending: { bg: "#fef9c3", color: "#854d0e" },
  pay_at_cashier: { bg: "#fffbeb", color: "#92400e" },
  waiting_confirmation: { bg: "#eff6ff", color: "#1d4ed8" },
  confirmed: { bg: "#f0fdf4", color: "#15803d" },
  rejected: { bg: "#fef2f2", color: "#b91c1c" },
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  qris_bca: "BCA",
  qris_umum: "E-Wallet",
  kasir: "Kasir",
};

export default function StatusPage() {
  const { user } = useAuth();
  const [results, setResults] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.email) {
      fetchBookingsByEmail(user.email);
    }

  }, [user]);

  const fetchBookingsByEmail = async (email: string) => {
    setLoading(true);
    setError("");
    setSearched(false);
    try {
      const res = await fetch("http://localhost:5000/api/bookings");
      if (!res.ok) throw new Error("Gagal mengambil data dari server.");
      const data: BookingRecord[] = await res.json();
      const filtered = data.filter((b) =>
        b.email?.toLowerCase() === email.toLowerCase()
      );
      setResults(filtered);
      setSearched(true);
    } catch {
      setError("Gagal menghubungi server. Pastikan backend berjalan di localhost:5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg-primary, #fafaf8)", padding: "10rem 1rem 4rem" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>

        <div style={{ marginBottom: "2.5rem", textAlign: "center" }}>
          <p style={{ fontSize: "0.75rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
            Hotel Sriwidjaja
          </p>
          <h1 style={{ fontFamily: "var(--font-serif, Georgia, serif)", fontSize: "clamp(1.8rem, 4vw, 2.5rem)", fontWeight: 400, letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
            Status Booking
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            {user
              ? "Berikut adalah status reservasi yang terdaftar dengan akun Anda."
              : "Silakan login untuk melihat status reservasi Anda."}
          </p>
        </div>

        {user && (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "0.75rem 1.25rem", marginBottom: "1.5rem", fontSize: "0.85rem", color: "#15803d", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <span>✓ Menampilkan booking untuk: <strong>{user.email}</strong></span>
            <button
              onClick={() => fetchBookingsByEmail(user.email)}
              disabled={loading}
              style={{ fontSize: "0.75rem", padding: "0.3rem 0.75rem", background: "#15803d", color: "#fff", border: "none", cursor: "pointer", borderRadius: 3, fontWeight: 600 }}>
              {loading ? "Memuat..." : "Refresh"}
            </button>
          </div>
        )}

        {searched && results.length === 0 && (
          <div style={{ textAlign: "center", padding: "2.5rem", background: "#fff", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
            <p style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Tidak ada booking ditemukan.</p>
            <p style={{ fontSize: "0.85rem" }}>
              {user
                ? "Anda belum memiliki riwayat booking dengan akun ini."
                : `Anda belum login atau tidak ada data booking.`}
            </p>
          </div>
        )}

        {results.map((b) => {
          const bstatus = BOOKING_STATUS_LABEL[b.status] || b.status;
          const bcolor = BOOKING_STATUS_COLOR[b.status] || { bg: "#f8fafc", color: "#475569" };
          const pstatus = PAYMENT_STATUS_LABEL[b.payment_status] || b.payment_status;
          const pcolor = PAYMENT_STATUS_COLOR[b.payment_status] || { bg: "#f8fafc", color: "#475569" };

          return (
            <div key={b.id} style={{ background: "#fff", border: "1px solid var(--border)", marginBottom: "1.5rem", overflow: "hidden" }}>

              <div style={{ background: "var(--bg-secondary, #f5f5f0)", padding: "1rem 1.5rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>ID Booking</p>
                  <p style={{ fontFamily: "monospace", fontSize: "0.85rem", wordBreak: "break-all" }}>{b.id}</p>
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                  {b.created_at ? new Date(b.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) : "-"}
                </div>
              </div>

              <div style={{ padding: "1.5rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                  <div>
                    <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>Nama</p>
                    <p style={{ fontWeight: 600 }}>{b.nama}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>Kamar</p>
                    <p style={{ fontWeight: 600 }}>{b.tipe_kamar}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>Check-in</p>
                    <p>{b.checkin}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>Check-out</p>
                    <p>{b.checkout}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>Metode Pembayaran</p>
                    <p>{PAYMENT_METHOD_LABEL[b.payment_method] || b.payment_method || "-"}</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <div style={{ padding: "0.5rem 1rem", borderRadius: 4, background: bcolor.bg, color: bcolor.color, fontSize: "0.82rem", fontWeight: 600 }}>
                    Booking: {bstatus}
                  </div>
                  <div style={{ padding: "0.5rem 1rem", borderRadius: 4, background: pcolor.bg, color: pcolor.color, fontSize: "0.82rem", fontWeight: 600 }}>
                    Pembayaran: {pstatus}
                  </div>
                </div>

                {b.permintaan_khusus && (
                  <div style={{ marginTop: "1rem", padding: "1rem", background: "#fefce8", borderLeft: "4px solid #ca8a04", fontSize: "0.85rem" }}>
                    <p style={{ fontWeight: 600, color: "#854d0e", marginBottom: "0.25rem" }}>Permintaan Khusus:</p>
                    <p style={{ color: "#713f12" }}>{b.permintaan_khusus}</p>
                  </div>
                )}
                {b.status === "rejected" && b.alasan_tolak && (
                  <div style={{ marginTop: "1rem", padding: "1rem", background: "#fef2f2", borderLeft: "4px solid #dc2626", fontSize: "0.85rem" }}>
                    <p style={{ fontWeight: 600, color: "#991b1b", marginBottom: "0.25rem" }}>Alasan Ditolak:</p>
                    <p style={{ color: "#7f1d1d" }}>{b.alasan_tolak}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <Link href="/" style={{ color: "var(--text-secondary)", fontSize: "0.85rem", textDecoration: "underline" }}>
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
