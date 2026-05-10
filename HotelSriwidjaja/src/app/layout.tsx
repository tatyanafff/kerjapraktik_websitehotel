import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "Hotel Sriwidjaja — Hotel Nyaman di Pusat Kota Palembang",
  description:
    "Hotel Sriwidjaja menawarkan akomodasi nyaman di Jalan Letkol Iskandar No. 31, Palembang. Kamar Standard, Superior & Deluxe dengan fasilitas lengkap. Reservasi online mudah.",
  keywords: "hotel palembang, hotel murah palembang, penginapan palembang, hotel sriwidjaja, hotel ilir timur palembang",
  openGraph: {
    title: "Hotel Sriwidjaja — Palembang",
    description: "Penginapan tradisional Palembang dengan keramahan dan kenyamanan. Hotel di pusat kota Palembang.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
