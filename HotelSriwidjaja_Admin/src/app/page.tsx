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
  jumlah_tamu: number;
  payment_method: string;
  payment_status: string;
  status: string;
  totalPrice?: number;
  created_at?: string;
}

interface Message {
  id: string;
  name: string;
  email: string;
  body: string;
  read: boolean;
  createdAt: string;
}

interface StatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  color?: string;
  big?: boolean;
}

function StatCard({ label, value, sub, color = "#1b3a2a", big = false }: StatCardProps) {
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #e2e8f0",
      padding: "2rem 1.75rem",
      display: "flex",
      flexDirection: "column",
      gap: "0.6rem",
    }}>
      <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.18em", color: "#94a3b8", fontWeight: 700 }}>
        {label}
      </div>
      <div style={{ fontSize: big ? "2.5rem" : "2rem", fontWeight: 300, letterSpacing: "-0.02em", color }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: "0.7rem", color: "#94a3b8", letterSpacing: "0.05em" }}>{sub}</div>
      )}
    </div>
  );
}

const BOOKING_STATUS_LABEL: Record<string, { label: string; color: string }> = {
  pending:     { label: "Menunggu", color: "#854d0e" },
  confirmed:   { label: "Diterima", color: "#15803d" },
  rejected:    { label: "Ditolak",  color: "#b91c1c" },
  checked_in:  { label: "In-House", color: "#1d4ed8" },
  checked_out: { label: "Selesai",  color: "#475569" },
};

