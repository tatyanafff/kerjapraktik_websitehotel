"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang Kami" },
  { href: "/facilities", label: "Fasilitas" },
  { href: "/rooms", label: "Kamar" },
  { href: "/gallery", label: "Galeri" },
  { href: "/contact", label: "Kontak" },
];

const profileMenuItems = [
  { href: "/profil/edit", label: "Edit Profil" },
  { href: "/profil/identitas", label: "Edit Identitas" },
  { href: "/profil/booking", label: "Histori Booking" },
  { href: "/status", label: "Status Reservasi" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, profile, logout, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    router.push("/");
  };

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <>
      <nav className={cn("navbar", scrolled && "scrolled")}>
        <div className="container navbar-inner">
          <Link href="/" className="navbar-logo">
            <img src="/logosri.png" alt="Hotel Sriwidjaja" />
          </Link>

          <div className="navbar-right">

            {!loading && (
              <div className="user-menu-wrap" ref={dropdownRef}>
                {user ? (
                  <div className="user-menu">
                    <button
                      className="user-avatar-btn"
                      onClick={() => setDropdownOpen((v) => !v)}
                      id="user-avatar-btn"
                      aria-expanded={dropdownOpen}
                    >
                      {profile?.photoBase64 ? (
                        <img
                          src={profile.photoBase64}
                          alt={profile.name}
                          className="user-avatar-img"
                        />
                      ) : (
                        <div className="user-avatar-initials">{initials}</div>
                      )}
                      <span className="user-name-display">
                        {profile?.name?.split(" ")[0] ?? "Profil"}
                      </span>
                      <span className="user-chevron">{dropdownOpen ? "▲" : "▼"}</span>
                    </button>
                    {dropdownOpen && (
                      <div className="user-dropdown" id="user-dropdown">
                        <div className="user-dropdown-header">
                          <div className="user-dropdown-name">{profile?.name}</div>
                          <div className="user-dropdown-email">{user.email}</div>
                        </div>
                        <div className="user-dropdown-divider" />
                        {profileMenuItems.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="user-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            {item.label}
                          </Link>
                        ))}
                        <div className="user-dropdown-divider" />
                        <button
                          className="user-dropdown-item user-dropdown-logout"
                          onClick={handleLogout}
                          id="btn-logout"
                        >
                          Keluar
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link href="/auth" className="btn-nav-auth" id="btn-masuk">
                    Masuk / Daftar
                  </Link>
                )}
              </div>
            )}

            <button
              className="nav-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </nav>

      <div
        className={cn("mobile-overlay", mobileOpen && "open")}
        onClick={() => setMobileOpen(false)}
      />
      <div className={cn("mobile-nav", mobileOpen && "open")}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link
          href="/reservations"
          className="btn btn-primary"
          style={{ marginTop: "1rem", width: "100%" }}
          onClick={() => setMobileOpen(false)}
        >
          Reservasi
        </Link>

        <div style={{ marginTop: "1rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
          {user ? (
            <>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                Login sebagai: <strong>{profile?.name}</strong>
              </div>
              {profileMenuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{ display: "block", padding: "0.4rem 0", fontSize: "0.9rem" }}
                >
                  {item.label}
                </Link>
              ))}
              <button
                onClick={() => { handleLogout(); setMobileOpen(false); }}
                style={{ marginTop: "0.5rem", width: "100%", padding: "0.75rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", cursor: "pointer", fontSize: "0.85rem" }}
              >
                Keluar
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="btn btn-secondary"
              style={{ width: "100%" }}
              onClick={() => setMobileOpen(false)}
            >
              Masuk / Daftar
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
