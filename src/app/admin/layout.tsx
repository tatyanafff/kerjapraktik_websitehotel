import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-layout" style={{ paddingTop: 0 }}>
      <aside className="admin-sidebar">
        <div className="logo"><img src="/logo.png" alt="Hotel Sriwidjaja" style={{ height: 40, filter: "brightness(0) invert(1)" }} /> Admin</div>
        <ul className="admin-nav">
          <li><Link href="/admin">Dashboard</Link></li>
          <li><Link href="/admin">Bookings</Link></li>
          <li><Link href="/admin">Rooms</Link></li>
          <li><Link href="/admin">Content</Link></li>
          <li><Link href="/admin">Reports</Link></li>
          <li><Link href="/">← Ke Website</Link></li>
        </ul>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
