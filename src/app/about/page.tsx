import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang Kami — Hotel Sriwidjaja Palembang",
  description: "Sejarah, visi, dan misi Hotel Sriwidjaja di pusat kota Palembang. Penginapan sederhana, nyaman, dan fungsional.",
};

export default function AboutPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb" style={{ visibility: "hidden" }}><span>Beranda</span></div>
          <h1>Tentang Hotel Sriwidjaja</h1>
          <p>Cerita kami, dari Palembang untuk dunia</p>
        </div>
      </section>

      {/* History */}
      <section className="section">
        <div className="container">
          <div className="about-grid">
            <div>
              <div className="gold-line" style={{ margin: "0 0 1rem" }} />
              <h2>Sejarah Kami</h2>
              <p style={{ color: "var(--text-secondary)", marginTop: "1rem", lineHeight: 1.8 }}>
                Hotel Sriwidjaja berlokasi di Jalan Letkol Iskandar No. 31, Palembang, dengan akses
                yang strategis di kawasan pusat kota. Nama &ldquo;Sriwidjaja&rdquo; diambil dari Kerajaan Sriwijaya
                sebagai representasi nilai sejarah dan identitas budaya Palembang.
              </p>
              <p style={{ color: "var(--text-secondary)", marginTop: "1rem", lineHeight: 1.8 }}>
                Hotel ini menyediakan akomodasi yang sederhana, nyaman, dan terjangkau bagi tamu yang
                membutuhkan tempat menginap yang fungsional di tengah kota. Dengan mengutamakan keramahan
                khas Sumatera Selatan, Hotel Sriwidjaja berkomitmen memberikan pelayanan yang konsisten
                dan bersahaja kepada setiap tamu.
              </p>
            </div>
            <div className="about-img">
              <img
                src="/sjrkm.jpeg"
                alt="Hotel Sriwidjaja"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="gold-line" />
          <h2 className="section-title">Visi &amp; Misi</h2>
          <div className="vision-mission">
            <div className="vm-card">
              <h3 style={{ marginBottom: "0.75rem", color: "var(--accent)" }}>Visi</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>
                Menjadi hotel pilihan di Palembang yang dikenal dengan keramahan khas Sumatera Selatan,
                suasana sederhana yang nyaman, serta pelayanan yang ramah dan konsisten bagi setiap tamu.
              </p>
            </div>
            <div className="vm-card">
              <h3 style={{ marginBottom: "0.75rem", color: "var(--accent)" }}>Misi</h3>
              <ul style={{ color: "var(--text-secondary)", lineHeight: 2, paddingLeft: "1.2rem" }}>
                <li>Menyediakan akomodasi yang bersih, nyaman, dan terjangkau</li>
                <li>Memberikan pelayanan ramah dengan mengedepankan nilai budaya Palembang</li>
                <li>Menjaga kualitas fasilitas agar tetap layak dan fungsional bagi tamu</li>
                <li>Membangun tim kerja yang disiplin dan berkomitmen dalam melayani tamu</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
