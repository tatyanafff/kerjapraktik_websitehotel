import Link from "next/link";
import { rooms, facilities } from "@/lib/data";
import HeroSlider from "@/components/HeroSlider";
import BookingWidget from "@/components/BookingWidget";
import { formatRupiah } from "@/lib/utils";

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <HeroSlider />
        </div>
        <div className="container hero-content">
          <span className="hero-badge">Hotel Sriwidjaja Palembang</span>
          <h1>Penginapan Tradisional Palembang<br />dengan Keramahan dan Kenyamanan</h1>
          <p>
            Terletak di jantung kota Palembang, Hotel Sriwidjaja menawarkan
            pengalaman menginap bernuansa budaya Sumatera Selatan. Hotel ini
            menerapkan prinsip syariah dan menerima tamu pasangan yang telah menikah.
          </p>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/reservations" className="btn btn-primary">
              Reservasi Sekarang
            </Link>
            <Link href="/rooms" className="btn btn-secondary" style={{ borderColor: "rgba(255,255,255,0.5)", color: "white" }}>
              Lihat Kamar
            </Link>
          </div>
        </div>
      </section>

      {/* Booking Widget */}
      <section style={{ position: "relative", zIndex: 10, marginTop: "-3rem" }}>
        <div className="container">
          <BookingWidget variant="inline" />
        </div>
      </section>

      {/* Intro Text */}
      <section className="section" style={{ textAlign: "center" }}>
        <div className="container" style={{ maxWidth: 750 }}>
          <div className="gold-line" />
          <h2 style={{ marginBottom: "2rem", fontWeight: 300 }}>
            Sebuah Oasis di Pusat Kota Palembang
          </h2>
          <p style={{
            fontFamily: "var(--font-serif)", fontSize: "1.1rem", lineHeight: 2,
            color: "var(--text-secondary)", fontStyle: "italic"
          }}>
            Berdiri di Jalan Letkol Iskandar No. 31, Hotel Sriwidjaja telah menjadi
            bagian dari sejarah perhotelan Palembang. Nama kami terinspirasi dari
            Kerajaan Sriwijaya — simbol kebesaran dan keramahan yang kami wujudkan
            dalam setiap pengalaman menginap.
          </p>
        </div>
      </section>

      {/* Tipe Kamar */}
      <section className="section" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="gold-line" />
          <h2 className="section-title">Tipe Kamar</h2>
          <p className="section-subtitle">
            Tersedia empat pilihan kamar yang dapat disesuaikan dengan kebutuhan dan anggaran Anda.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
            {rooms.map((room) => (
              <div key={room.id} className="card">
                <div className="card-img">
                  <img src={room.images[0]} alt={room.name} loading="lazy" />
                </div>
                <div className="card-body">
                  <h3 className="card-title">{room.name}</h3>
                  <div style={{ color: "var(--gold)", fontWeight: 500, marginBottom: "0.75rem", fontSize: "1rem" }}>
                    {formatRupiah(room.price)} <span style={{ fontSize: "0.85rem", color: "var(--text-light)", fontWeight: 400 }}>/ malam</span>
                  </div>
                  <p className="card-desc">{room.shortDescription}</p>
                  <div className="card-amenities">
                    {room.amenities.slice(0, 3).map((a) => (
                      <span key={a} className="card-amenity">{a}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "2.5rem" }}>
            <Link href="/rooms" className="btn btn-secondary">
              Lihat Semua Kamar
            </Link>
          </div>
        </div>
      </section>

      {/* Fasilitas Umum */}
      <section className="section">
        <div className="container">
          <div className="gold-line" />
          <h2 className="section-title">Fasilitas Umum</h2>
          <p className="section-subtitle">
            Fasilitas pendukung yang tersedia untuk kenyamanan seluruh tamu hotel.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
            {facilities.map((f) => (
              <div key={f.id} className="card">
                <div className="card-img">
                  <img src={f.images[0]} alt={f.name} loading="lazy" />
                </div>
                <div className="card-body" style={{ textAlign: "center" }}>
                  <h3 style={{ fontSize: "0.85rem", marginBottom: "0.75rem", letterSpacing: "0.15em" }}>{f.name}</h3>
                  <p className="card-desc" style={{ fontSize: "0.9rem" }}>{f.shortDescription}</p>
                  <Link href="/facilities" style={{
                    color: "var(--text-primary)", fontWeight: 500, fontSize: "0.7rem",
                    letterSpacing: "0.15em", textTransform: "uppercase" as const,
                    borderBottom: "1px solid var(--text-primary)", paddingBottom: "0.25rem"
                  }}>
                    Selengkapnya
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
