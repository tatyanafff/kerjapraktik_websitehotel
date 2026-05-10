"use client";
import { useEffect, useState } from "react";
import { getAllBookings, updateBookingStatus, type Booking } from "@/lib/db";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  kasir: "Bayar di Kasir",
  qris_bca: "QRIS BCA",
  qris_umum: "QRIS Umum",
};

export default function AdminKonfirmasiPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [confirmed, setConfirmed] = useState<string[]>([]);

  const load = () => {
    const data = getAllBookings()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setBookings(data);
  };

  useEffect(() => { load(); }, []);

  const handleConfirm = (id: string) => {
    updateBookingStatus(id, "confirmed", "confirmed");
    setConfirmed((prev) => [...prev, id]);
    load();
  };

  const pending = bookings.filter((b) => b.paymentStatus === "pending");
  const done = bookings.filter((b) => b.paymentStatus === "confirmed");

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Konfirmasi Pembayaran</h1>
        <p>Konfirmasi pembayaran dari tamu yang bayar via kasir atau QRIS</p>
      </div>

      <div className="admin-section">
        <h2 className="admin-section-title">
          Menunggu Konfirmasi
          {pending.length > 0 && (
            <span className="admin-badge admin-badge-warning" style={{ marginLeft: "0.75rem", fontSize: "0.75rem" }}>
              {pending.length}
            </span>
          )}
        </h2>

        {pending.length === 0 ? (
          <div className="admin-empty">Tidak ada pembayaran yang menunggu konfirmasi.</div>
        ) : (
          <div className="admin-konfirmasi-list">
            {pending.map((b) => (
              <div key={b.id} className="admin-konfirmasi-card" id={`konfirmasi-${b.id}`}>
                <div className="admin-konfirmasi-info">
                  <div className="admin-konfirmasi-id">{b.id}</div>
                  <div className="admin-konfirmasi-guest"><strong>{b.guestName}</strong> — {b.guestPhone}</div>
                  <div className="admin-konfirmasi-room">{b.roomName}</div>
                  <div className="admin-konfirmasi-dates">{b.checkIn} → {b.checkOut} ({b.nights} malam)</div>
                  <div className="admin-konfirmasi-method">
                    <span className="admin-badge admin-badge-info">
                      {PAYMENT_METHOD_LABEL[b.paymentMethod] || b.paymentMethod}
                    </span>
                  </div>
                </div>
                <div className="admin-konfirmasi-actions">
                  <div className="admin-konfirmasi-total">
                    Rp {b.totalPrice.toLocaleString("id-ID")}
                  </div>
                  <button
                    className="admin-confirm-btn"
                    onClick={() => handleConfirm(b.id)}
                    id={`btn-konfirmasi-${b.id}`}
                  >
                    Konfirmasi Pembayaran
                  </button>
                  {confirmed.includes(b.id) && (
                    <div style={{ color: "#16a34a", fontSize: "0.8rem", marginTop: "0.5rem" }}>
                      Dikonfirmasi!
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {done.length > 0 && (
        <div className="admin-section">
          <h2 className="admin-section-title">Sudah Dikonfirmasi</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID Booking</th>
                  <th>Tamu</th>
                  <th>Kamar</th>
                  <th>Metode</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {done.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.id}</strong></td>
                    <td>{b.guestName}</td>
                    <td>{b.roomName}</td>
                    <td>{PAYMENT_METHOD_LABEL[b.paymentMethod] || b.paymentMethod}</td>
                    <td>Rp {b.totalPrice.toLocaleString("id-ID")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
