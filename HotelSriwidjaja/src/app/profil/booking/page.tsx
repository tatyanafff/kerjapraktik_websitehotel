"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

const MONTH_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAY_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { day: "-", date: "-", month: "-", year: "-", full: dateStr };
  return {
    day: DAY_ID[d.getDay()],
    date: d.getDate(),
    month: MONTH_ID[d.getMonth()],
    year: d.getFullYear(),
    full: `${d.getDate()} ${MONTH_ID[d.getMonth()]} ${d.getFullYear()}`,
  };
}

const BOOKING_STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Konfirmasi",
  confirmed: "Diterima",
  rejected: "Ditolak",
  checked_in: "Check-In",
  checked_out: "Selesai",
  cancelled: "Dibatalkan",
};

const BOOKING_STATUS_STYLE: Record<string, React.CSSProperties> = {
  pending:    { background: "#fef9c3", color: "#854d0e" },
  confirmed:  { background: "#f0fdf4", color: "#15803d" },
  rejected:   { background: "#fef2f2", color: "#b91c1c" },
  checked_in: { background: "#eff6ff", color: "#1d4ed8" },
  checked_out:{ background: "#f8fafc", color: "#475569" },
  cancelled:  { background: "#f1f5f9", color: "#64748b" },
};

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pending:             "Belum Dibayar",
  pay_at_cashier:      "Bayar di Kasir",
  waiting_confirmation:"Menunggu Konfirmasi",
  confirmed:           "Lunas",
  rejected:            "Ditolak",
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  qris_bca:  "BCA",
  qris_umum: "E-Wallet",
  kasir:     "Kasir",
};

interface ApiBooking {
  id: string;
  nama: string;
  email: string;
  no_hp: string;
  tipe_kamar: string;
  checkin: string;
  checkout: string;
  payment_method: string;
  payment_status: string;
  status: string;
  created_at: string;
  permintaan_khusus?: string;
  alasan_tolak?: string;
}

export default function BookingHistoryPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    if (!user?.email) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/bookings", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat data");
      const data: ApiBooking[] = await res.json();
      const mine = data
        .filter((b) => b.email?.toLowerCase() === user.email.toLowerCase())
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setBookings(mine);
    } catch {
      setError("Gagal memuat histori booking. Pastikan backend berjalan di localhost:5000.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();

  }, [user]);

  if (!user) return null;

  return (
    <div className="profil-section">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.25rem" }}>
        <h2 className="profil-section-title" style={{ margin: 0 }}>Histori Booking</h2>
        <button
          onClick={fetchBookings}
          disabled={loading}
          style={{ fontSize: "0.75rem", padding: "0.3rem 0.9rem", background: "var(--accent, #2c4a3e)", color: "#fff", border: "none", cursor: "pointer", borderRadius: 3, fontWeight: 600 }}>
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>
      <p className="profil-section-desc">Riwayat semua kamar yang pernah Anda pesan.</p>

      {error && (
        <div style={{ padding: "0.75rem 1rem", background: "#fef2f2", color: "#b91c1c", fontSize: "0.85rem", border: "1px solid #fecaca", marginBottom: "1rem", borderRadius: 4 }}>
          {error}
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Memuat histori booking...
        </div>
      )}

      {!loading && bookings.length === 0 && !error ? (
        <div className="profil-empty" id="booking-empty">
          <div style={{ marginBottom: "1rem", fontSize: "1.2rem", color: "var(--text-light)" }}>—</div>
          <p>Belum ada histori booking.</p>
          <a href="/reservations" className="btn btn-primary" style={{ marginTop: "1rem" }}>
            Buat Reservasi
          </a>
        </div>
      ) : (
        <div className="booking-history-list" id="booking-history-list">
          {bookings.map((b) => {
            const ci = formatDate(b.checkin);
            const co = formatDate(b.checkout);
            const bStyle = BOOKING_STATUS_STYLE[b.status] || { background: "#f1f5f9", color: "#64748b" };
            return (
              <div key={b.id} className="booking-history-card">
                <div className="booking-history-header">
                  <div>
                    <div className="booking-history-id" style={{ fontFamily: "monospace", fontSize: "0.78rem", wordBreak: "break-all" }}>
                      {b.id}
                    </div>
                    <div className="booking-history-room">{b.tipe_kamar}</div>
                  </div>
                  <span style={{ padding: "4px 10px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700, ...bStyle }}>
                    {BOOKING_STATUS_LABEL[b.status] || b.status}
                  </span>
                </div>
                <div className="booking-history-details">
                  <div className="booking-history-detail-item">
                    <span className="detail-label">Check-in</span>
                    <span className="detail-value">{ci.full}</span>
                  </div>
                  <div className="booking-history-detail-item">
                    <span className="detail-label">Check-out</span>
                    <span className="detail-value">{co.full}</span>
                  </div>
                  <div className="booking-history-detail-item">
                    <span className="detail-label">Metode Bayar</span>
                    <span className="detail-value">{PAYMENT_METHOD_LABEL[b.payment_method] || b.payment_method || "-"}</span>
                  </div>
                  <div className="booking-history-detail-item">
                    <span className="detail-label">Status Pembayaran</span>
                    <span className="detail-value">
                      {PAYMENT_STATUS_LABEL[b.payment_status] || b.payment_status || "-"}
                    </span>
                  </div>
                  <div className="booking-history-detail-item">
                    <span className="detail-label">Tanggal Pesan</span>
                    <span className="detail-value">{formatDate(b.created_at).full}</span>
                  </div>
                </div>
                {b.permintaan_khusus && (
                  <div style={{ marginTop: "1rem", padding: "1rem", background: "#fefce8", borderLeft: "4px solid #ca8a04", fontSize: "0.85rem", borderRadius: 4 }}>
                    <p style={{ fontWeight: 600, color: "#854d0e", marginBottom: "0.25rem" }}>Permintaan Khusus:</p>
                    <p style={{ color: "#713f12", margin: 0 }}>{b.permintaan_khusus}</p>
                  </div>
                )}
                {b.status === "rejected" && b.alasan_tolak && (
                  <div style={{ marginTop: "1rem", padding: "1rem", background: "#fef2f2", borderLeft: "4px solid #dc2626", fontSize: "0.85rem", borderRadius: 4 }}>
                    <p style={{ fontWeight: 600, color: "#991b1b", marginBottom: "0.25rem" }}>Alasan Ditolak:</p>
                    <p style={{ color: "#7f1d1d", margin: 0 }}>{b.alasan_tolak}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
