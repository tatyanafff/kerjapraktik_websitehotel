"use client";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { saveProfile, type UserProfile } from "@/lib/db";

export default function IdentitasPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [nik, setNik] = useState(profile?.nik || "");
  const [address, setAddress] = useState(profile?.address || "");
  const [gender, setGender] = useState<"L" | "P" | "">(profile?.gender || "");
  const [birthDate, setBirthDate] = useState(profile?.birthDate || "");
  const [nationality, setNationality] = useState(profile?.nationality || "Indonesia");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (nik && nik.length !== 16) {
      setError("NIK harus 16 digit.");
      return;
    }
    const updated: UserProfile = {
      ...(profile || { userId: user.id, name: "", phone: "", email: user.email }),
      nik: nik.trim(),
      address: address.trim(),
      gender,
      birthDate,
      nationality: nationality.trim(),
    };
    saveProfile(updated);
    refreshProfile();
    setSaved(true);
    setError("");
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="profil-section">
      <h2 className="profil-section-title">Edit Identitas</h2>
      <p className="profil-section-desc">
        Data identitas digunakan untuk keperluan administrasi booking kamar.
      </p>

      {error && <div className="auth-error">{error}</div>}
      {saved && <div className="auth-success">Data identitas berhasil disimpan!</div>}

      <form onSubmit={handleSave} id="form-identitas">
        <div className="form-group">
          <label>NIK (Nomor Induk Kependudukan)</label>
          <input
            type="text"
            id="input-nik"
            value={nik}
            onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))}
            placeholder="16 digit NIK"
            maxLength={16}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Jenis Kelamin</label>
            <select
              id="input-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as "L" | "P" | "")}
            >
              <option value="">-- Pilih --</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
          <div className="form-group">
            <label>Tanggal Lahir</label>
            <input
              type="date"
              id="input-birthdate"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Kewarganegaraan</label>
          <input
            type="text"
            id="input-nationality"
            value={nationality}
            onChange={(e) => setNationality(e.target.value)}
            placeholder="Indonesia"
          />
        </div>

        <div className="form-group">
          <label>Alamat Lengkap</label>
          <textarea
            id="input-address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Jl. Contoh No. 1, Kecamatan, Kota, Provinsi"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          id="btn-simpan-identitas"
        >
          Simpan Identitas
        </button>
      </form>
    </div>
  );
}
