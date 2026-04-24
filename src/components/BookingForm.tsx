"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { rooms, paymentOptions } from "@/lib/data";
import { formatRupiah, calculateNights, generateBookingId, getTodayString, getTomorrowString } from "@/lib/utils";

export default function BookingForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [checkIn, setCheckIn] = useState(getTodayString());
  const [checkOut, setCheckOut] = useState(getTomorrowString());
  const [roomSlug, setRoomSlug] = useState("standard-fan-double");
  const [guest, setGuest] = useState({ name: "", phone: "", idType: "ktp" as const, idNumber: "", specialRequests: "" });
  const [paymentMethod, setPaymentMethod] = useState("bca_va");
  const [bookingId, setBookingId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (searchParams.get("checkIn")) setCheckIn(searchParams.get("checkIn")!);
    if (searchParams.get("checkOut")) setCheckOut(searchParams.get("checkOut")!);
    if (searchParams.get("room")) setRoomSlug(searchParams.get("room")!);
  }, [searchParams]);

  const selectedRoom = rooms.find((r) => r.slug === roomSlug) || rooms[0];
  const nights = Math.max(calculateNights(checkIn, checkOut), 0);
  const total = selectedRoom.price * Math.max(nights, 1);

  const handleSubmit = async () => {
    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 2000));
    setBookingId(generateBookingId());
    setStep(4);
    setIsProcessing(false);
  };

  return (
    <div>
      {/* Progress Steps */}
      <div className="booking-steps">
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

      {/* Step 1: Dates & Room */}
      {step === 1 && (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div className="form-row">
            <div className="form-group">
              <label>Tanggal Check-in</label>
              <input type="date" value={checkIn} min={getTodayString()} onChange={(e) => setCheckIn(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Tanggal Check-out</label>
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
              />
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

          {/* Real-time summary box */}
          <div style={{ background: "var(--bg-secondary)", padding: "1.5rem", borderRadius: "var(--radius)", marginBottom: "1.5rem" }}>
            <h3 style={{ marginBottom: "0.5rem" }}>{selectedRoom.name}</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "1rem" }}>{selectedRoom.shortDescription}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                <span>Harga per malam</span>
                <span>{formatRupiah(selectedRoom.price)}</span>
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

          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            onClick={() => {
              if (nights <= 0) { alert("Tanggal check-out harus lebih dari check-in."); return; }
              setStep(2);
            }}
          >
            Lanjutkan →
          </button>
        </div>
      )}

      {/* Step 2: Guest Info */}
      {step === 2 && (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div className="form-row">
            <div className="form-group">
              <label>Nama Lengkap *</label>
              <input type="text" placeholder="Taty Dil" value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>No. Telepon *</label>
              <input type="tel" placeholder="+62 812 3456 7890" value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Jenis Identitas</label>
              <select value={guest.idType} onChange={(e) => setGuest({ ...guest, idType: e.target.value as "ktp" | "passport" | "sim" })}>
                <option value="ktp">KTP</option>
                <option value="passport">Passport</option>
                <option value="sim">SIM</option>
              </select>
            </div>
            <div className="form-group">
              <label>Nomor Identitas *</label>
              <input type="text" placeholder="3201..." value={guest.idNumber} onChange={(e) => setGuest({ ...guest, idNumber: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Permintaan Khusus</label>
            <textarea rows={3} placeholder="Contoh: kamar lantai atas, extra bed..." value={guest.specialRequests} onChange={(e) => setGuest({ ...guest, specialRequests: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Kembali</button>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => {
                if (guest.name && guest.phone && guest.idNumber) setStep(3);
                else alert("Mohon lengkapi semua data yang wajib diisi.");
              }}
            >
              Lanjutkan →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Payment */}
      {step === 3 && (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ background: "var(--bg-secondary)", padding: "1.5rem", borderRadius: "var(--radius)", marginBottom: "2rem" }}>
            <h3 style={{ marginBottom: "1rem" }}>Ringkasan Pemesanan</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.95rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Kamar</span><span>{selectedRoom.name}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Check-in</span><span>{checkIn}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Check-out</span><span>{checkOut}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Harga per malam</span><span>{formatRupiah(selectedRoom.price)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Jumlah malam</span><span>{nights} malam</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Tamu</span><span>{guest.name}</span></div>
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.5rem", display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <span>Total</span><span className="card-price">{formatRupiah(total)}</span>
              </div>
            </div>
          </div>
          <h3 style={{ marginBottom: "1rem" }}>Pilih Metode Pembayaran</h3>
          <div className="payment-options">
            {paymentOptions.map((p) => (
              <div key={p.id} className={`payment-option ${paymentMethod === p.id ? "selected" : ""}`} onClick={() => setPaymentMethod(p.id)}>
                <span className="payment-option-icon">{p.icon}</span>
                <div>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{p.description}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>← Kembali</button>
            <button className="btn btn-gold" style={{ flex: 1 }} onClick={handleSubmit} disabled={isProcessing}>
              {isProcessing ? "Memproses..." : `Bayar ${formatRupiah(total)}`}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && (
        <div className="confirmation-card">
          <div className="confirmation-icon" style={{ fontSize: "3rem", color: "var(--accent)" }}>✓</div>
          <h2>Pemesanan Berhasil!</h2>
          <p style={{ color: "var(--text-secondary)", margin: "0.5rem 0 1rem" }}>Terima kasih telah memilih Hotel Sriwidjaja</p>
          <div className="booking-id">{bookingId}</div>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            Silakan simpan Booking ID Anda. Pemesanan akan dikonfirmasi oleh resepsionis.
          </p>
          <div style={{ background: "var(--bg-secondary)", padding: "1rem", borderRadius: "var(--radius-sm)", textAlign: "left", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}><span>Kamar</span><strong>{selectedRoom.name}</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}><span>Check-in</span><strong>{checkIn}</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}><span>Check-out</span><strong>{checkOut}</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}><span>Jumlah malam</span><strong>{nights} malam</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Total</span><strong>{formatRupiah(total)}</strong></div>
          </div>
          <a href="/" className="btn btn-primary">Kembali ke Beranda</a>
        </div>
      )}
    </div>
  );
}
