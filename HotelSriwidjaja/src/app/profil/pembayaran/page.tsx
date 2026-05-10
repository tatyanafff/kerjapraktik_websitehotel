"use client";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { saveProfile, type UserProfile, type PaymentMethod } from "@/lib/db";

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; desc: string; icon: string }[] = [
  {
    id: "kasir",
    label: "Bayar di Kasir / Tempat",
    desc: "Bayar langsung ke kasir hotel saat check-in. Tidak perlu transfer terlebih dahulu.",
    icon: "Kasir",
  },
  {
    id: "qris_bca",
    label: "QRIS BCA",
    desc: "Scan QRIS BCA menggunakan aplikasi mobile banking atau e-wallet BCA Anda.",
    icon: "QRIS",
  },
  {
    id: "qris_umum",
    label: "QRIS Umum (Bank / E-Wallet Lain)",
    desc: "Scan QRIS menggunakan GoPay, OVO, Dana, ShopeePay, atau mobile banking lainnya.",
    icon: "QRIS",
  },
];

export default function PembayaranPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [selected, setSelected] = useState<PaymentMethod>(
    (profile as (UserProfile & { defaultPayment?: PaymentMethod }))?.defaultPayment || "kasir"
  );
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const handleSave = () => {
    const updated = {
      ...(profile || { userId: user.id, name: "", phone: "", email: user.email }),
      defaultPayment: selected,
    };
    saveProfile(updated as UserProfile);
    refreshProfile();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="profil-section">
      <h2 className="profil-section-title">Metode Pembayaran</h2>
      <p className="profil-section-desc">
        Pilih metode pembayaran default yang akan Anda gunakan saat melakukan reservasi.
      </p>

      {saved && <div className="auth-success">Metode pembayaran berhasil disimpan!</div>}

      <div className="payment-method-list" id="payment-method-list">
        {PAYMENT_OPTIONS.map((opt) => (
          <div
            key={opt.id}
            className={`payment-method-card ${selected === opt.id ? "selected" : ""}`}
            onClick={() => setSelected(opt.id)}
            id={`payment-option-${opt.id}`}
          >
            <div className="payment-method-icon">{opt.icon}</div>
            <div className="payment-method-info">
              <div className="payment-method-label">{opt.label}</div>
              <div className="payment-method-desc">{opt.desc}</div>
            </div>
            <div className="payment-method-radio">
              {selected === opt.id ? (
                <div className="radio-selected" />
              ) : (
                <div className="radio-empty" />
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "1.5rem" }}>
        <button
          className="btn btn-primary"
          onClick={handleSave}
          id="btn-simpan-pembayaran"
        >
          Simpan Pilihan
        </button>
      </div>
    </div>
  );
}
