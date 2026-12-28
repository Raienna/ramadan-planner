"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, CalendarClock, Check, CircleCheck, HandCoins, Moon, Sun, Sunrise, Sunset, Utensils, type LucideIcon } from "lucide-react";

type Item = { id: string; jam: string; judul: string; ket: string; Icon: LucideIcon; milik?: boolean };
type Rutin = { id: number; judul: string; hari: string[]; mulai: string; selesai: string };
type Tugas = { id: number; judul: string; tenggat: string; durasi: number };
type Blok = { id: string; mulai: string; selesai: string };
type Jadwal = Record<string, string>;

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const geser = (jam: string, menit: number) => {
  const [h, m] = jam.slice(0, 5).split(":").map(Number);
  const t = h * 60 + m + menit;
  return [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

export default function Linimasa({ jadwal, jadwalBesok }: { jadwal: Jadwal; jadwalBesok: Jadwal }) {
  const [besok, setBesok] = useState(useSearchParams().get("tab") === "besok");
  const [data, setData] = useState<{ milik: Item[]; blok: Blok[]; selesai: string[]; kunci: string }>({ milik: [], blok: [], selesai: [], kunci: "" });

  useEffect(() => {
    const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(Date.now() + (besok ? 86400000 : 0));
    const hari = HARI[new Date(`${iso}T00:00:00Z`).getUTCDay()];
    try {
      const k = JSON.parse(localStorage.getItem("kegiatan") ?? '{"rutin":[],"tugas":[]}');
      setData({
        kunci: `selesai-${iso}`,
        blok: JSON.parse(localStorage.getItem(`susunan-${iso}`) ?? "null")?.blok ?? [],
        selesai: JSON.parse(localStorage.getItem(`selesai-${iso}`) ?? "[]"),
        milik: [
          ...(k.rutin as Rutin[])
            .filter((r) => r.hari.includes(hari))
            .map((r) => ({ id: `r${r.id}`, jam: r.mulai, judul: r.judul, ket: `Rutin, sampai ${r.selesai}`, Icon: CalendarClock, milik: true })),
          ...(k.tugas as Tugas[])
            .filter((t) => t.tenggat >= iso)
            .map((t) => ({ id: `t${t.id}`, jam: "", judul: t.judul, ket: `Tugas, ${t.durasi} menit`, Icon: CircleCheck, milik: true })),
        ],
      });
    } catch {}
  }, [besok]);

  const j = besok ? jadwalBesok : jadwal;
  const ibadah: Item[] = [
    { id: "sahur", jam: geser(j.Imsak, -40), judul: "Sahur & niat puasa", ket: "Sebelum imsak", Icon: Utensils },
    { id: "subuh", jam: geser(j.Fajr, 0), judul: "Shalat Subuh & dzikir pagi", ket: "Ibadah", Icon: Sunrise },
    { id: "sedekah", jam: geser(j.Fajr, 30), judul: "Sedekah Subuh", ket: "Amalan", Icon: HandCoins },
    { id: "duha", jam: geser(j.Sunrise, 20), judul: "Shalat Duha", ket: "Sunnah", Icon: Sun },
    { id: "dzuhur", jam: geser(j.Dhuhr, 0), judul: "Shalat Dzuhur", ket: "Ibadah", Icon: Sun },
    { id: "ashar", jam: geser(j.Asr, 0), judul: "Shalat Ashar & dzikir petang", ket: "Ibadah", Icon: Sunset },
    { id: "maghrib", jam: geser(j.Maghrib, 0), judul: "Berbuka & shalat Maghrib", ket: "Ibadah", Icon: Sunset },
    { id: "isya", jam: geser(j.Isha, 0), judul: "Shalat Isya & Tarawih", ket: "Ibadah", Icon: Moon },
    { id: "tadarus", jam: geser(j.Isha, 90), judul: "Tadarus", ket: "Target harian", Icon: BookOpen },
  ];

  const semua = [...ibadah, ...data.milik]
    .map((a) => {
      const b = data.blok.find((x) => x.id === a.id);
      return b ? { ...a, jam: b.mulai, ket: `${a.ket}, terjadwal sampai ${b.selesai}` } : a;
    })
    .sort((a, b) => (a.jam || "99").localeCompare(b.jam || "99"));

  const jumlah = semua.filter((a) => data.selesai.includes(a.id)).length;

  const toggle = (id: string) => {
    const selesai = data.selesai.includes(id) ? data.selesai.filter((x) => x !== id) : [...data.selesai, id];
    setData({ ...data, selesai });
    localStorage.setItem(data.kunci, JSON.stringify(selesai));
  };

  return (
    <section>
      <div className="mb-4 flex rounded-full border border-[#E8C77B]/30 bg-[#0B1412] p-1">
        {[false, true].map((v) => (
          <button
            key={String(v)}
            aria-pressed={besok === v}
            onClick={() => setBesok(v)}
            className={`flex-1 rounded-full py-2 text-sm font-semibold ${besok === v ? "bg-[#E8C77B] text-[#0B1412]" : "text-[#9BB0A9]"}`}
          >
            {v ? "Besok" : "Hari Ini"}
          </button>
        ))}
      </div>

      {!besok && (
        <div className="mb-4">
          <p className="mb-1 text-sm text-[#9BB0A9]">{jumlah} dari {semua.length} selesai</p>
          <div className="h-1.5 rounded-full bg-[#13201D]">
            <div className="h-1.5 rounded-full bg-[#34D399] transition-all" style={{ width: `${(jumlah / semua.length) * 100}%` }} />
          </div>
        </div>
      )}

      <ol className="relative space-y-3 before:absolute before:inset-y-4 before:left-5 before:w-px before:bg-[#E8C77B]/25">
        {semua.map((a) => {
          const done = !besok && data.selesai.includes(a.id);
          return (
            <li key={a.id} className="relative flex items-center gap-3">
              <span className={`z-10 grid size-10 shrink-0 place-items-center rounded-full border ${done ? "border-[#34D399] bg-[#34D399] text-[#0B1412]" : a.milik ? "border-[#34D399] bg-[#0B1412] text-[#34D399]" : "border-[#E8C77B]/50 bg-[#0B1412] text-[#E8C77B]"}`}>
                {done ? <Check className="size-5" /> : <a.Icon className="size-5" />}
              </span>
              <label className={`flex flex-1 items-center gap-3 rounded-2xl border border-[#23332F] bg-[#13201D] p-3 ${besok ? "" : "cursor-pointer"}`}>
                <span className="flex-1">
                  <span className={`block text-sm font-semibold ${done ? "text-[#9BB0A9] line-through" : ""}`}>{a.judul}</span>
                  <span className="block text-xs text-[#9BB0A9]">{a.ket}</span>
                </span>
                <span className="rounded-full bg-[#0B1412] px-2 py-1 font-mono text-xs">{a.jam || "Fleksibel"}</span>
                {!besok && <input type="checkbox" checked={done} onChange={() => toggle(a.id)} className="size-4 accent-[#34D399]" />}
              </label>
            </li>
          );
        })}
      </ol>
    </section>
  );
}