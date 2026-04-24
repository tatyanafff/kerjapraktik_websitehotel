"use client";
import { useState, useEffect } from "react";

const images = [
  "/hero.jpg",
  "/foto1.jpg",
  "/foto2.png",
  "/foto3.png",
  "/foto4.png"
];

export default function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4000); // 4 seconds per slide
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hero-slider">
      {images.map((src, index) => (
        <img
          key={src}
          src={src}
          alt={`Hotel Sriwidjaja - Slide ${index + 1}`}
          className={`hero-slide ${index === currentIndex ? "active" : ""}`}
        />
      ))}
    </div>
  );
}
