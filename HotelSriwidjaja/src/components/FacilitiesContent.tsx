"use client";

import { useState } from "react";
import type { Facility } from "@/types";

function FacilityBlock({ f, reverse }: { f: Facility; reverse: boolean }) {
  const [imgIdx, setImgIdx] = useState(0);

  return (
    <div
      className="facility-card"
      style={{ flexDirection: reverse ? "row-reverse" : "row" }}
    >

      <div style={{ flex: 1, minWidth: 280 }}>
        <div style={{ position: "relative", borderRadius: "var(--radius)", overflow: "hidden", height: 300 }}>
          <img
            src={f.images[imgIdx]}
            alt={`${f.name} foto ${imgIdx + 1}`}
            loading="lazy"
            style={{ width: "100%", height: "100%", objectFit: "cover", transition: "opacity 0.4s ease" }}
          />
          {f.images.length > 1 && (
            <>

              <button
                onClick={() => setImgIdx((prev) => (prev === 0 ? f.images.length - 1 : prev - 1))}
                aria-label="Foto sebelumnya"
                style={{
                  position: "absolute",
                  left: "0.5rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "rgba(0, 0, 0, 0.4)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: "1.2rem",
                  transition: "background 0.2s",
                  zIndex: 2,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0, 0, 0, 0.7)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(0, 0, 0, 0.4)")}
              >
                &#10094;
              </button>

              <button
                onClick={() => setImgIdx((prev) => (prev === f.images.length - 1 ? 0 : prev + 1))}
                aria-label="Foto berikutnya"
                style={{
                  position: "absolute",
                  right: "0.5rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "rgba(0, 0, 0, 0.4)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: "1.2rem",
                  transition: "background 0.2s",
                  zIndex: 2,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0, 0, 0, 0.7)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(0, 0, 0, 0.4)")}
              >
                &#10095;
              </button>

              <div style={{
                position: "absolute",
                bottom: "0.75rem",
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                gap: "0.4rem",
                zIndex: 2,
              }}>
                {f.images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    aria-label={`Foto ${i + 1}`}
                    style={{
                      width: i === imgIdx ? 20 : 8,
                      height: 8,
                      borderRadius: 4,
                      border: "none",
                      background: i === imgIdx ? "#FFFFFF" : "rgba(255,255,255,0.5)",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <h2 style={{ marginBottom: "0.75rem" }}>{f.name}</h2>
        <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: "1.25rem", fontStyle: "italic" }}>
          {f.description}
        </p>
        <ul className="facility-features">
          {f.features.map((feat) => (
            <li key={feat}>✓ {feat}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface FacilitiesContentProps {
  facilities: Facility[];
}

export default function FacilitiesContent({ facilities }: FacilitiesContentProps) {
  return (
    <section className="section">
      <div className="container">
        <div className="gold-line" />
        <h2 className="section-title">Fasilitas Umum</h2>
        <p className="section-subtitle">
          Fasilitas pendukung yang tersedia untuk kenyamanan seluruh tamu hotel.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          {facilities.map((f, i) => (
            <FacilityBlock key={f.id} f={f} reverse={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
