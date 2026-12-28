"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export default function SusunJadwal() {
  const router = useRouter();
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState("");

  const [besok, setBesok] = useState(false);

  async function susun() {
    setProses(true);
    setPesan("");
    try {
      const data = JSON.parse(localStorage.getItem("kegiatan") ?? '{"rutin":[],"tugas":[]}');
      const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(Date.now() + (besok ? 86400000 : 0));
      const hari = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][new Date(`${iso}T00:00:00Z`).getUTCDay()];
      const res = await fetch("/api/susun", {
        method: "POST",
        body: JSON.stringify({
          besok,
          rutin: data.rutin.filter((r: { hari: string[] }) => r.hari.includes(hari)),
          tugas: data.tugas.filter((t: { tenggat: string }) => t.tenggat >= iso),
        }),
      });
      const hasil = await res.json();
      if (!res.ok) throw new Error(hasil.error);
      localStorage.setItem(`susunan-${hasil.tanggal}`, JSON.stringify(hasil));
      router.push(besok ? "/hari-ini?tab=besok" : "/hari-ini");
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal menyusun jadwal.");
      setProses(false);
    }
  }

  return (
    <div>
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={besok} onChange={(e) => setBesok(e.target.checked)} className="size-4 accent-[#34D399]" />
        Susun untuk besok
      </label>
      <button
        onClick={susun}
        disabled={proses}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#34D399] to-[#2BB583] py-4 font-semibold text-[#0B1412] shadow-lg shadow-[#34D399]/20 disabled:opacity-60"
      >
        <Sparkles className="size-5" />
        {proses ? "Menyusun..." : "Susun Jadwal"}
      </button>
      {pesan && <p role="alert" className="mt-2 text-center text-sm text-[#E8C77B]">{pesan}</p>}
    </div>
  );
}