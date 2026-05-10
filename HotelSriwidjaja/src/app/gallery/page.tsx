import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Galeri Foto — Hotel Sriwidjaja Palembang",
  description: "Lihat koleksi foto Hotel Sriwidjaja Palembang — kamar, fasilitas, dan suasana hotel.",
};

const galleryImages = [
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.51 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.53 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.53 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.54 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.54 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.55 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.59 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.51.59 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.00 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.00 PM (2).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.00 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.01 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.01 PM (2).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.01 PM (3).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.01 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.02 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.03 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.03 PM (2).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.03 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.04 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.04 PM.jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.05 PM (1).jpeg", title: "Hotel Sriwidjaja" },
  { url: "/isigaleri/WhatsApp Image 2026-04-24 at 6.52.05 PM.jpeg", title: "Hotel Sriwidjaja" },
];

export default function GalleryPage() {
  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb" style={{ visibility: "hidden" }}><span>Beranda</span></div>
          <h1>Galeri Foto</h1>
          <p>Melihat lebih dekat suasana Hotel Sriwidjaja</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="gallery-grid">
            {galleryImages.map((image, index) => (
              <div key={index} className="gallery-item">
                <img
                  src={image.url}
                  alt={`${image.title} ${index + 1}`}
                  loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
