"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";

interface ApiBooking {
  id: string;
  nama: string;
  email: string;
  no_hp: string;
  tipe_kamar: string;
  checkin: string;
  checkout: string;
  nights?: number;
  totalPrice?: number;
  jumlah_tamu?: number;
  payment_method: string;
  payment_status: string;
  payment_proof?: string | null;
  status: string;
  created_at?: string;
}

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  kasir: "Kasir",
  qris_bca: "BCA",
  qris_umum: "E-Wallet",
};

export default function KonfirmasiPage() {
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    requireReason: boolean;
    onConfirm: (reason?: string) => void;
  }>({ open: false, title: "", message: "", requireReason: false, onConfirm: () => {} });
  const [rejectReason, setRejectReason] = useState("");

  const askConfirm = (title: string, message: string, requireReason: boolean, onConfirm: (reason?: string) => void) => {
    setRejectReason("");
    setConfirmModal({ open: true, title, message, requireReason, onConfirm });
  };

  const load = async () => {
    setFetching(true);
    setLoadError("");
    try {
      const res = await fetch("http://localhost:5000/api/bookings", { cache: "no-store" });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setBookings(Array.isArray(data) ? data : []);
    } catch (e: unknown) {
      setLoadError(`Gagal mengambil data dari server. ${e instanceof Error ? e.message : ""}`);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { load(); }, []);

  const needsValidation = bookings.filter(
    (b) => b.payment_method === "kasir" &&
           b.payment_status !== "confirmed" &&
           b.status !== "rejected"
  );

  const alreadyConfirmed = bookings.filter(
    (b) => b.payment_method === "kasir" && b.payment_status === "confirmed"
  );

  const handleConfirmPayment = async (id: string, label: string) => {
    askConfirm(
      "Konfirmasi Lunas",
      `Konfirmasi pembayaran "${label}" sebagai LUNAS?`,
      false,
      async () => {
        setConfirmModal(m => ({ ...m, open: false }));
        setUpdatingId(id);
        try {
          const res = await fetch(`http://localhost:5000/api/bookings/${id}/payment-status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ payment_status: "confirmed" }),
          });
          if (!res.ok) throw new Error("Gagal update");
          await load();
        } catch {
          alert("Gagal mengkonfirmasi pembayaran. Coba lagi.");
        } finally {
          setUpdatingId(null);
        }
      }
    );
  };

  const handleRejectPayment = async (id: string) => {
    askConfirm(
      "Tolak Pembayaran",
      "Yakin ingin menolak pembayaran ini?",
      true,
      async (reason?: string) => {
        if (!reason?.trim()) {
            alert("Alasan penolakan wajib diisi");
            return;
        }
        setConfirmModal(m => ({ ...m, open: false }));
        setUpdatingId(id);
        try {
          const res = await fetch(`http://localhost:5000/api/bookings/${id}/payment-status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ payment_status: "rejected", alasan_tolak: reason }),
          });
          if (!res.ok) throw new Error("Gagal update");
          await load();
        } catch {
          alert("Gagal menolak pembayaran. Coba lagi.");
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

  const totalLunas = alreadyConfirmed.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <AdminLayout>
      <div id="konfirmasi-page_tatyana" className="p-12">
        <div style={{ marginBottom: "3rem", borderBottom: "1px solid #e2e8f0", paddingBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: 300, color: "#1a1a1a", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Konfirmasi Bayar (Kasir)
            </h1>
            <p style={{ fontSize: "0.9rem", color: "#64748b", marginTop: "0.5rem", fontStyle: "italic" }}>
              Validasi pembayaran kasir dari tamu
            </p>
          </div>
          <button id="btn-refresh_tatyana" onClick={load} disabled={fetching} style={{ fontSize: "0.75rem", background: "#1b3a2a", color: "#fff", padding: "0.5rem 1.25rem", border: "none", cursor: "pointer", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", opacity: fetching ? 0.6 : 1 }}>
            {fetching ? "Memuat..." : "Refresh"}
          </button>
        </div>

        {loadError && (
          <div style={{ marginBottom: "2rem", padding: "1rem 1.5rem", border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", fontSize: "0.85rem" }}>
            {loadError}
          </div>
        )}

        {fetching ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#94a3b8", fontSize: "1rem" }}>Memuat data...</div>
        ) : (
          <>
            <div id="banner-total-lunas_tatyana" style={{ background: "#1b3a2a", padding: "1.75rem 2.5rem", marginBottom: "3rem", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px solid #8B7355" }}>
              <div>
                <div style={{ color: "#8B7355", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.25em", fontWeight: 700, marginBottom: "0.5rem" }}>
                  Total Uang Masuk Kasir (Lunas)
                </div>
                <div style={{ color: "#fff", fontSize: "2.25rem", fontWeight: 300 }}>
                  Rp {totalLunas.toLocaleString("id-ID")}
                </div>
              </div>
              <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.3em" }}>
                {alreadyConfirmed.length} konfirmasi lunas
              </div>
            </div>

            <div id="section-kasir-validasi_tatyana" style={{ marginBottom: "3rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1rem", textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700, color: "#1e293b" }}>
                  Kasir — Perlu Validasi
                </h2>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#92400e", background: "#fef9c3", padding: "2px 10px", borderRadius: 3 }}>
                  {needsValidation.length} DATA
                </span>
              </div>

              {needsValidation.length === 0 ? (
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "3rem", textAlign: "center", color: "#94a3b8", fontSize: "0.9rem", fontStyle: "italic" }}>
                  Semua pembayaran kasir sudah beres.
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem" }}>
                  {needsValidation.map((b) => (
                    <div key={b.id} style={{ background: "#fff", border: "1px solid #d97706", borderRadius: 4, padding: "1.75rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.15em", color: "#d97706", fontWeight: 700, marginBottom: "4px" }}>
                            Bayar di Kasir
                          </div>
                          <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>{b.nama}</div>
                          <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{b.email}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: "0.65rem", color: "#94a3b8", marginBottom: "2px" }}>Total Tagihan</div>
                          <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#15803d" }}>
                            Rp {(b.totalPrice || 0).toLocaleString("id-ID")}
                          </div>
                        </div>
                      </div>

                      <div style={{ fontSize: "0.82rem", color: "#64748b", background: "#f8fafc", padding: "0.75rem 1rem", borderRadius: 3 }}>
                        <div>{b.tipe_kamar} &middot; {b.nights ?? "?"} malam</div>
                        <div>Check-in: <strong>{b.checkin}</strong> &rarr; {b.checkout}</div>
                      </div>

                      <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                        <button
                          id={`btn-konfirmasi-lunas_tatyana-${b.id}`}
                          disabled={updatingId === b.id}
                          onClick={() => handleConfirmPayment(b.id, b.nama)}
                          style={{ flex: 1, padding: "0.75rem", fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", background: updatingId === b.id ? "#86efac" : "#15803d", color: "#fff", border: "none", cursor: "pointer", borderRadius: 3 }}>
                          {updatingId === b.id ? "..." : "Konfirmasi Lunas"}
                        </button>
                        <button
                          id={`btn-tolak-kasir_tatyana-${b.id}`}
                          disabled={updatingId === b.id}
                          onClick={() => handleRejectPayment(b.id)}
                          style={{ flex: 1, padding: "0.75rem", fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", cursor: "pointer", borderRadius: 3 }}>
                          Tolak
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div id="section-sudah-dikonfirmasi_tatyana">
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1rem", textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700, color: "#1e293b" }}>
                  Selesai Dikonfirmasi
                </h2>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#15803d", background: "#f0fdf4", padding: "2px 10px", borderRadius: 3 }}>
                  {alreadyConfirmed.length} DATA
                </span>
              </div>

              {alreadyConfirmed.length === 0 ? (
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "3rem", textAlign: "center", color: "#94a3b8", fontStyle: "italic", fontSize: "0.9rem" }}>
                  Belum ada data riwayat konfirmasi.
                </div>
              ) : (
                <div style={{ background: "#fff", border: "1px solid #e2e8f0", overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                        {["Nama Tamu", "Kamar", "Metode", "Check-in", "Total", "Status & Aksi"].map((h) => (
                          <th key={h} style={{ padding: "1rem 1.5rem", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#94a3b8", textAlign: "left" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {alreadyConfirmed.map((b) => (
                        <tr key={b.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "1rem 1.5rem", fontSize: "0.9rem", fontWeight: 600, color: "#1e293b" }}>{b.nama}</td>
                          <td style={{ padding: "1rem 1.5rem", fontSize: "0.85rem", color: "#475569" }}>{b.tipe_kamar}</td>
                          <td style={{ padding: "1rem 1.5rem", fontSize: "0.85rem", fontWeight: 600, color: "#475569" }}>
                            {PAYMENT_METHOD_LABEL[b.payment_method] || b.payment_method}
                          </td>
                          <td style={{ padding: "1rem 1.5rem", fontSize: "0.85rem", color: "#475569" }}>{b.checkin}</td>
                          <td style={{ padding: "1rem 1.5rem", fontSize: "0.9rem", fontWeight: 700, color: "#15803d" }}>
                            Rp {(b.totalPrice || 0).toLocaleString("id-ID")}
                          </td>
                          <td style={{ padding: "1rem 1.5rem" }}>
                            {b.status === "checked_out" ? (
                              <div style={{ display: "flex", gap: "0.5rem" }}>
                                <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#64748b", background: "#f1f5f9", padding: "3px 9px", borderRadius: 3, display: "inline-flex", alignItems: "center" }}>
                                  SELESAI
                                </span>
                                <button
                                  disabled={updatingId === b.id + "_book"}
                                  onClick={() => handleUpdateBookingStatus(b.id, "checked_in", "Belum Check-Out")}
                                  style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#64748b", background: "#e2e8f0", padding: "3px 9px", border: "none", borderRadius: 3, cursor: "pointer" }}>
                                  {updatingId === b.id + "_book" ? "..." : "BATAL CHECK-OUT"}
                                </button>
                              </div>
                            ) : (
                              <div style={{ display: "flex", gap: "0.5rem" }}>
                                <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#15803d", background: "#f0fdf4", padding: "3px 9px", borderRadius: 3, display: "inline-flex", alignItems: "center" }}>
                                  LUNAS
                                </span>
                                {b.status === "confirmed" && (
                                  <button
                                    disabled={updatingId === b.id + "_book"}
                                    onClick={() => handleUpdateBookingStatus(b.id, "checked_in", "Check-In")}
                                    style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", background: "#1d4ed8", padding: "3px 9px", border: "none", borderRadius: 3, cursor: "pointer" }}>
                                    {updatingId === b.id + "_book" ? "..." : "CHECK IN"}
                                  </button>
                                )}
                                {b.status === "checked_in" && (
                                  <button
                                    disabled={updatingId === b.id + "_book"}
                                    onClick={() => handleUpdateBookingStatus(b.id, "checked_out", "Check-Out")}
                                    style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", background: "#475569", padding: "3px 9px", border: "none", borderRadius: 3, cursor: "pointer" }}>
                                    {updatingId === b.id + "_book" ? "..." : "CHECK OUT"}
                                  </button>
                                )}
                                {(!b.status || b.status === "pending") && (
                                  <button
                                    disabled={updatingId === b.id + "_book"}
                                    onClick={() => handleUpdateBookingStatus(b.id, "confirmed", "Diterima")}
                                    style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", background: "#f59e0b", padding: "3px 9px", border: "none", borderRadius: 3, cursor: "pointer" }}>
                                    {updatingId === b.id + "_book" ? "..." : "PROSES"}
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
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
        <div id="modal-bukti-bayar_tatyana" onClick={() => setSelectedProof(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", maxWidth: 560, width: "100%", padding: 8 }}>
            <img src={selectedProof} alt="Bukti Pembayaran" style={{ width: "100%", height: "auto", display: "block" }} />
            <div style={{ padding: "0.75rem 1rem", display: "flex", justifyContent: "flex-end" }}>
              <button id="btn-tutup-bukti_tatyana" onClick={() => setSelectedProof(null)} style={{ fontSize: "0.75rem", background: "#1e293b", color: "#fff", padding: "6px 16px", border: "none", cursor: "pointer", fontWeight: 700 }}>
                TUTUP
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
