"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const menuItems = [
  { href: "/profil/edit", label: "Edit Profil", id: "nav-edit-profil" },
  { href: "/profil/identitas", label: "Edit Identitas", id: "nav-identitas" },
  { href: "/profil/booking", label: "Histori Booking", id: "nav-booking" },
  { href: "/status", label: "Status Reservasi", id: "nav-status" },
];

export default function ProfilLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
  }, [user, loading, router]);

  if (loading) return <div style={{ padding: "8rem 2rem", textAlign: "center" }}>Memuat...</div>;
  if (!user) return null;

  return (
    <div className="profil-page">
      <section className="page-header">
        <div className="container">
          <h1>Akun Saya</h1>
          <p>Kelola profil dan aktivitas booking Anda</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: "3rem" }}>
        <div className="container">
          <div className="profil-layout">

            <aside className="profil-sidebar">
              <div className="profil-user-card">
                {profile?.photoBase64 ? (
                  <img src={profile.photoBase64} alt={profile.name} className="profil-avatar-img" />
                ) : (
                  <div className="profil-avatar-initials">
                    {profile?.name?.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase() || "?"}
                  </div>
                )}
                <div className="profil-user-name">{profile?.name || "Pengguna"}</div>
                <div className="profil-user-email">{user.email}</div>
              </div>
              <nav className="profil-nav">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    id={item.id}
                    className={`profil-nav-item ${pathname === item.href ? "active" : ""}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </aside>

            <div className="profil-content">{children}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
