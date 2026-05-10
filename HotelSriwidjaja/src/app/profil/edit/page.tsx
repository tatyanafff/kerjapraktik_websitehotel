"use client";
import { useState, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { saveProfile, type UserProfile } from "@/lib/db";

export default function EditProfilPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [email, setEmail] = useState(profile?.email || user?.email || "");
  const [photo, setPhoto] = useState<string | undefined>(profile?.photoBase64);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran foto maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Nama wajib diisi."); return; }
    if (!phone.trim()) { setError("Nomor HP wajib diisi."); return; }
    const updated: UserProfile = {
      ...(profile || { userId: user.id, nik: "", address: "", gender: "", birthDate: "", nationality: "" }),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      photoBase64: photo,
    };
    saveProfile(updated);
    refreshProfile();
    setSaved(true);
    setError("");
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="profil-section">
      <h2 className="profil-section-title">Edit Profil</h2>
      <p className="profil-section-desc">Perbarui informasi dasar akun Anda.</p>

      {error && <div className="auth-error">{error}</div>}
      {saved && <div className="auth-success">Profil berhasil disimpan!</div>}

      <form onSubmit={handleSave} id="form-edit-profil">

        <div className="photo-upload-section">
          <div className="photo-preview">
            {photo ? (
              <img src={photo} alt="Foto profil" className="photo-preview-img" />
            ) : (
              <div className="photo-preview-placeholder">
                {name ? name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase() : "?"}
              </div>
            )}
          </div>
          <div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: "0.75rem", padding: "0.6rem 1.5rem" }}
              onClick={() => fileRef.current?.click()}
              id="btn-upload-foto"
            >
              Ganti Foto
            </button>
            <p style={{ fontSize: "0.8rem", color: "var(--text-light)", marginTop: "0.4rem" }}>
              Maks. 2 MB. Format: JPG, PNG
            </p>
            {photo && (
              <button
                type="button"
                style={{ fontSize: "0.75rem", color: "var(--text-secondary)", background: "none", border: "none", cursor: "pointer", padding: "0.2rem 0" }}
                onClick={() => setPhoto(undefined)}
              >
                Hapus foto
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: "none" }}
            onChange={handlePhoto}
            id="input-foto-profil"
          />
        </div>

        <div className="form-group">
          <label>Nama Lengkap *</label>
          <input
            type="text"
            id="edit-nama"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama lengkap"
            required
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Nomor HP *</label>
            <input
              type="tel"
              id="edit-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+62 812 ..."
              required
            />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              id="edit-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@anda.com"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          id="btn-simpan-profil"
        >
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}
