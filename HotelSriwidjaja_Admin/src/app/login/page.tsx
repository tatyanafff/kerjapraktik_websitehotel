"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth";

export default function LoginPage() {
  const { login, admin, loading } = useAdminAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@hotelsriwidjaja.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && admin) {
      router.replace("/");
    }
  }, [admin, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal masuk. Periksa kembali email dan password.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3F0]">
        <div className="text-slate-400 text-[13px] uppercase tracking-widest italic font-serif">Memverifikasi akses...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3F0] flex items-center justify-center p-8">
      <div className="w-full max-w-[450px]">

        <div className="text-center mb-12">

          <h1 className="text-5xl brand-font text-[#1A1A1A] mb-2 tracking-tight">Hotel Sriwidjaja</h1>

        </div>

        <div className="bg-white border border-slate-200 p-12 shadow-sm">
          <h2 className="text-[11px] font-bold text-slate-800 uppercase tracking-[0.2em] mb-10 text-center border-b border-slate-50 pb-6">
            Masuk Admin
          </h2>

          {error && (
            <div className="mb-8 p-4 border border-red-100 bg-red-50 text-[12px] text-red-600 uppercase tracking-widest text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest"
              >
                Alamat Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-0 py-3 border-b border-slate-200 rounded-none text-[15px] text-slate-800 focus:outline-none focus:border-[#8B7355] transition-all bg-transparent placeholder-slate-200 font-serif italic"
                placeholder="admin@email.com"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest"
              >
                Kata Sandi
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-0 py-3 border-b border-slate-200 rounded-none text-[15px] text-slate-800 focus:outline-none focus:border-[#8B7355] transition-all bg-transparent placeholder-slate-200"
                placeholder="••••••••"
              />
            </div>

            <button
              id="btn-login"
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#1b3a2a] text-white text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#2c4c3b] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {submitting ? "Memproses..." : "Masuk ke Sistem"}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-slate-50 text-center">
            <p className="text-[10px] text-slate-300 uppercase tracking-[0.2em] leading-relaxed">
              Catatan Keamanan:<br /> Akses ini hanya untuk staf yang berwenang.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
