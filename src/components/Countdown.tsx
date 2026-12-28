"use client";

import { useEffect, useState } from "react";

export default function Countdown({ target, jam, zona }: { target: string; jam: string; zona: string }) {
  const [sisa, setSisa] = useState<number | null>(null);

  useEffect(() => {
    const hitung = () =>
      setSisa(Math.max(0, new Date(target).getTime() - Date.now()));
    hitung();
    const id = setInterval(hitung, 1000);
    return () => clearInterval(id);
  }, [target]);

  const teks =
    sisa === null
      ? "--:--:--"
      : [sisa / 3600000, (sisa / 60000) % 60, (sisa / 1000) % 60]
          .map((n) => String(Math.floor(n)).padStart(2, "0"))
          .join(":");

  return (
    <section className="relative overflow-hidden rounded-t-[7rem] rounded-b-2xl border border-[#E8C77B]/40 bg-gradient-to-b from-[#1C3A30] to-[#13201D] px-4 pt-8 pb-5 text-center">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mb-2 size-10 fill-[#E8C77B]">
        <path d="M21 14.5A9 9 0 1 1 9.5 3a7.5 7.5 0 0 0 11.5 11.5Z" />
      </svg>
      <h2 className="font-semibold">Menuju Maghrib</h2>
      <p className="my-2 text-5xl font-bold tabular-nums text-[#E8C77B]">{teks}</p>
      <p className="text-sm text-[#9BB0A9]">
        {sisa === 0 ? "Sudah masuk waktu Maghrib." : `Maghrib pukul ${jam} ${zona}`}
      </p>
    </section>
  );
}