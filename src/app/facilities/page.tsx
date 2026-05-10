import { facilities } from "@/lib/data";
import type { Metadata } from "next";
import FacilitiesContent from "@/components/FacilitiesContent";

export const metadata: Metadata = {
  title: "Fasilitas — Hotel Sriwidjaja Palembang",
  description:
    "Fasilitas umum Hotel Sriwidjaja: Ruang Tunggu, Kantin, dan Mushollah — tersedia untuk kenyamanan seluruh tamu.",
};

export default function FacilitiesPage() {
  return (
    <>
      {/* Page Header */}
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb" style={{ visibility: "hidden" }}><span>Beranda</span></div>
          <h1>Fasilitas Kami</h1>
          <p>Fasilitas pendukung yang tersedia di Hotel Sriwidjaja</p>
        </div>
      </section>

      <FacilitiesContent facilities={facilities} />
    </>
  );
}

