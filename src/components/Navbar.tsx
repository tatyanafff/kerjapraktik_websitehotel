"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang Kami" },
  { href: "/facilities", label: "Fasilitas" },
  { href: "/rooms", label: "Kamar" },
  { href: "/gallery", label: "Galeri" },
  { href: "/contact", label: "Kontak" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav className={cn("navbar", scrolled && "scrolled")}>
        <div className="container navbar-inner">
          <Link href="/" className="navbar-logo">
            <img src="/logosri.png" alt="Hotel Sriwidjaja" />
          </Link>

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
      </div>
    </>
  );
}
