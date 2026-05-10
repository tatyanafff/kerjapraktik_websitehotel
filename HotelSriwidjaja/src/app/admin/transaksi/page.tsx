"use client";
import { useEffect, useState } from "react";
import { getAllBookings, updateBookingStatus, type Booking } from "@/lib/db";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  kasir: "Bayar di Kasir",
  qris_bca: "QRIS BCA",
  qris_umum: "QRIS Umum",
};

export default function AdminTransaksiPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  const load = () => {
    const data = getAllBookings().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setBookings(data);
  };

  useEffect(() => { load(); }, []);

  const handleConfirm = (id: string) => {
    updateBookingStatus(id, undefined, "confirmed");
    load();
  };

  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === "confirmed")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Histori Transaksi</h1>
        <p>Semua transaksi pembayaran booking kamar</p>
      </div>

      <div className="admin-stats-row">
        <div className="admin-mini-stat">
          <div className="admin-mini-stat-value">{bookings.length}</div>
          <div className="admin-mini-stat-label">Total Transaksi</div>
        </div>
        <div className="admin-mini-stat">
          <div className="admin-mini-stat-value" style={{ color: "#16a34a" }}>
            {bookings.filter((b) => b.paymentStatus === "confirmed").length}
          </div>
          <div className="admin-mini-stat-label">Dikonfirmasi</div>
        </div>
        <div className="admin-mini-stat">
          <div className="admin-mini-stat-value" style={{ color: "#d97706" }}>
            {bookings.filter((b) => b.paymentStatus === "pending").length}
          </div>
          <div className="admin-mini-stat-label">Menunggu</div>
        </div>
        <div className="admin-mini-stat">
          <div className="admin-mini-stat-value">
            Rp {totalRevenue.toLocaleString("id-ID")}
          </div>
          <div className="admin-mini-stat-label">Total Pendapatan</div>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="admin-empty">Belum ada transaksi.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID Booking</th>
                <th>Tamu</th>
                <th>Kamar</th>
                <th>Metode Bayar</th>
                <th>Total</th>
                <th>Tanggal</th>
                <th>Status Bayar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} id={`transaksi-row-${b.id}`}>
                  <td><strong>{b.id}</strong></td>
                  <td>{b.guestName}</td>
                  <td>{b.roomName}</td>
                  <td>{PAYMENT_METHOD_LABEL[b.paymentMethod] || b.paymentMethod}</td>
                  <td><strong>Rp {b.totalPrice.toLocaleString("id-ID")}</strong></td>
                  <td>{new Date(b.createdAt).toLocaleDateString("id-ID")}</td>
                  <td>
                    {b.paymentStatus === "confirmed" ? (
                      <span className="admin-badge admin-badge-success">Dikonfirmasi</span>
                    ) : (
                      <span className="admin-badge admin-badge-warning">Menunggu</span>
                    )}
                  </td>
                  <td>
                    {b.paymentStatus === "pending" ? (
                      <button
                        className="admin-action-btn"
                        onClick={() => handleConfirm(b.id)}
                        id={`btn-konfirmasi-${b.id}`}
                      >
                        Konfirmasi
                      </button>
                    ) : (
                      <span style={{ color: "#16a34a", fontSize: "0.8rem" }}>Sudah dikonfirmasi</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
