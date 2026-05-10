"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfilPage() {
  const router = useRouter();
  useEffect(() => { router.replace("/profil/edit"); }, [router]);
  return null;
}
