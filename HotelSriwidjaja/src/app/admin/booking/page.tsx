"use client";

import { useEffect, useState } from "react";

type Booking = {
  _id: string;
  nama?: string;
  email?: string;
  no_hp?: string;
  tipe_kamar?: string;
  checkin?: string;
  checkout?: string;
  jumlah_tamu?: number;
  status?: string;
  created_at?: string;
};

const BOOKING_STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu",
  confirmed: "Dikonfirmasi",
  checked_in: "Check-In",
  checked_out: "Check-Out",
  cancelled: "Dibatalkan",
  rejected: "Ditolak",
};

export default function AdminBookingPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");

  const getBookings = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/bookings");
      const data = await response.json();

      console.log("Data booking dari backend:", data);

      setBookings(data);
    } catch (error) {
      console.log("Gagal mengambil data booking:", error);
    }
  };

  useEffect(() => {
    getBookings();
  }, []);

  const updateStatus = async (id: string, statusBaru: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: statusBaru }),
      });

      const result = await response.json();
      console.log("Update status:", result);

      if (response.ok) {
        alert("Status booking berhasil diubah");
        getBookings();
      } else {
        alert("Gagal mengubah status booking");
      }
    } catch (error) {
      console.log("Gagal update status:", error);
      alert("Tidak bisa terhubung ke backend");
    }
  };

  const filtered = bookings.filter((b) => {
    const keyword = search.toLowerCase();

    return (
      (b.nama || "").toLowerCase().includes(keyword) ||
      (b._id || "").toLowerCase().includes(keyword) ||
      (b.tipe_kamar || "").toLowerCase().includes(keyword) ||
      (b.no_hp || "").toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Data Booking</h1>
        <p>Semua data pemesanan kamar dari pengguna</p>
      </div>

      <div className="admin-search-bar">
        <input
          type="text"
          placeholder="Cari ID booking, nama tamu, no HP, atau kamar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="admin-booking-search"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">
          {search ? "Tidak ada hasil pencarian." : "Belum ada data booking."}
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID Booking</th>
                <th>Nama Tamu</th>
                <th>Email</th>
                <th>No. HP</th>
                <th>Kamar</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Jumlah Tamu</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((b) => (
                <tr key={b._id} id={`booking-row-${b._id}`}>
                  <td>
                    <strong>{b._id}</strong>
                  </td>

                  <td>{b.nama || "-"}</td>
                  <td>{b.email || "-"}</td>
                  <td>{b.no_hp || "-"}</td>
                  <td>{b.tipe_kamar || "-"}</td>
                  <td>{b.checkin || "-"}</td>
                  <td>{b.checkout || "-"}</td>
                  <td style={{ textAlign: "center" }}>
                    {b.jumlah_tamu || "-"}
                  </td>

                  <td>
                    <span className={`admin-badge admin-badge-${b.status || "pending"}`}>
                      {BOOKING_STATUS_LABEL[b.status || "pending"] || b.status}
                    </span>
                  </td>

                  <td>
                    <button
                      onClick={() => updateStatus(b._id, "confirmed")}
                      style={{ marginRight: "8px" }}
                    >
                      Konfirmasi
                    </button>

                    <button onClick={() => updateStatus(b._id, "rejected")}>
                      Tolak
                    </button>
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