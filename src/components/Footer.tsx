import Link from "next/link";
import { hotelInfo } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img src="/logosri.png" alt="Hotel Sriwidjaja" />
            </div>
            <p style={{ fontSize: "0.9rem", marginBottom: "1rem", maxWidth: 320 }}>
              {hotelInfo.tagline}. Terletak strategis di pusat kota Palembang,
              menawarkan pengalaman menginap yang tak terlupakan.
            </p>
          </div>
          <div>
            <h4>Jam Operasional</h4>
            <ul>
              <li>Front Desk: {hotelInfo.operatingHours.frontDesk}</li>
              <li>Room Service: {hotelInfo.operatingHours.roomService}</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          Hotel Sriwidjaja
        </div>
      </div>
    </footer>
  );
}
