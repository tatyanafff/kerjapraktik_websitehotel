"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { findAccountByEmail, setSession, simpleHash, getSession } from "@/lib/db";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("admin@hotelsriwidjaja.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const session = getSession();
    if (session?.role === "admin") router.replace("/admin");
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const account = findAccountByEmail(email);
    if (!account || account.role !== "admin") {
      setError("Akun admin tidak ditemukan.");
      setLoading(false);
      return;
    }
    if (account.passwordHash !== simpleHash(password)) {
      setError("Password salah.");
      setLoading(false);
      return;
    }
    setSession(account);
    router.push("/admin");
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <img src="/logosri.png" alt="Hotel Sriwidjaja" style={{ height: 80, objectFit: "contain" }} />
        </div>
        <h1 className="admin-login-title">Panel Admin</h1>
        <p className="admin-login-subtitle">Hotel Sriwidjaja</p>

        {error && <div className="admin-error">{error}</div>}

        <form onSubmit={handleLogin} id="form-admin-login">
          <div className="admin-form-group">
            <label>Email Admin</label>
            <input
              type="email"
              id="admin-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="admin-form-group">
            <label>Password</label>
            <input
              type="password"
              id="admin-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="admin123"
              autoComplete="current-password"
            />
          </div>
          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
            id="btn-admin-login"
          >
            {loading ? "Masuk..." : "Masuk ke Panel Admin"}
          </button>
        </form>

        <div className="admin-login-hint">
          <small>Default: admin@hotelsriwidjaja.com / admin123</small>
        </div>
      </div>
    </div>
  );
}
