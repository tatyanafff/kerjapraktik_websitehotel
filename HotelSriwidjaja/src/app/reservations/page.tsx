import BookingForm from "@/components/BookingForm";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Reservasi — Hotel Sriwidjaja Palembang",
  description: "Pesan kamar Hotel Sriwidjaja secara online. Proses reservasi mudah dan cepat dengan berbagai metode pembayaran.",
};

export default function ReservationsPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb" style={{ visibility: "hidden" }}><span>Beranda</span></div>
          <h1>Reservasi Online</h1>
          <p>Pesan kamar Anda dalam 3 langkah mudah</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Suspense fallback={<div style={{ textAlign: "center", padding: "2rem" }}>Memuat...</div>}>
            <BookingForm />
          </Suspense>
        </div>
      </section>
    </>
  );
}
