"use client";
import { useEffect, useState } from "react";
import { getAllBookings, getAllMessages } from "@/lib/db";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingPayments: 0,
    confirmedPayments: 0,
    unreadMessages: 0,
    totalRevenue: 0,
  });
  const [recentBookings, setRecentBookings] = useState<ReturnType<typeof getAllBookings>>([]);

  useEffect(() => {
    const bookings = getAllBookings();
    const messages = getAllMessages();
    const pending = bookings.filter((b) => b.paymentStatus === "pending");
    const confirmed = bookings.filter((b) => b.paymentStatus === "confirmed");
    const revenue = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);
    const unread = messages.filter((m) => !m.read).length;

    setStats({
      totalBookings: bookings.length,
      pendingPayments: pending.length,
      confirmedPayments: confirmed.length,
      unreadMessages: unread,
      totalRevenue: revenue,
    });
    setRecentBookings(
      bookings
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
    );
  }, []);

  const STATUS_LABEL: Record<string, string> = {
    pending: "Menunggu",
    confirmed: "Dikonfirmasi",
    checked_in: "Check-In",
    checked_out: "Check-Out",
    cancelled: "Dibatalkan",
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Dashboard</h1>
        <p>Selamat datang di panel admin Hotel Sriwidjaja</p>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value">{stats.totalBookings}</div>
          <div className="stat-label">Total Booking</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "#d97706" }}>{stats.pendingPayments}</div>
          <div className="stat-label">Pembayaran Menunggu</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "#16a34a" }}>{stats.confirmedPayments}</div>
          <div className="stat-label">Pembayaran Dikonfirmasi</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "#2563eb" }}>{stats.unreadMessages}</div>
          <div className="stat-label">Pesan Belum Dibaca</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">Rp {stats.totalRevenue.toLocaleString("id-ID")}</div>
          <div className="stat-label">Total Pendapatan Terkonfirmasi</div>
        </div>
      </div>

      <div className="admin-section">
        <h2 className="admin-section-title">Booking Terbaru</h2>
        {recentBookings.length === 0 ? (
          <div className="admin-empty">Belum ada data booking.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID Booking</th>
                  <th>Tamu</th>
                  <th>Kamar</th>
                  <th>Check-in</th>
                  <th>Pembayaran</th>
                  <th>Status Booking</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.id}</strong></td>
                    <td>{b.guestName}</td>
                    <td>{b.roomName}</td>
                    <td>{b.checkIn}</td>
                    <td>
                      {b.paymentStatus === "confirmed" ? (
                        <span className="admin-badge admin-badge-success">Dikonfirmasi</span>
                      ) : (
                        <span className="admin-badge admin-badge-warning">Menunggu</span>
                      )}
                    </td>
                    <td>
                      <span className={`admin-badge admin-badge-${b.bookingStatus}`}>
                        {STATUS_LABEL[b.bookingStatus] || b.bookingStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
