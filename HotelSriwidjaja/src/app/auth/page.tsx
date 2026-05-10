"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

function AuthContent() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace(redirectTo.startsWith("/") ? redirectTo : `/${redirectTo}`);
    }
  }, [user, router, redirectTo]);

  useEffect(() => {
    if (redirectTo === "reservations" || redirectTo === "/reservations") {
      setMode("register");
    }
  }, [redirectTo]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.push(redirectTo.startsWith("/") ? redirectTo : `/${redirectTo}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) { setError("Nama wajib diisi."); return; }
    if (!phone.trim()) { setError("Nomor HP wajib diisi."); return; }

    if (!email.toLowerCase().endsWith("@gmail.com")) { 
      setError("Wajib menggunakan email Google/Gmail yang valid dan aktif."); 
      return; 
    }

    if (password.length < 6) { setError("Password minimal 6 karakter."); return; }
    if (password !== confirmPassword) { setError("Konfirmasi password tidak cocok."); return; }
    setLoading(true);
    try {
      await register(email, password, name, phone);
      router.push(redirectTo.startsWith("/") ? redirectTo : `/${redirectTo}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registrasi gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>{mode === "login" ? "Masuk" : "Buat Akun"}</h1>
          <p>
            {mode === "login"
              ? "Masuk ke akun Hotel Sriwidjaja Anda"
              : "Daftarkan akun baru untuk menikmati layanan kami"}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="auth-card">

            {(redirectTo === "reservations" || redirectTo === "/reservations") && (
              <div style={{
                background: "#fffbeb",
                border: "1px solid #fde68a",
                padding: "0.75rem 1rem",
                marginBottom: "1.25rem",
                fontSize: "0.85rem",
                color: "#92400e",
                borderRadius: 4,
              }}>
                Anda harus memiliki akun untuk melakukan reservasi kamar. Daftarkan akun Anda atau masuk jika sudah punya akun.
              </div>
            )}

            <div className="auth-toggle" id="auth-toggle">
              <button
                className={`auth-toggle-btn ${mode === "login" ? "active" : ""}`}
                onClick={() => { setMode("login"); setError(""); }}
                id="btn-toggle-login"
              >
                Masuk
              </button>
              <button
                className={`auth-toggle-btn ${mode === "register" ? "active" : ""}`}
                onClick={() => { setMode("register"); setError(""); }}
                id="btn-toggle-register"
              >
                Daftar
              </button>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {mode === "login" && (
              <form onSubmit={handleLogin} className="auth-form" id="form-login">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    id="login-email"
                    placeholder="email@anda.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    id="login-password"
                    placeholder="Password Anda"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>
                <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                  <a href="/auth/forgot-password" style={{ fontSize: "0.85rem", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>Lupa Password?</a>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                  disabled={loading}
                  id="btn-login-submit"
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
                <p className="auth-switch-text">
                  Belum punya akun?{" "}
                  <button type="button" className="auth-link" onClick={() => { setMode("register"); setError(""); }}>
                    Daftar sekarang
                  </button>
                </p>
              </form>
            )}

            {mode === "register" && (
              <form onSubmit={handleRegister} className="auth-form" id="form-register">
                <div className="form-group">
                  <label>Nama Lengkap *</label>
                  <input
                    type="text"
                    id="reg-name"
                    placeholder="Nama lengkap Anda"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email (Wajib Gmail) *</label>
                    <input
                      type="email"
                      id="reg-email"
                      placeholder="anda@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div className="form-group">
                    <label>Nomor HP *</label>
                    <input
                      type="tel"
                      id="reg-phone"
                      placeholder="+62 812 ..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      autoComplete="tel"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      id="reg-password"
                      placeholder="Min. 6 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="form-group">
                    <label>Konfirmasi Password *</label>
                    <input
                      type="password"
                      id="reg-confirm-password"
                      placeholder="Ulangi password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                  disabled={loading}
                  id="btn-register-submit"
                >
                  {loading ? "Memproses..." : "Buat Akun"}
                </button>
                <p className="auth-switch-text">
                  Sudah punya akun?{" "}
                  <button type="button" className="auth-link" onClick={() => { setMode("login"); setError(""); }}>
                    Masuk di sini
                  </button>
                </p>
              </form>
            )}

            <div style={{ textAlign: "center", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)" }}>
              <a href="/admin/login" style={{ fontSize: "0.75rem", color: "var(--text-light)", textDecoration: "none", letterSpacing: "0.05em", opacity: 0.7 }}>
                Login sebagai Admin
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "4rem" }}>Memuat...</div>}>
      <AuthContent />
    </Suspense>
  );
}
