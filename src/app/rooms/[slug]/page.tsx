import { rooms, hotelInfo } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return rooms.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const room = rooms.find((r) => r.slug === slug);
  if (!room) return {};
  return {
    title: `${room.name} — Hotel Sriwidjaja Palembang`,
    description: room.description.slice(0, 160),
  };
}

export default async function RoomDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const room = rooms.find((r) => r.slug === slug);
  if (!room) notFound();

  return (
    <div className="room-detail">
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb" style={{ visibility: "hidden" }}><span>Beranda</span></div>
          <h1>{room.name}</h1>
          <p>{room.shortDescription}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Gallery */}
          <div className="room-gallery">
            <div className="room-gallery-main">
              <img src={room.images[0]} alt={room.name} />
            </div>
            <div className="room-gallery-side">
              {room.images.slice(1).map((img, i) => (
                <img key={i} src={img} alt={`${room.name} ${i + 2}`} />
              ))}
            </div>
          </div>

          {/* Info Grid */}
          <div className="room-info-grid">
            <div>
              <h2 style={{ marginBottom: "1rem" }}>Deskripsi</h2>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: "2rem" }}>
                {room.description}
              </p>

              <div style={{ display: "flex", gap: "2rem", marginBottom: "2rem", flexWrap: "wrap" }}>
                <div style={{ textAlign: "center", padding: "1rem 1.5rem", background: "var(--bg-secondary)", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ fontSize: "1.5rem" }}>Bed</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>{room.bedType}</div>
                </div>
                <div style={{ textAlign: "center", padding: "1rem 1.5rem", background: "var(--bg-secondary)", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ fontSize: "1.5rem" }}>Guest</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>Maks {room.maxGuests} tamu</div>
                </div>
              </div>

              <h2 style={{ marginBottom: "1rem" }}>Fasilitas Kamar</h2>
              <div className="amenity-list">
                {room.amenities.map((a) => (
                  <div key={a} className="amenity-item">{a}</div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="room-sidebar">
              <div className="card-category" style={{ marginBottom: "1rem" }}>{room.category}</div>
              <div className="card-price" style={{ fontSize: "2rem", marginBottom: "0.25rem" }}>
                {formatRupiah(room.price)}
              </div>
              <p style={{ color: "var(--text-light)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>per malam</p>
              <Link
                href={`/reservations?room=${room.slug}`}
                className="btn btn-primary"
                style={{ width: "100%", marginBottom: "0.75rem" }}
              >
                Pesan Kamar Ini
              </Link>
              <Link
                href="/contact"
                className="btn btn-secondary"
                style={{ width: "100%" }}
              >
                Hubungi Kami
              </Link>
              <div style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                <p>Check-in: {hotelInfo.checkInTime}</p>
                <p>Check-out: {hotelInfo.checkOutTime}</p>
                <p style={{ marginTop: "0.5rem" }}>{hotelInfo.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
