"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";

interface Booking {
  id: string;
  nama: string;
  email: string;
  no_hp: string;
  tipe_kamar: string;
  checkin: string;
  checkout: string;
  nights?: number;
  totalPrice?: number;
  payment_method: string;
  payment_status: string;
  payment_proof?: string | null;
  status: string;
  created_at?: string;
  permintaan_khusus?: string;
  alasan_tolak?: string;
}

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  qris_bca: "BCA",
  qris_umum: "E-Wallet",
  kasir: "Kasir",
  qris: "QRIS",
};

const BOOKING_STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  pending:     { label: "MENUNGGU",     bg: "#fef9c3", color: "#854d0e" },
  confirmed:   { label: "DITERIMA",     bg: "#f0fdf4", color: "#15803d" },
  rejected:    { label: "DITOLAK",      bg: "#fef2f2", color: "#b91c1c" },
  checked_in:  { label: "IN-HOUSE",     bg: "#eff6ff", color: "#1d4ed8" },
  checked_out: { label: "SELESAI",      bg: "#f8fafc", color: "#475569" },
};

const PAYMENT_STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  pending:              { label: "BELUM BAYAR",          bg: "#fef9c3", color: "#854d0e" },
  pay_at_cashier:       { label: "BAYAR DI KASIR",       bg: "#fffbeb", color: "#92400e" },
  waiting_confirmation: { label: "MENUNGGU KONFIRMASI",  bg: "#eff6ff", color: "#1d4ed8" },
  confirmed:            { label: "LUNAS",                bg: "#f0fdf4", color: "#15803d" },
  rejected:             { label: "DITOLAK",              bg: "#fef2f2", color: "#b91c1c" },
};

