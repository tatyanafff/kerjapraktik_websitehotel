"use client";
import { useState } from "react";
import { findAccountByEmail, generateResetToken } from "@/lib/db";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Email wajib diisi.");
      return;
    }

    setLoading(true);

    try {

      const account = findAccountByEmail(email);
      if (!account) {
        throw new Error("Email tidak terdaftar dalam sistem kami.");
      }

      const token = generateResetToken(email);

      const resetLink = `${window.location.origin}/auth/reset-password?email=${encodeURIComponent(email)}&token=${token}`;

      const response = await fetch("http://localhost:5000/api/send-reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resetLink })
      });

      if (!response.ok) {
        throw new Error("Gagal mengirim email reset password. Pastikan backend server berjalan.");
      }

      setMessage("Tautan reset password telah dikirim ke email Anda. Silakan cek kotak masuk atau folder spam.");
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Lupa Password</h1>
          <p>Pulihkan akses ke akun Anda</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="auth-card" style={{ maxWidth: 450, margin: "0 auto" }}>

            {error && <div className="auth-error">{error}</div>}
            {message && (
              <div style={{ background: "#f0fdf4", color: "#15803d", padding: "1rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.95rem", border: "1px solid #bbf7d0" }}>
                <strong>✓ Berhasil!</strong><br />
                {message}
              </div>
            )}

            {!message && (
              <form onSubmit={handleSubmit} className="auth-form">
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "1.5rem", textAlign: "center", lineHeight: 1.5 }}>
                  Masukkan email yang terdaftar pada akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang password.
                </p>
                <div className="form-group">
                  <label>Email Terdaftar</label>
                  <input
                    type="email"
                    placeholder="anda@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                  disabled={loading}
                >
                  {loading ? "Memproses..." : "Kirim Tautan Reset"}
                </button>
              </form>
            )}

            <div style={{ textAlign: "center", marginTop: "2rem", borderTop: "1px solid var(--border)", paddingTop: "1.5rem" }}>
              <button className="auth-link" onClick={() => router.push("/auth")}>
                ← Kembali ke halaman Masuk
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
