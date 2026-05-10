"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getTodayString, getTomorrowString } from "@/lib/utils";

export default function BookingWidget({ variant = "inline" }: { variant?: "inline" | "floating" }) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(getTodayString());
  const [checkOut, setCheckOut] = useState(getTomorrowString());
  const [roomType, setRoomType] = useState("standard-fan-double");

  const handleSearch = () => {
    router.push(`/reservations?checkIn=${checkIn}&checkOut=${checkOut}&room=${roomType}`);
  };

  return (
    <div className={`booking-widget ${variant === "floating" ? "floating" : ""}`}>
      <div className="booking-field">
        <label>Check-in</label>
        <input type="date" value={checkIn} min={getTodayString()} onChange={(e) => setCheckIn(e.target.value)} />
      </div>
      <div className="booking-field">
        <label>Check-out</label>
        <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} />
      </div>
      <div className="booking-field">
        <label>Tipe Kamar</label>
        <select value={roomType} onChange={(e) => setRoomType(e.target.value)}>
          <option value="standard-fan-double">Standard Fan Double</option>
          <option value="medium-double">Medium Double</option>
          <option value="executive-double">Executive Double</option>
          <option value="family-ac">Family AC</option>
        </select>
      </div>
      <button className="btn btn-primary" onClick={handleSearch}>
        Cek Ketersediaan
      </button>
    </div>
  );
}
