"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  type UserAccount,
  findAccountByEmail,
  simpleHash,
  getAdminSession,
  setAdminSession,
  clearAdminSession,
} from "@/lib/db";

interface AdminAuthValue {
  admin: UserAccount | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getAdminSession();
    if (session && session.role === "admin") {
      setAdmin(session);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const account = await findAccountByEmail(email);
    if (!account) throw new Error("Email tidak ditemukan.");
    if (account.role !== "admin") throw new Error("Akun ini bukan admin.");
    if (account.passwordHash !== simpleHash(password))
      throw new Error("Password salah.");
    setAdminSession(account);
    setAdmin(account);
  };

  const logout = useCallback(() => {
    clearAdminSession();
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
