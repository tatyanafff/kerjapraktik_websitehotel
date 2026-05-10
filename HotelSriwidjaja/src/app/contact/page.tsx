import { hotelInfo } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kontak — Hotel Sriwidjaja Palembang",
  description: "Hubungi Hotel Sriwidjaja Palembang. Telepon, WhatsApp, atau kunjungi kami di Jalan Letkol Iskandar No. 31, Ilir Timur I.",
};

export default function ContactPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb" style={{ visibility: "hidden" }}><span>Beranda</span></div>
          <h1>Hubungi Kami</h1>
          <p>Kami siap membantu Anda</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ maxWidth: "600px", margin: "0 auto", textAlign: "center" }}>
            <div>
              <h2 style={{ marginBottom: "2rem" }}>Informasi Kontak</h2>
              <div className="contact-info-item" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
                <div className="contact-icon">A</div>
                <div>
                  <h4 style={{ marginBottom: "0.25rem" }}>Alamat</h4>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>{hotelInfo.address}</p>
                </div>
              </div>
              <div className="contact-info-item" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
                <div className="contact-icon">T</div>
                <div>
                  <h4 style={{ marginBottom: "0.25rem" }}>Telepon</h4>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>{hotelInfo.phone}</p>
                </div>
              </div>

              <div className="contact-info-item" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
                <div className="contact-icon">H</div>
                <div>
                  <h4 style={{ marginBottom: "0.25rem" }}>Jam Operasional</h4>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                    Front Desk: {hotelInfo.operatingHours.frontDesk}<br />
                    Restoran: {hotelInfo.operatingHours.restaurant}
                  </p>
                </div>
              </div>

              <a
                href={`https://wa.me/${hotelInfo.whatsapp}?text=Halo, saya ingin bertanya tentang reservasi di Hotel Sriwidjaja.`}
                className="whatsapp-btn"
                style={{ display: "inline-block", marginBottom: "2rem" }}
                target="_blank"
                rel="noopener"
              >
                Chat via WhatsApp
              </a>

              <div className="map-container" style={{ position: "relative" }}>
                <iframe
                  src={hotelInfo.mapEmbedUrl}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Lokasi Hotel Sriwidjaja"
                />
                <a 
                  href={hotelInfo.mapLinkUrl}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-secondary"
                  style={{ display: "block", marginTop: "1rem", textAlign: "center", width: "100%", borderColor: "var(--border)" }}
                >
                  Buka di Google Maps
                </a>
              </div>
            </div>
            </div>
        </div>
      </section>
    </>
  );
}
