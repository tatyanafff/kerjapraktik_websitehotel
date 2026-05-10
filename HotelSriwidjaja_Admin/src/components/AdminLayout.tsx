"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth";
import Sidebar from "@/components/Sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { admin, loading } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !admin) {
      router.replace("/login");
    }
  }, [admin, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3F0]">
        <div className="text-slate-400 text-[13px] uppercase tracking-widest italic font-serif">Loading portal...</div>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="flex min-h-screen bg-[#F5F3F0]">
      <Sidebar />
      <main className="flex-1 ml-[260px] min-h-screen overflow-auto">
        {children}
      </main>
    </div>
  );
}
