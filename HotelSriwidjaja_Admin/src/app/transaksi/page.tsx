"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { getAllBookings, updateBookingStatus, type Booking } from "@/lib/db";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  kasir: "Bayar di Kasir",
  qris_bca: "QRIS BCA",
  qris_umum: "QRIS Umum",
};

export default function TransaksiPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await getAllBookings();
      setBookings(data);
    } catch {
      setLoadError("Gagal mengambil data transaksi.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleConfirm = async (id: string) => {
    setConfirmingId(id);
    await updateBookingStatus(id, undefined, "confirmed");
    await load();
    setConfirmingId(null);
  };

  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === "confirmed")
    .reduce((s, b) => s + b.totalPrice, 0);

  return (
    <AdminLayout>
      <div className="p-12">

        <div className="mb-12 border-b border-slate-200 pb-8">
          <h1 className="text-3xl font-light text-[#1A1A1A] tracking-[0.1em] uppercase">Riwayat Transaksi</h1>
          <p className="text-[13px] text-slate-500 mt-2 font-serif italic">
            Catatan pembayaran dan uang masuk
          </p>
        </div>

        {loadError && (
          <div className="mb-8 p-6 border border-red-100 bg-red-50 text-[13px] text-red-800 uppercase tracking-widest text-center">
            {loadError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white border border-slate-200 p-8">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium mb-1">Total Nota</div>
            <div className="text-2xl font-light text-[#1A1A1A]">{bookings.length}</div>
          </div>
          <div className="bg-white border border-slate-200 p-8">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium mb-1">Telah Lunas</div>
            <div className="text-2xl font-light text-[#1b3a2a]">
              {bookings.filter((b) => b.paymentStatus === "confirmed").length}
            </div>
          </div>
          <div className="bg-white border border-slate-200 p-8">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium mb-1">Masih Menunggu</div>
            <div className="text-2xl font-light text-[#8B7355]">
              {bookings.filter((b) => b.paymentStatus === "pending").length}
            </div>
          </div>
          <div className="bg-white border border-slate-200 p-8 bg-slate-50">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium mb-1">Total Uang</div>
            <div className="text-xl font-bold text-[#1b3a2a]">
              Rp {totalRevenue.toLocaleString("id-ID")}
            </div>
          </div>
        </div>

        {fetching ? (
          <div className="text-[13px] text-slate-400 uppercase tracking-widest italic font-serif">Memuat...</div>
        ) : bookings.length === 0 ? (
          <div className="bg-white border border-slate-200 p-20 text-center">
            <div className="text-slate-400 text-[13px] uppercase tracking-[0.2em] font-serif italic">Belum ada transaksi.</div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">ID</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Nama Tamu</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Kamar</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Metode</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Jumlah</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Tanggal</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-serif">
                  {bookings.map((b) => (
                    <tr key={b.id} id={`transaksi-row-${b.id}`} className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-5 text-[12px] text-slate-400 uppercase tracking-tighter">{b.id}</td>
                      <td className="px-8 py-5 font-sans">
                        <div className="text-[14px] text-slate-800 font-medium uppercase tracking-tight">{b.guestName}</div>
                        <div className="text-[11px] text-slate-400">{b.guestPhone}</div>
                      </td>
                      <td className="px-8 py-5 text-[14px] text-slate-600 italic">{b.roomName}</td>
                      <td className="px-8 py-5 text-[12px] text-slate-600 uppercase tracking-wide">
                        {PAYMENT_METHOD_LABEL[b.paymentMethod] || b.paymentMethod}
                      </td>
                      <td className="px-8 py-5 font-sans text-[15px] font-bold text-slate-800">
                        Rp {b.totalPrice.toLocaleString("id-ID")}
                      </td>
                      <td className="px-8 py-5 text-slate-500 text-[13px] uppercase tracking-tighter italic font-sans">
                        {new Date(b.createdAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-8 py-5">
                        {b.paymentStatus === "confirmed" ? (
                          <span className="text-[9px] font-bold uppercase tracking-widest text-[#1b3a2a]">
                            LUNAS
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold uppercase tracking-widest text-[#8B7355]">
                            PENDING
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-5">
                        {b.paymentStatus === "pending" ? (
                          <button
                            id={`btn-konfirmasi-${b.id}`}
                            onClick={() => handleConfirm(b.id)}
                            disabled={confirmingId === b.id}
                            className="text-[9px] font-bold uppercase tracking-[0.2em] px-4 py-2 border border-[#1b3a2a] text-[#1b3a2a] hover:bg-[#1b3a2a] hover:text-white transition-all disabled:opacity-50"
                          >
                            {confirmingId === b.id ? "Proses..." : "Konfirmasi"}
                          </button>
                        ) : (
                          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-300">
                            SELESAI
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
