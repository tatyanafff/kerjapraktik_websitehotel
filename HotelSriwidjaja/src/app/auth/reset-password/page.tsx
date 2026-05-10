"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { validateResetToken, updatePassword } from "@/lib/db";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const email = searchParams.get("email");
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!email || !token) {
      setIsValid(false);
      return;
    }

    const valid = validateResetToken(email, token);
    setIsValid(valid);
  }, [email, token]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    if (!email) return;

    setLoading(true);
    try {
      updatePassword(email, password);
      setSuccess(true);

      setTimeout(() => {
        router.push("/auth");
      }, 3000);
    } catch (err: any) {
      setError(err.message || "Gagal mengubah password.");
    } finally {
      setLoading(false);
    }
  };

  if (isValid === null) {
    return (
      <div style={{ textAlign: "center", padding: "4rem", color: "var(--text-secondary)" }}>
        Memverifikasi tautan...
      </div>
    );
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Reset Password</h1>
          <p>Buat kata sandi baru untuk akun Anda</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="auth-card" style={{ maxWidth: 450, margin: "0 auto" }}>

            {!isValid ? (
              <div style={{ textAlign: "center", padding: "1rem 0" }}>
                <div style={{ color: "#dc2626", fontSize: "3.5rem", marginBottom: "1rem", lineHeight: 1 }}>✗</div>
                <h3 style={{ marginBottom: "1rem" }}>Tautan Tidak Valid</h3>
                <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", lineHeight: 1.5 }}>
                  Tautan reset password ini tidak valid atau telah kedaluwarsa. Silakan ajukan permintaan reset password baru.
                </p>
                <button className="btn btn-primary" onClick={() => router.push("/auth/forgot-password")} style={{ width: "100%" }}>
                  Ajukan Ulang Reset Password
                </button>
              </div>
            ) : success ? (
              <div style={{ textAlign: "center", padding: "1rem 0" }}>
                <div style={{ color: "#16a34a", fontSize: "3.5rem", marginBottom: "1rem", lineHeight: 1 }}>✓</div>
                <h3 style={{ marginBottom: "1rem" }}>Berhasil!</h3>
                <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", lineHeight: 1.5 }}>
                  Password Anda telah berhasil diubah. Anda akan dialihkan ke halaman login dalam beberapa detik...
                </p>
                <button className="btn btn-primary" onClick={() => router.push("/auth")} style={{ width: "100%" }}>
                  Masuk Sekarang
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="auth-form">
                {error && <div className="auth-error">{error}</div>}

                <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "1.5rem", textAlign: "center", padding: "0.5rem", background: "var(--bg-secondary)", borderRadius: "6px" }}>
                  Akun: <strong>{email}</strong>
                </p>

                <div className="form-group">
                  <label>Password Baru</label>
                  <input
                    type="password"
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Konfirmasi Password Baru</label>
                  <input
                    type="password"
                    placeholder="Ketik ulang password baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "1rem" }}
                  disabled={loading}
                >
                  {loading ? "Menyimpan..." : "Simpan Password Baru"}
                </button>
              </form>
            )}

          </div>
        </div>
      </section>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "4rem", color: "var(--text-secondary)" }}>Memuat halaman...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