export default function BookingPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedProof, setSelectedProof] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    requireReason: boolean;
    onConfirm: (reason?: string) => void;
  }>({ open: false, title: "", message: "", requireReason: false, onConfirm: () => {} });
  const [rejectReason, setRejectReason] = useState("");

  const load = async () => {
    setFetching(true);
    setLoadError("");
    try {
      const res = await fetch("http://localhost:5000/api/bookings");
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      const filtered = Array.isArray(data) ? data.filter((b: Booking) => b.payment_method !== "kasir") : [];
      setBookings(filtered);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setLoadError(`Gagal mengambil data booking dari server. (${msg})`);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { load(); }, []);

  const askConfirm = (title: string, message: string, requireReason: boolean, onConfirm: (reason?: string) => void) => {
    setRejectReason("");
    setConfirmModal({ open: true, title, message, requireReason, onConfirm });
  };

  const handleUpdatePaymentStatus = async (id: string, payment_status: string, label: string) => {
    askConfirm(
      `Konfirmasi Pembayaran`,
      `Yakin ingin mengubah status pembayaran menjadi "${label}"?`,
      payment_status === "rejected",
      async (reason?: string) => {
        if (payment_status === "rejected" && !reason?.trim()) {
            alert("Alasan penolakan wajib diisi");
            return;
        }
        setConfirmModal(m => ({ ...m, open: false }));
        setUpdatingId(id + "_pay");
        try {
          const bodyData: any = { payment_status };
          if (payment_status === "rejected") bodyData.alasan_tolak = reason;
          const res = await fetch(`http://localhost:5000/api/bookings/${id}/payment-status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bodyData),
          });
          if (!res.ok) throw new Error("Update gagal");
          await load();
        } catch {
          alert("Gagal memperbarui status pembayaran. Coba lagi.");
        } finally {
          setUpdatingId(null);
        }
      }
    );
  };

  const handleUpdateBookingStatus = async (id: string, status: string, label: string) => {
    askConfirm(
      `Konfirmasi Status Booking`,
      `Yakin ingin mengubah status pesanan menjadi "${label}"?`,
      status === "rejected",
      async (reason?: string) => {
        if (status === "rejected" && !reason?.trim()) {
            alert("Alasan penolakan wajib diisi");
            return;
        }
        setConfirmModal(m => ({ ...m, open: false }));
        setUpdatingId(id + "_book");
        try {
          const bodyData: any = { status };
          if (status === "rejected") bodyData.alasan_tolak = reason;
          const res = await fetch(`http://localhost:5000/api/bookings/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bodyData),
          });
          if (!res.ok) throw new Error("Update gagal");
          await load();
        } catch {
          alert("Gagal memperbarui status booking. Coba lagi.");
        } finally {
          setUpdatingId(null);
        }
      }
    );
  };

  return (
    <AdminLayout>
      <div className="_tatyana p-12">

        <div className="mb-12 flex justify-between items-end border-b border-slate-200 pb-10">
          <div>
            <h1 className="_tatyana text-3xl font-light text-[#1A1A1A] tracking-[0.1em] uppercase">Data Booking Online</h1>
            <p className="text-[13px] text-slate-500 mt-2 font-serif italic">Manajemen reservasi Hotel Sriwidjaja</p>
          </div>
          <button
            onClick={load}
            disabled={fetching}
            className="text-[10px] bg-slate-800 text-white px-4 py-2 uppercase tracking-widest font-bold hover:bg-black transition-all disabled:opacity-50">
            {fetching ? "Memuat..." : "Refresh Data"}
          </button>
        </div>

        {loadError && (
          <div className="mb-8 p-6 bg-red-50 text-red-800 text-center uppercase tracking-widest text-xs border border-red-200">
            {loadError}
          </div>
        )}

        {fetching ? (
          <div className="text-center p-20 text-slate-400 uppercase tracking-widest text-xs">Memuat data...</div>
        ) : bookings.length === 0 ? (
          <div className="text-center p-20 text-slate-400 uppercase tracking-widest text-xs">
            Belum ada data booking.
          </div>
        ) : (

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {bookings.map((b) => {
              const bs = BOOKING_STATUS_CONFIG[b.status] || { label: b.status?.toUpperCase() || "—", bg: "#f1f5f9", color: "#475569" };
              const ps = PAYMENT_STATUS_CONFIG[b.payment_status] || { label: b.payment_status?.toUpperCase() || "—", bg: "#f1f5f9", color: "#475569" };
              const isUpdatingPay  = updatingId === b.id + "_pay";
              const isUpdatingBook = updatingId === b.id + "_book";
              const isAnyUpdating  = !!updatingId;

              return (
                <div key={b.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 4, overflow: "hidden" }}>

                  <div style={{ background: "#f8fafc", padding: "12px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontFamily: "monospace", fontSize: "0.7rem", color: "#94a3b8" }}>#{b.id ? b.id.slice(-8) : "—"}</span>
                      <span style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.08em", padding: "3px 9px", borderRadius: 3, background: bs.bg, color: bs.color }}>
                        {bs.label}
                      </span>
                      <span style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.08em", padding: "3px 9px", borderRadius: 3, background: ps.bg, color: ps.color }}>
                        {ps.label}
                      </span>
                    </div>
                    <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                      {b.created_at ? new Date(b.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                    </span>
                  </div>

                  <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 16, alignItems: "start" }}>

                    <div>
                      <p style={{ fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 4 }}>Tamu</p>
                      <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#1e293b", marginBottom: 2 }}>{b.nama || "—"}</p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b" }}>{b.email || "—"}</p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b" }}>{b.no_hp || "—"}</p>
                    </div>

                    <div>
                      <p style={{ fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 4 }}>Kamar &amp; Tanggal</p>
                      <p style={{ fontWeight: 600, fontSize: "0.85rem", color: "#1e293b", marginBottom: 4 }}>{b.tipe_kamar || "—"}</p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b" }}>Check-in: <strong>{b.checkin || "—"}</strong></p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: 4 }}>Check-out: <strong>{b.checkout || "—"}</strong></p>
                      {b.permintaan_khusus && (
                        <div style={{ background: "#fefce8", borderLeft: "2px solid #ca8a04", padding: "6px 8px", fontSize: "0.7rem", color: "#854d0e", marginTop: 4 }}>
                          <strong>Catatan Tamu:</strong><br />
                          {b.permintaan_khusus}
                        </div>
                      )}
                    </div>

                    <div>
                      <p style={{ fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 4 }}>Pembayaran</p>
                      <p style={{ fontSize: "0.8rem", color: "#475569", marginBottom: 4 }}>
                        Metode: <strong>{PAYMENT_METHOD_LABEL[b.payment_method] || b.payment_method || "—"}</strong>
                      </p>
                      <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "#15803d", marginBottom: 8 }}>
                        Rp {(b.totalPrice || 0).toLocaleString("id-ID")}
                        {b.nights ? <span style={{ fontSize: "0.7rem", fontWeight: 400, color: "#64748b" }}> · {b.nights} malam</span> : null}
                      </p>

                      {b.payment_proof ? (
                        <button
                          onClick={() => setSelectedProof(b.payment_proof!)}
                          style={{ fontSize: "0.7rem", fontWeight: 700, padding: "4px 10px", background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", letterSpacing: "0.05em" }}>
                          LIHAT BUKTI
                        </button>
                      ) : (
                        <span style={{ fontSize: "0.7rem", color: "#cbd5e1", fontStyle: "italic" }}>Belum ada bukti</span>
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 160 }}>
                      <p style={{ fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 2 }}>Aksi Admin</p>

                      {b.payment_status === "waiting_confirmation" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <p style={{ fontSize: "0.65rem", color: "#1d4ed8", fontWeight: 600 }}>Konfirmasi Pembayaran:</p>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              disabled={isAnyUpdating}
                              onClick={() => handleUpdatePaymentStatus(b.id, "confirmed", "Lunas")}
                              style={{
                                flex: 1,
                                padding: "8px 0",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                background: isUpdatingPay ? "#86efac" : "#15803d",
                                color: "#fff",
                                border: "none",
                                borderRadius: 3,
                                cursor: isAnyUpdating ? "not-allowed" : "pointer",
                                opacity: isAnyUpdating ? 0.7 : 1,
                              }}>
                              {isUpdatingPay ? "..." : "KONFIRMASI"}
                            </button>
                            <button
                              disabled={isAnyUpdating}
                              onClick={() => handleUpdatePaymentStatus(b.id, "rejected", "Ditolak")}
                              style={{
                                flex: 1,
                                padding: "8px 0",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                background: isUpdatingPay ? "#fca5a5" : "#b91c1c",
                                color: "#fff",
                                border: "none",
                                borderRadius: 3,
                                cursor: isAnyUpdating ? "not-allowed" : "pointer",
                                opacity: isAnyUpdating ? 0.7 : 1,
                              }}>
                              {isUpdatingPay ? "..." : "TOLAK"}
                            </button>
                          </div>
                        </div>
                      )}

                      {(b.status === "confirmed" || b.status === "pending") && (
                        <button
                          disabled={isAnyUpdating}
                          onClick={() => handleUpdateBookingStatus(b.id, "checked_in", "Check-In")}
                          style={{
                            padding: "8px 12px",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            letterSpacing: "0.06em",
                            background: "#1d4ed8",
                            color: "#fff",
                            border: "none",
                            borderRadius: 3,
                            cursor: isAnyUpdating ? "not-allowed" : "pointer",
                            opacity: isAnyUpdating ? 0.7 : 1,
                          }}>
                          {isUpdatingBook ? "..." : "CHECK IN"}
                        </button>
                      )}

                      {b.status === "checked_in" && (
                        <button
                          disabled={isAnyUpdating}
                          onClick={() => handleUpdateBookingStatus(b.id, "checked_out", "Check-Out")}
                          style={{
                            padding: "8px 12px",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            letterSpacing: "0.06em",
                            background: "#475569",
                            color: "#fff",
                            border: "none",
                            borderRadius: 3,
                            cursor: isAnyUpdating ? "not-allowed" : "pointer",
                            opacity: isAnyUpdating ? 0.7 : 1,
                          }}>
                          {isUpdatingBook ? "..." : "CHECK OUT"}
                        </button>
                      )}

                      {b.status === "checked_out" && (
                        <button
                          disabled={isAnyUpdating}
                          onClick={() => handleUpdateBookingStatus(b.id, "checked_in", "Batal Check-Out")}
                          style={{
                            padding: "8px 12px",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            letterSpacing: "0.06em",
                            background: "#e2e8f0",
                            color: "#64748b",
                            border: "none",
                            borderRadius: 3,
                            cursor: isAnyUpdating ? "not-allowed" : "pointer",
                            opacity: isAnyUpdating ? 0.7 : 1,
                          }}>
                          {isUpdatingBook ? "..." : "BATAL CHECK-OUT"}
                        </button>
                      )}

                      {b.status === "rejected" && (
                        <span style={{ fontSize: "0.7rem", color: "#cbd5e1", fontStyle: "italic" }}>Ditolak</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {confirmModal.open && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
          onClick={() => setConfirmModal(m => ({ ...m, open: false }))}>
          <div
            style={{ background: "#fff", borderRadius: 6, padding: "2rem", maxWidth: 400, width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}
            onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", marginBottom: "0.75rem", letterSpacing: "0.02em" }}>
              {confirmModal.title}
            </h3>
            <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: confirmModal.requireReason ? "1rem" : "1.5rem", lineHeight: 1.6 }}>
              {confirmModal.message}
            </p>
            {confirmModal.requireReason && (
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#1e293b", marginBottom: "0.5rem", display: "block" }}>Alasan Penolakan (Wajib)</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Masukkan alasan penolakan..."
                  style={{ width: "100%", padding: "0.5rem", fontSize: "0.85rem", border: "1px solid #cbd5e1", borderRadius: 4, resize: "vertical", minHeight: 60 }}
                />
              </div>
            )}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                onClick={() => setConfirmModal(m => ({ ...m, open: false }))}
                style={{ padding: "8px 20px", fontSize: "0.8rem", fontWeight: 600, background: "#f1f5f9", color: "#475569", border: "none", borderRadius: 4, cursor: "pointer" }}>
                Batal
              </button>
              <button
                onClick={() => confirmModal.onConfirm(rejectReason)}
                style={{ padding: "8px 20px", fontSize: "0.8rem", fontWeight: 700, background: "#1e293b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedProof && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}
          onClick={() => setSelectedProof(null)}>
          <div style={{ maxWidth: 600, width: "100%", background: "#fff", padding: 8 }} onClick={e => e.stopPropagation()}>
            <img src={selectedProof} alt="Bukti Pembayaran" style={{ width: "100%", height: "auto", display: "block" }} />
            <div style={{ padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, color: "#334155" }}>Bukti Pembayaran</p>
              <button
                onClick={() => setSelectedProof(null)}
                style={{ fontSize: "0.7rem", background: "#334155", color: "#fff", padding: "4px 12px", border: "none", cursor: "pointer", fontWeight: 700, letterSpacing: "0.05em" }}>
                TUTUP
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
