"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { rooms } from "@/lib/data";
import { formatRupiah, calculateNights, getTodayString, getTomorrowString } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const PAYMENT_OPTIONS = [
  {
    id: "qris_bca",
    label: "BCA",
    desc: "Scan QRIS BCA untuk melakukan pembayaran",
    icon: "QR",
    qrisImage: "/qrisbca.jpeg",
  },
  {
    id: "qris_umum",
    label: "E-Wallet",
    desc: "Scan QRIS dari dompet digital manapun",
    icon: "QR",
    qrisImage: "/qrisewallet.jpeg",
  },
  {
    id: "kasir",
    label: "Kasir",
    desc: "Lakukan pembayaran saat check-in di hotel",
    icon: "KS",
    qrisImage: null,
  },
];

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  qris_bca: "BCA",
  qris_umum: "E-Wallet",
  kasir: "Kasir",
};

export default function BookingForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  const [step, setStep] = useState(1);
  const [checkIn, setCheckIn] = useState(getTodayString());
  const [checkOut, setCheckOut] = useState(getTomorrowString());
  const [roomSlug, setRoomSlug] = useState("standard-fan-double");
  const [guest, setGuest] = useState({ name: "", phone: "", specialRequests: "" });
  const [paymentMethod, setPaymentMethod] = useState("qris_bca");
  const [bookingId, setBookingId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const [isProofSent, setIsProofSent] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth?redirect=reservations");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (searchParams.get("checkIn")) setCheckIn(searchParams.get("checkIn")!);
    if (searchParams.get("checkOut")) setCheckOut(searchParams.get("checkOut")!);
    if (searchParams.get("room")) setRoomSlug(searchParams.get("room")!);
  }, [searchParams]);

  useEffect(() => {
    if (profile) {
      setGuest((g) => ({
        ...g,
        name: g.name || profile.name || "",
        phone: g.phone || profile.phone || "",
      }));
    }
  }, [profile]);

  if (loading || !user) {
    return (
      <div style={{ textAlign: "center", padding: "4rem 1rem", color: "var(--text-secondary)" }}>
        <p>Memeriksa sesi pengguna...</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((r) => r.slug === roomSlug) || rooms[0];
  const nights = Math.max(calculateNights(checkIn, checkOut), 0);
  const total = selectedRoom.price * Math.max(nights, 1);
  const selectedPayment = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod) || PAYMENT_OPTIONS[0];
  const isQris = paymentMethod === "qris_bca" || paymentMethod === "qris_umum";

  const handleSubmit = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: guest.name,
          email: user?.email || "",
          no_hp: guest.phone,
          tipe_kamar: selectedRoom.name,
          roomSlug: selectedRoom.slug,
          checkin: checkIn,
          checkout: checkOut,
          nights: nights,
          totalPrice: total,
          payment_method: paymentMethod,
          permintaan_khusus: guest.specialRequests,
        }),
      });

      const result = await response.json();
      if (result.bookingId) {
        setBookingId(result.bookingId.toString());
        setStep(4);
      } else {
        alert("Gagal menyimpan booking: " + (result.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Error booking:", error);
      alert("Terjadi kesalahan pada server saat membuat booking. Pastikan backend berjalan di localhost:5000.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file terlalu besar (maks 10MB).");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProof = async () => {
    if (!paymentProof) {
      alert("Mohon pilih file bukti pembayaran terlebih dahulu.");
      return;
    }
    if (!bookingId) {
      alert("ID booking tidak ditemukan. Silakan ulangi proses booking.");
      return;
    }
    setIsProcessing(true);
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}/payment-proof`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_proof: paymentProof }),
      });
      const result = await response.json();
      if (response.ok) {
        setIsProofSent(true);
      } else {
        alert("Gagal mengirim bukti pembayaran: " + (result.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Error upload proof:", error);
      alert("Terjadi kesalahan pada server saat mengirim bukti.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>

      <div className="_tatyana booking-steps">
        {[{ n: 1, l: "Tanggal & Kamar" }, { n: 2, l: "Data Tamu" }, { n: 3, l: "Pembayaran" }].map((s, i) => (
          <div key={s.n} style={{ display: "flex", alignItems: "center" }}>
            <div className={`step ${step === s.n ? "active" : ""} ${step > s.n ? "done" : ""}`}>
              <div className="step-num">{step > s.n ? "✓" : s.n}</div>
              <span className="step-label">{s.l}</span>
            </div>
            {i < 2 && <div className={`step-connector ${step > s.n ? "done" : ""}`} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div className="form-row">
            <div className="form-group">
              <label>Tanggal Check-in</label>
              <input type="date" value={checkIn} min={getTodayString()} onChange={(e) => setCheckIn(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Tanggal Check-out</label>
              <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Tipe Kamar</label>
            <select value={roomSlug} onChange={(e) => setRoomSlug(e.target.value)}>
              {rooms.map((r) => (
                <option key={r.slug} value={r.slug}>{r.name} — {formatRupiah(r.price)}/malam</option>
              ))}
            </select>
          </div>

          <div style={{ background: "var(--bg-secondary)", padding: "1.5rem", marginBottom: "1.5rem" }}>
            <h3 style={{ marginBottom: "0.5rem" }}>{selectedRoom.name}</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "1rem" }}>{selectedRoom.shortDescription}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                <span>Harga per malam</span><span>{formatRupiah(selectedRoom.price)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                <span>Jumlah malam</span>
                <span>{nights > 0 ? `${nights} malam` : <span style={{ color: "var(--error, #c0392b)" }}>Tanggal tidak valid</span>}</span>
              </div>
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.25rem", display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <span>Total</span>
                <span className="card-price">{nights > 0 ? formatRupiah(total) : "—"}</span>
              </div>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: "100%" }}
            onClick={() => {
              if (nights <= 0) { alert("Tanggal check-out harus lebih dari check-in."); return; }
              setStep(2);
            }}>
            Lanjutkan →
          </button>
        </div>
      )}

      {step === 2 && (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          {user && (
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "0.75rem 1rem", marginBottom: "1.5rem", fontSize: "0.85rem", color: "#15803d" }}>
              ✓ Data tamu diisi otomatis dari profil Anda. Anda dapat mengubahnya jika perlu.
            </div>
          )}
          <div className="form-row">
            <div className="form-group">
              <label>Nama Lengkap *</label>
              <input type="text" placeholder="Nama tamu" value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>No. Telepon *</label>
              <input type="tel" placeholder="+62 812 3456 7890" value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Permintaan Khusus</label>
            <textarea rows={3} placeholder="Contoh: kamar lantai atas, extra bed..." value={guest.specialRequests} onChange={(e) => setGuest({ ...guest, specialRequests: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Kembali</button>
            <button className="btn btn-primary" style={{ flex: 1 }}
              onClick={() => {
                if (guest.name && guest.phone) setStep(3);
                else alert("Mohon lengkapi nama dan nomor telepon.");
              }}>
              Lanjutkan →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>

          <div style={{ background: "var(--bg-secondary)", padding: "1.5rem", marginBottom: "2rem" }}>
            <h3 style={{ marginBottom: "1rem" }}>Ringkasan Pemesanan</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.95rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Kamar</span><span>{selectedRoom.name}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Check-in</span><span>{checkIn}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Check-out</span><span>{checkOut}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Jumlah malam</span><span>{nights} malam</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Tamu</span><span>{guest.name}</span></div>
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.5rem", display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <span>Total</span><span className="card-price">{formatRupiah(total)}</span>
              </div>
            </div>
          </div>

          <h3 style={{ marginBottom: "1rem" }}>Pilih Metode Pembayaran</h3>
          <div className="payment-options">
            {PAYMENT_OPTIONS.map((p) => (
              <div key={p.id}
                className={`payment-option ${paymentMethod === p.id ? "selected" : ""}`}
                onClick={() => setPaymentMethod(p.id)}
                style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", border: `2px solid ${paymentMethod === p.id ? "var(--accent, #2c4a3e)" : "var(--border)"}`, borderRadius: "var(--radius-sm, 4px)", marginBottom: "0.75rem", background: paymentMethod === p.id ? "var(--bg-secondary)" : "#fff", transition: "all 0.2s" }}>

                <div style={{ width: 52, height: 52, borderRadius: 8, overflow: "hidden", flexShrink: 0, border: "1px solid #e0e0e0", background: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {p.qrisImage ? (
                    <img
                      src={p.qrisImage}
                      alt={p.label}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <span style={{ fontSize: "0.6rem", fontWeight: 800, color: paymentMethod === p.id ? "var(--accent, #2c4a3e)" : "#888", textAlign: "center", padding: 4 }}>KASIR</span>
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{p.label}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{p.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {isQris && selectedPayment.qrisImage && (
            <div style={{ marginTop: "1.25rem", padding: "1.5rem", border: "1px solid var(--border)", textAlign: "center", background: "#fff", borderRadius: "var(--radius-sm)" }}>
              <p style={{ fontSize: "0.9rem", marginBottom: "1rem", fontWeight: 600 }}>
                Kode QRIS {selectedPayment.label}
              </p>
              <div style={{ width: 220, height: 220, margin: "0 auto", background: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, border: "1px solid #ddd" }}>
                <img
                  src={selectedPayment.qrisImage}
                  alt={`QRIS ${selectedPayment.label}`}
                  style={{ maxWidth: "100%", maxHeight: "100%", display: "block", borderRadius: 8 }}
                />
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "0.75rem" }}>
                Scan kode ini dengan aplikasi {paymentMethod === "qris_bca" ? "BCA Mobile / m-Banking BCA" : "dompet digital atau m-Banking Anda"}
              </p>
            </div>
          )}

          {paymentMethod === "kasir" && (
            <div style={{ marginTop: "1rem", padding: "1rem", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 6, fontSize: "0.9rem", color: "#92400e" }}>
              Anda memilih bayar di kasir. Silakan lakukan pembayaran saat check-in di hotel.
            </div>
          )}

          <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>← Kembali</button>
            <button className="btn btn-gold" style={{ flex: 1 }} onClick={handleSubmit} disabled={isProcessing}>
              {isProcessing ? "Memproses..." : `Konfirmasi Reservasi — ${formatRupiah(total)}`}
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="_tatyana confirmation-card" style={{ maxWidth: 600, margin: "0 auto", padding: "2rem" }}>
          <div className="confirmation-icon" style={{ fontSize: "3rem", color: "var(--accent)" }}>✓</div>
          <h2>Pemesanan Berhasil!</h2>
          <p style={{ color: "var(--text-secondary)", margin: "0.5rem 0 0.25rem" }}>Metode Pembayaran:</p>
          <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>{PAYMENT_METHOD_LABEL[paymentMethod] || paymentMethod}</p>
          <p style={{ color: "var(--text-secondary)", margin: "0.5rem 0 0.25rem" }}>Nomor Booking Anda:</p>
          <div className="booking-id" style={{ marginBottom: "2rem", wordBreak: "break-all", fontSize: "0.85rem" }}>{bookingId}</div>

          {isQris && (
            <div style={{ border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
              <div style={{ background: "var(--bg-secondary)", padding: "1rem", fontWeight: 600, borderBottom: "1px solid var(--border)" }}>
                Pembayaran {selectedPayment.label}
              </div>
              <div style={{ padding: "1.5rem", textAlign: "center" }}>
                <p style={{ fontSize: "0.95rem", marginBottom: "1.5rem" }}>
                  Silakan scan kode QRIS berikut untuk melakukan pembayaran sebesar <strong>{formatRupiah(total)}</strong>.
                </p>
                <div style={{ width: 220, height: 220, margin: "0 auto 1.5rem", background: "#f9f9f9", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, border: "1px solid #eee" }}>
                  {selectedPayment.qrisImage ? (
                    <img
                      src={selectedPayment.qrisImage}
                      alt={`QRIS ${selectedPayment.label}`}
                      style={{ maxWidth: "100%", maxHeight: "100%", display: "block", borderRadius: 8 }}
                    />
                  ) : (
                    <span style={{ fontWeight: "bold", color: "#666" }}>{selectedPayment.label}</span>
                  )}
                </div>

                {!isProofSent ? (
                  <div style={{ textAlign: "left", marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid #eee" }}>
                    <label style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.5rem", fontWeight: 600 }}>
                      Upload Bukti Pembayaran
                    </label>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
                      Upload foto/screenshot bukti transfer untuk konfirmasi oleh admin.
                    </p>
                    <input type="file" accept="image/*" onChange={handleFileChange}
                      style={{ width: "100%", fontSize: "0.85rem", marginBottom: "1rem" }} />
                    <button className="btn btn-primary" style={{ width: "100%" }}
                      onClick={handleUploadProof} disabled={isProcessing || !paymentProof}>
                      {isProcessing ? "Mengirim..." : "Kirim Bukti Pembayaran"}
                    </button>
                  </div>
                ) : (
                  <div style={{ marginTop: "1.5rem", padding: "1rem", background: "#f0fdf4", color: "#15803d", borderRadius: 8, fontSize: "0.9rem" }}>
                    <strong>✓ Berhasil!</strong> Bukti pembayaran telah dikirim. Menunggu konfirmasi admin.
                  </div>
                )}
              </div>
            </div>
          )}

          {paymentMethod === "kasir" && (
            <div style={{ border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
              <div style={{ background: "var(--bg-secondary)", padding: "1rem", fontWeight: 600, borderBottom: "1px solid var(--border)" }}>
                Instruksi Pembayaran
              </div>
              <div style={{ padding: "1.5rem" }}>
                <div style={{ padding: "1.25rem", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, fontSize: "0.95rem", color: "#78350f" }}>
                  <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Silakan lakukan pembayaran langsung di kasir saat check-in.</p>
                  <p style={{ fontSize: "0.85rem", color: "#92400e" }}>
                    Total yang harus dibayar: <strong>{formatRupiah(total)}</strong>
                  </p>
                  <p style={{ fontSize: "0.85rem", color: "#92400e", marginTop: "0.5rem" }}>
                    Tunjukkan nomor booking <strong>{bookingId}</strong> kepada petugas di kasir.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <a href="/status" className="btn btn-secondary" style={{ flex: 1, textAlign: "center" }}>
              Cek Status Booking
            </a>
            <a href="/" className="btn btn-secondary" style={{ flex: 1, textAlign: "center" }}>
              Kembali ke Beranda
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
