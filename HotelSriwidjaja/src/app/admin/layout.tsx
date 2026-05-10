"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { getSession, clearSession, seedAdmin } from "@/lib/db";

const navItems = [
  { href: "/admin", label: "Dashboard", id: "nav-admin-dashboard" },
  { href: "/admin/pesan", label: "Pesan Masuk", id: "nav-admin-pesan" },
  { href: "/admin/booking", label: "Data Booking", id: "nav-admin-booking" },
  { href: "/admin/transaksi", label: "Histori Transaksi", id: "nav-admin-transaksi" },
  { href: "/admin/konfirmasi", label: "Konfirmasi Pembayaran", id: "nav-admin-konfirmasi" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [adminName, setAdminName] = useState("Admin");
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    seedAdmin();
    const session = getSession();
    if (!session || session.role !== "admin") {
      if (pathname !== "/admin/login") router.replace("/admin/login");
    } else {
      setAdminName(session.email.split("@")[0]);
      setReady(true);
    }
  }, [pathname, router]);

  const handleLogout = () => {
    clearSession();
    router.push("/admin/login");
  };

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!ready) return <div style={{ padding: "3rem", textAlign: "center" }}>Memuat...</div>;

  return (
    <div className="admin-layout" style={{ paddingTop: 0 }}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <img src="/logosri.png" alt="Hotel Sriwidjaja" style={{ height: 60, objectFit: "contain", filter: "brightness(0) invert(1)" }} />
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase", opacity: 0.7, marginTop: "0.5rem" }}>
            Panel Admin
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              id={item.id}
              className={`admin-nav-item ${pathname === item.href ? "active" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-user">{adminName}</div>
          <button
            className="admin-logout-btn"
            onClick={handleLogout}
            id="btn-admin-logout"
          >
            Keluar
          </button>
          <Link href="/" className="admin-back-btn" style={{ display: "block", textAlign: "center", marginTop: "0.5rem", fontSize: "0.75rem", opacity: 0.6 }}>
            ← Ke Website
          </Link>
        </div>
      </aside>

      <div className="admin-main">
        {children}
      </div>
    </div>
  );
}
