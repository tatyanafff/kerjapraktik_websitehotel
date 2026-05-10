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
  type UserProfile,
  getSession,
  setSession,
  clearSession,
  findAccountByEmail,
  createAccount,
  getProfile,
  simpleHash,
  seedAdmin,
} from "@/lib/db";

interface AuthContextValue {
  user: UserAccount | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    phone: string
  ) => Promise<void>;
  logout: () => void;
  refreshProfile: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(() => {
    const current = getSession();
    if (current) {
      const p = getProfile(current.id);
      setProfile(p ?? null);
    }
  }, []);

  useEffect(() => {

    seedAdmin();
    const session = getSession();
    if (session) {
      setUser(session);
      const p = getProfile(session.id);
      setProfile(p ?? null);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const account = findAccountByEmail(email);
    if (!account) throw new Error("Email tidak ditemukan.");
    if (account.passwordHash !== simpleHash(password))
      throw new Error("Password salah.");
    setSession(account);
    setUser(account);
    const p = getProfile(account.id);
    setProfile(p ?? null);
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    phone: string
  ) => {
    const account = createAccount(email, password, name, phone);
    setSession(account);
    setUser(account);
    const p = getProfile(account.id);
    setProfile(p ?? null);
  };

  const logout = () => {
    clearSession();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin: user?.role === "admin",
        loading,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
