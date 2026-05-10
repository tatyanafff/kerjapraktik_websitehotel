"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getBookingsByUser, type Booking } from "@/lib/db";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  kasir: "Bayar di Kasir",
  qris_bca: "QRIS BCA",
  qris_umum: "QRIS Umum",
};

export default function RiwayatPembayaranPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (user) {
      const data = getBookingsByUser(user.id).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setBookings(data);
    }
  }, [user]);

  if (!user) return null;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  };

  return (
    <div className="profil-section">
      <h2 className="profil-section-title">Histori Pembayaran</h2>
      <p className="profil-section-desc">
        Riwayat semua transaksi pembayaran booking Anda.
      </p>

      {bookings.length === 0 ? (
        <div className="profil-empty" id="riwayat-empty">
          <div style={{ marginBottom: "1rem", fontSize: "1.2rem", color: "var(--text-light)" }}>—</div>
          <p>Belum ada histori pembayaran.</p>
          <a href="/reservations" className="btn btn-primary" style={{ marginTop: "1rem" }}>
            Buat Reservasi
          </a>
        </div>
      ) : (
        <div className="riwayat-list" id="riwayat-pembayaran-list">
          {bookings.map((b) => (
            <div key={b.id} className="riwayat-card">
              <div className="riwayat-header">
                <div>
                  <div className="riwayat-id">{b.id}</div>
                  <div className="riwayat-room">{b.roomName}</div>
                  <div className="riwayat-date">{formatDate(b.createdAt)}</div>
                </div>
                <div className="riwayat-status-wrap">
                  {b.paymentStatus === "confirmed" ? (
                    <div className="riwayat-status confirmed" id={`status-${b.id}`}>
                      <span className="riwayat-check" />
                      <span>Pembayaran Dikonfirmasi</span>
                    </div>
                  ) : (
                    <div className="riwayat-status pending" id={`status-${b.id}`}>
                      <span className="riwayat-clock" />
                      <span>Menunggu Konfirmasi</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="riwayat-details">
                <div className="riwayat-detail-row">
                  <span>Metode Pembayaran</span>
                  <span>{PAYMENT_METHOD_LABEL[b.paymentMethod] || b.paymentMethod}</span>
                </div>
                <div className="riwayat-detail-row">
                  <span>Check-in / Check-out</span>
                  <span>{b.checkIn} — {b.checkOut}</span>
                </div>
                <div className="riwayat-detail-row">
                  <span>Jumlah Malam</span>
                  <span>{b.nights} malam</span>
                </div>
                <div className="riwayat-detail-row total">
                  <span>Total Pembayaran</span>
                  <span>Rp {b.totalPrice.toLocaleString("id-ID")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