export default function DashboardPage() {
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadError, setLoadError] = useState("");
  const [fetching, setFetching] = useState(true);

  const [showResetModal, setShowResetModal] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState("");
  const [resetError, setResetError] = useState("");

  const CONFIRM_KEYWORD = "HAPUS SEMUA";

  async function loadData() {
    setFetching(true);
    setLoadError("");
    try {
      const res = await fetch("http://localhost:5000/api/bookings", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal ambil booking");
      const bk: ApiBooking[] = await res.json();
      setBookings(Array.isArray(bk) ? bk : []);

      try {
        const msRes = await fetch("/api/db", { cache: "no-store" });
        if (msRes.ok) {
          const db = await msRes.json();
          setMessages(Array.isArray(db.hsw_messages) ? db.hsw_messages : []);
        }
      } catch {

      }
    } catch {
      setLoadError("Gagal mengambil data dari server backend. Pastikan server berjalan di localhost:5000.");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleReset() {
    if (confirmText.trim().toUpperCase() !== CONFIRM_KEYWORD) return;
    setResetting(true);
    setResetError("");
    try {
      const res = await fetch("http://localhost:5000/api/bookings/reset", { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal mereset data");
      const json = await res.json();
      setResetSuccess(json.message || "Data berhasil direset.");
      setBookings([]);
      setResetStep(1);
      setConfirmText("");

      setTimeout(() => {
        setShowResetModal(false);
        setResetSuccess("");
      }, 2200);
    } catch (e: unknown) {
      setResetError(e instanceof Error ? e.message : "Terjadi kesalahan saat reset.");
    } finally {
      setResetting(false);
    }
  }

  function openResetModal() {
    setShowResetModal(true);
    setResetStep(1);
    setConfirmText("");
    setResetSuccess("");
    setResetError("");
  }

  function closeResetModal() {
    setShowResetModal(false);
    setResetStep(1);
    setConfirmText("");
    setResetSuccess("");
    setResetError("");
  }

  const totalBooking     = bookings.length;
  const pesanMasuk       = messages.length;
  const menungguKonfirmasi = bookings.filter((b) => b.status === "pending").length;
  const sudahDiterima    = bookings.filter((b) => b.status === "confirmed" || b.status === "checked_in" || b.status === "checked_out").length;

  const kasirBookings = bookings.filter(
    (b) => b.payment_method === "kasir" && b.payment_status === "confirmed"
  );
  const totalKasir = kasirBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime())
    .slice(0, 5);

  return (
    <AdminLayout>
      <div className="p-12">

        <div style={{ marginBottom: "3rem", borderBottom: "1px solid #e2e8f0", paddingBottom: "2rem", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: 300, color: "#1a1a1a", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Ringkasan Data
            </h1>
            <p style={{ fontSize: "0.9rem", color: "#64748b", marginTop: "0.5rem", fontStyle: "italic" }}>
              Pantauan harian operasional Hotel Sriwidjaja
            </p>
          </div>

          <button
            id="btn-reset-data"
            onClick={openResetModal}
            style={{
              padding: "0.65rem 1.5rem",
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              fontWeight: 700,
              background: "transparent",
              color: "#b91c1c",
              border: "1px solid #fca5a5",
              cursor: "pointer",
              transition: "all 0.2s",
              alignSelf: "flex-end",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = "#fef2f2";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#b91c1c";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#fca5a5";
            }}
          >
            Reset Semua Data
          </button>
        </div>

        {loadError && (
          <div style={{ marginBottom: "2rem", padding: "1rem 1.5rem", border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", fontSize: "0.85rem", textAlign: "center" }}>
            {loadError}
          </div>
        )}

        {fetching ? (
          <div style={{ fontSize: "1rem", color: "#94a3b8", textAlign: "center", padding: "4rem" }}>Mengambil data...</div>
        ) : (
          <>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1.25rem", marginBottom: "2.5rem" }}>
              <StatCard label="Total Booking" value={totalBooking} />
              <StatCard label="Pesan Masuk" value={pesanMasuk} />
              <StatCard label="Menunggu Konfirmasi" value={menungguKonfirmasi} color="#92400e" />
              <StatCard label="Sudah Diterima" value={sudahDiterima} color="#15803d" />
            </div>

            <div style={{
              background: "#1b3a2a",
              padding: "2.5rem 3rem",
              marginBottom: "3rem",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.5rem",
              borderBottom: "4px solid #8B7355",
              flexWrap: "wrap",
            }}>
              <div>
                <div style={{ color: "#8B7355", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.25em", fontWeight: 700, marginBottom: "0.75rem" }}>
                  Total Uang Masuk Kasir
                </div>
                <div style={{ color: "#fff", fontSize: "3rem", fontWeight: 300, letterSpacing: "-0.02em", lineHeight: 1 }}>
                  Rp {totalKasir.toLocaleString("id-ID")}
                </div>
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", marginTop: "0.75rem", letterSpacing: "0.05em" }}>
                  {kasirBookings.length} booking dengan pembayaran Kasir
                </div>
              </div>
              <div style={{ color: "rgba(255,255,255,0.15)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.5em" }}>
                Laporan Keuangan
              </div>
            </div>

            <div style={{ background: "#fff", border: "1px solid #e2e8f0" }}>
              <div style={{ padding: "1.5rem 2rem", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h2 style={{ fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700, color: "#1e293b" }}>
                  Reservasi Terbaru
                </h2>
                <a href="/booking" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#8B7355", textDecoration: "none" }}>
                  Lihat Semua →
                </a>
              </div>

              {recentBookings.length === 0 ? (
                <div style={{ padding: "3rem", textAlign: "center", color: "#94a3b8", fontSize: "0.95rem", fontStyle: "italic" }}>
                  Belum ada pesanan terbaru.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                        {["ID", "Nama Tamu", "Tipe Kamar", "Check-in", "Metode", "Status"].map((h) => (
                          <th key={h} style={{ padding: "1rem 1.5rem", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "#94a3b8", textAlign: "left" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map((b) => {
                        const bs = BOOKING_STATUS_LABEL[b.status] || { label: b.status || "—", color: "#64748b" };
                        return (
                          <tr key={b.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                            <td style={{ padding: "1rem 1.5rem", fontSize: "0.75rem", color: "#94a3b8", fontFamily: "monospace" }}>
                              #{b.id ? b.id.slice(-8) : "—"}
                            </td>
                            <td style={{ padding: "1rem 1.5rem", fontSize: "0.95rem", color: "#1e293b", fontWeight: 600 }}>
                              {b.nama || "—"}
                            </td>
                            <td style={{ padding: "1rem 1.5rem", fontSize: "0.9rem", color: "#475569" }}>
                              {b.tipe_kamar || "—"}
                            </td>
                            <td style={{ padding: "1rem 1.5rem", fontSize: "0.9rem", color: "#475569" }}>
                              {b.checkin || "—"}
                            </td>
                            <td style={{ padding: "1rem 1.5rem", fontSize: "0.9rem", color: "#475569", fontWeight: 600 }}>
                              {b.payment_method === "kasir" ? "Kasir" : b.payment_method === "qris_bca" ? "BCA" : b.payment_method === "qris_umum" ? "E-Wallet" : b.payment_method || "—"}
                            </td>
                            <td style={{ padding: "1rem 1.5rem" }}>
                              <span style={{
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.08em",
                                color: bs.color,
                                padding: "3px 8px",
                                background: bs.color + "18",
                                borderRadius: 3,
                              }}>
                                {bs.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showResetModal && (
        <div
          id="modal-reset-overlay"
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) closeResetModal(); }}
        >
          <div
            id="modal-reset-box"
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "480px",
              padding: "2.5rem",
              boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
              border: "1px solid #e2e8f0",
              position: "relative",
            }}
          >

            <button
              onClick={closeResetModal}
              style={{
                position: "absolute", top: "1.25rem", right: "1.25rem",
                background: "none", border: "none", cursor: "pointer",
                fontSize: "1.2rem", color: "#94a3b8", lineHeight: 1,
              }}
            >
              ✕
            </button>

            {resetSuccess ? (
              <div style={{ textAlign: "center", padding: "1rem 0" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>✓</div>
                <div style={{ fontSize: "1rem", color: "#15803d", fontWeight: 600, marginBottom: "0.5rem" }}>
                  Reset Berhasil
                </div>
                <div style={{ fontSize: "0.85rem", color: "#64748b" }}>{resetSuccess}</div>
              </div>
            ) : resetStep === 1 ? (

              <>
                <div style={{
                  width: "48px", height: "48px", borderRadius: "50%",
                  background: "#fef2f2", border: "2px solid #fecaca",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: "1.5rem",
                }}>
                  <span style={{ fontSize: "1.4rem", color: "#b91c1c" }}>!</span>
                </div>

                <h2 style={{ fontSize: "1.3rem", fontWeight: 600, color: "#1a1a1a", marginBottom: "1rem" }}>
                  Reset Semua Data Reservasi?
                </h2>
                <p style={{ fontSize: "0.9rem", color: "#475569", lineHeight: 1.7, marginBottom: "1.75rem" }}>
                  Tindakan ini akan <strong>menghapus seluruh histori reservasi dan mereset total uang masuk menjadi Rp 0</strong>. Data yang dihapus tidak dapat dikembalikan.
                </p>

                <div style={{
                  padding: "1rem 1.25rem",
                  background: "#fff7ed",
                  border: "1px solid #fed7aa",
                  fontSize: "0.82rem",
                  color: "#92400e",
                  marginBottom: "2rem",
                  lineHeight: 1.6,
                }}>
                  Saat ini terdapat <strong>{bookings.length} booking</strong> dan total uang masuk kasir sebesar <strong>Rp {totalKasir.toLocaleString("id-ID")}</strong>. Semua data ini akan dihapus permanen.
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button
                    onClick={closeResetModal}
                    style={{
                      flex: 1, padding: "0.75rem", fontSize: "0.8rem", textTransform: "uppercase",
                      letterSpacing: "0.15em", background: "#f8fafc", border: "1px solid #e2e8f0",
                      color: "#64748b", cursor: "pointer",
                    }}
                  >
                    Batal
                  </button>
                  <button
                    id="btn-reset-step2"
                    onClick={() => setResetStep(2)}
                    style={{
                      flex: 1, padding: "0.75rem", fontSize: "0.8rem", textTransform: "uppercase",
                      letterSpacing: "0.15em", background: "#b91c1c", border: "none",
                      color: "#fff", cursor: "pointer", fontWeight: 700,
                    }}
                  >
                    Lanjutkan →
                  </button>
                </div>
              </>
            ) : (

              <>
                <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.25em", color: "#94a3b8", marginBottom: "0.5rem" }}>
                  Konfirmasi Final
                </div>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 600, color: "#1a1a1a", marginBottom: "1rem" }}>
                  Ketik untuk Konfirmasi
                </h2>
                <p style={{ fontSize: "0.88rem", color: "#475569", marginBottom: "1.25rem", lineHeight: 1.6 }}>
                  Ketik <strong style={{ color: "#b91c1c", fontFamily: "monospace" }}>{CONFIRM_KEYWORD}</strong> di bawah ini untuk mengkonfirmasi penghapusan:
                </p>

                <input
                  id="input-confirm-reset"
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder={CONFIRM_KEYWORD}
                  style={{
                    width: "100%",
                    padding: "0.85rem 1rem",
                    fontSize: "0.95rem",
                    fontFamily: "monospace",
                    border: `1px solid ${confirmText.trim().toUpperCase() === CONFIRM_KEYWORD ? "#86efac" : "#e2e8f0"}`,
                    background: confirmText.trim().toUpperCase() === CONFIRM_KEYWORD ? "#f0fdf4" : "#fff",
                    outline: "none",
                    marginBottom: "1.5rem",
                    boxSizing: "border-box",
                    transition: "border-color 0.2s, background 0.2s",
                    letterSpacing: "0.05em",
                  }}
                />

                {resetError && (
                  <div style={{ marginBottom: "1rem", padding: "0.75rem 1rem", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "0.82rem" }}>
                    {resetError}
                  </div>
                )}

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button
                    onClick={() => { setResetStep(1); setConfirmText(""); setResetError(""); }}
                    style={{
                      flex: 1, padding: "0.75rem", fontSize: "0.8rem", textTransform: "uppercase",
                      letterSpacing: "0.15em", background: "#f8fafc", border: "1px solid #e2e8f0",
                      color: "#64748b", cursor: "pointer",
                    }}
                  >
                    ← Kembali
                  </button>
                  <button
                    id="btn-confirm-reset"
                    onClick={handleReset}
                    disabled={confirmText.trim().toUpperCase() !== CONFIRM_KEYWORD || resetting}
                    style={{
                      flex: 1, padding: "0.75rem", fontSize: "0.8rem", textTransform: "uppercase",
                      letterSpacing: "0.15em",
                      background: confirmText.trim().toUpperCase() === CONFIRM_KEYWORD ? "#b91c1c" : "#e2e8f0",
                      border: "none",
                      color: confirmText.trim().toUpperCase() === CONFIRM_KEYWORD ? "#fff" : "#94a3b8",
                      cursor: confirmText.trim().toUpperCase() === CONFIRM_KEYWORD ? "pointer" : "not-allowed",
                      fontWeight: 700,
                      transition: "all 0.2s",
                    }}
                  >
                    {resetting ? "Mereset..." : "Hapus Semua Data"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
