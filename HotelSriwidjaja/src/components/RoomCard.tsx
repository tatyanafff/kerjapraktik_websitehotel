import Link from "next/link";
import type { Room } from "@/types";
import { formatRupiah } from "@/lib/utils";

export default function RoomCard({ room }: { room: Room }) {
  return (
    <div className="card">
      <div className="card-img">
        <img src={room.images[0]} alt={room.name} loading="lazy" />
        <div style={{ position: "absolute", top: 16, left: 16 }}>
          <span className="card-category">{room.category}</span>
        </div>
      </div>
      <div className="card-body">
        <h3 className="card-title">{room.name}</h3>
        <p className="card-desc">{room.shortDescription}</p>
        <div className="card-amenities">
          {room.amenities.slice(0, 4).map((a) => (
            <span key={a} className="card-amenity">{a}</span>
          ))}
          {room.amenities.length > 4 && (
            <span className="card-amenity">+{room.amenities.length - 4}</span>
          )}
        </div>
        <div className="card-footer">
          <div className="card-price">
            {formatRupiah(room.price)} <span>/ malam</span>
          </div>
          <Link href={`/rooms/${room.slug}`} className="btn btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
            Detail
          </Link>
        </div>
      </div>
    </div>
  );
}
