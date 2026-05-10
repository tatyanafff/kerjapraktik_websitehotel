import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Hotel Sriwidjaja" };

const mockBookings = [
  { id: "SRW-A1B2C3", guest: "Dewi Anggraini", room: "Deluxe Room", checkIn: "2026-04-25", checkOut: "2026-04-27", status: "confirmed" },
  { id: "SRW-D4E5F6", guest: "Budi Santoso", room: "Superior Room", checkIn: "2026-04-26", checkOut: "2026-04-28", status: "pending" },
  { id: "SRW-G7H8I9", guest: "Maria Tan", room: "Standard Room", checkIn: "2026-04-22", checkOut: "2026-04-24", status: "checked_in" },
  { id: "SRW-J0K1L2", guest: "Ahmad Rizki", room: "Deluxe Room", checkIn: "2026-04-20", checkOut: "2026-04-22", status: "checked_in" },
  { id: "SRW-M3N4O5", guest: "Siti Nurhaliza", room: "Standard Room", checkIn: "2026-04-18", checkOut: "2026-04-19", status: "cancelled" },
];

export default function AdminDashboard() {
  return (
    <div>
      <h1 style={{ marginBottom: "0.5rem" }}>Dashboard</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>Selamat datang di panel admin Hotel Sriwidjaja</p>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value">12</div>
          <div className="stat-label">Total Booking Bulan Ini</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">3</div>
          <div className="stat-label">Tamu Aktif</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--gold)" }}>78%</div>
          <div className="stat-label">Tingkat Hunian</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">Rp 18.5jt</div>
          <div className="stat-label">Pendapatan Bulan Ini</div>
        </div>
      </div>

      <h2 style={{ marginBottom: "1rem", fontSize: "1.3rem" }}>Booking Terbaru</h2>
      <table className="booking-table">
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>Tamu</th>
            <th>Kamar</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {mockBookings.map((b) => (
            <tr key={b.id}>
              <td style={{ fontWeight: 600 }}>{b.id}</td>
              <td>{b.guest}</td>
              <td>{b.room}</td>
              <td>{b.checkIn}</td>
              <td>{b.checkOut}</td>
              <td><span className={`status-badge status-${b.status}`}>{b.status.replace("_", " ")}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
