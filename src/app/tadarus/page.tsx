"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, ChartColumn, Target } from "lucide-react";

const KEY = "tadarus";
const TOTAL = 604;
const TARGET = Math.ceil(TOTAL / 30);
const kartu = "rounded-2xl border border-[#23332F] bg-[#13201D] p-5";

const format = (d: Date, opsi: Intl.DateTimeFormatOptions, lokal = "id-ID") =>
  new Intl.DateTimeFormat(lokal, { timeZone: "Asia/Jakarta", ...opsi }).format(d);

export default function Tadarus() {
  const [log, setLog] = useState<Record<string, number>>({});
  const [minggu, setMinggu] = useState<{ tgl: string; nama: string }[]>([]);

  useEffect(() => {
    setMinggu(
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() - (6 - i) * 86400000);
        return { tgl: format(d, {}, "en-CA"), nama: format(d, { weekday: "short" }) };
      }),
    );
    try {
      setLog(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
    } catch {}
  }, []);

  const hariIni = minggu[6]?.tgl ?? "";
  const dibaca = log[hariIni] ?? 0;
  const total = Object.values(log).reduce((a, b) => a + b, 0);
  const juz = Math.min(30, Math.floor(total / 20) + 1);
  const persen = Math.min(100, (total / TOTAL) * 100);
  const puncak = Math.max(TARGET, ...minggu.map((m) => log[m.tgl] ?? 0));

  function catat(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const halaman = Number(new FormData(form).get("halaman"));
    const baru = { ...log, [hariIni]: dibaca + halaman };
    setLog(baru);
    localStorage.setItem(KEY, JSON.stringify(baru));
    form.reset();
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-sm text-[#E8C77B]">Perencanaan Ramadan</p>
      <h1 className="mb-5 text-3xl font-bold">Tadarus</h1>
      <Link href="/quran" className="mb-4 flex items-center justify-center gap-2 rounded-2xl border border-[#E8C77B]/40 p-4 font-semibold text-[#E8C77B] hover:bg-[#E8C77B]/10">
        <BookOpen className="size-5" /> Baca Al-Qur’an
      </Link>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <section className={kartu}>
            <h2 className="flex items-center gap-2 font-semibold">
              <BookOpen className="size-5 text-[#E8C77B]" /> Progres Khatam
            </h2>
            <p className="my-2 text-3xl font-bold text-[#E8C77B]">Juz {juz} dari 30</p>
            <div className="h-2 rounded-full bg-[#0B1412]">
              <div className="h-2 rounded-full bg-[#E8C77B]" style={{ width: `${persen}%` }} />
            </div>
            <p className="mt-2 text-sm text-[#9BB0A9]">{total} dari {TOTAL} halaman</p>
          </section>

          <section className={kartu}>
            <h2 className="flex items-center gap-2 font-semibold">
              <Target className="size-5 text-[#34D399]" /> Target Hari Ini
            </h2>
            <p className="my-2 text-sm">{dibaca} dari {TARGET} halaman</p>
            <form onSubmit={catat} className="flex gap-2">
              <input
                type="number" name="halaman" min="1" max={TOTAL} required
                aria-label="Jumlah halaman" placeholder="Halaman"
                className="w-28 rounded-xl border border-[#23332F] bg-[#0B1412] p-3 text-sm"
              />
              <button className="flex-1 rounded-xl bg-[#34D399] text-sm font-semibold text-[#0B1412]">
                Catat Halaman
              </button>
            </form>
          </section>
        </div>

        <section className={kartu}>
          <h2 className="flex items-center gap-2 font-semibold">
            <ChartColumn className="size-5 text-[#34D399]" /> Riwayat Pekan Ini
          </h2>
          <div className="mt-4 flex h-48 gap-2">
            {minggu.map((m) => (
              <div key={m.tgl} className="flex flex-1 flex-col items-center gap-1 text-xs">
                <span>{log[m.tgl] ?? 0}</span>
                <div className="flex w-full flex-1 items-end rounded-lg bg-[#0B1412]">
                  <div
                    className={`w-full rounded-lg ${m.tgl === hariIni ? "bg-[#E8C77B]" : "bg-[#34D399]"}`}
                    style={{ height: `${((log[m.tgl] ?? 0) / puncak) * 100}%` }}
                  />
                </div>
                <span className="text-[#9BB0A9]">{m.nama}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}