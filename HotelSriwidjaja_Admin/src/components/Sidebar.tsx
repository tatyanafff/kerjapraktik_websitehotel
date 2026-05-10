"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth";

const NAV_ITEMS = [
  { href: "/", label: "Ringkasan" },
  { href: "/booking", label: "Data Booking Online" },
  { href: "/konfirmasi", label: "Konfirmasi Bayar (Kasir)" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAdminAuth();

  return (
    <aside className="fixed top-0 left-0 h-full w-[260px] bg-[#1b3a2a] text-white flex flex-col z-40 border-r border-white/10">

      <div className="px-8 py-10 border-b border-white/10 text-center">
        <div className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#A6906F] mb-2">
          Sistem Admin
        </div>
        <div className="text-2xl brand-font text-white leading-tight">
          Hotel Sriwidjaja
        </div>
      </div>

      <nav className="flex-1 py-8 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-8 py-4 text-[13px] uppercase tracking-widest transition-all ${
                active
                  ? "text-[#A6906F] border-l-4 border-[#A6906F] bg-white/5"
                  : "text-white/70 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-6 border-t border-white/10">
        <button
          onClick={logout}
          id="btn-logout"
          className="w-full py-3 px-4 text-[11px] uppercase tracking-[0.2em] font-medium text-white/50 hover:text-white transition-colors text-center border border-white/10 hover:border-white/30"
        >
          Keluar Sistem
        </button>
      </div>
    </aside>
  );
}
