"use client";

import { useRouter } from "next/navigation";
import { KOTA } from "@/components/kota";

export default function PilihKota({ aktif }: { aktif: string }) {
  const router = useRouter();

  return (
    <select
      aria-label="Pilih kota"
      value={aktif}
      onChange={(e) => {
        document.cookie = `kota=${encodeURIComponent(e.target.value)}; path=/; max-age=31536000`;
        router.refresh();
      }}
      className="rounded-full border border-[#E8C77B]/40 bg-[#13201D] px-3 py-2 text-sm text-[#E8C77B]"
    >
      {Object.keys(KOTA).map((k) => (
        <option key={k}>{k}</option>
      ))}
    </select>
  );
}