"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CircleCheck } from "lucide-react";
import SusunJadwal from "@/components/SusunJadwal";

type Rutin = { id: number; judul: string; hari: string[]; mulai: string; selesai: string };
type Tugas = { id: number; judul: string; tenggat: string; durasi: number; waktu?: string };

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const KEY = "kegiatan";
const kartu = "rounded-2xl border border-[#23332F] bg-[#13201D] p-4";
const input = "mt-1 w-full rounded-xl border border-[#23332F] bg-[#0B1412] p-3 text-sm";
const kosong = "rounded-2xl border border-dashed border-[#E8C77B]/30 p-6 text-center text-sm text-[#9BB0A9]";
const tombol = "w-full rounded-xl bg-[#34D399] py-3 text-sm font-semibold text-[#0B1412]";

export default function Tambah() {
  const [data, setData] = useState<{ rutin: Rutin[]; tugas: Tugas[] }>({ rutin: [], tugas: [] });
  const [hari, setHari] = useState<string[]>([]);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    try {
      const simpanan = localStorage.getItem(KEY);
      if (simpanan) setData(JSON.parse(simpanan));
    } catch {}
  }, []);

  const simpan = (baru: typeof data) => {
    setData(baru);
    localStorage.setItem(KEY, JSON.stringify(baru));
  };

  function tambahRutin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const mulai = String(f.get("mulai"));
    const selesai = String(f.get("selesai"));
    if (hari.length === 0) return setPesan("Pilih minimal satu hari.");
    if (selesai <= mulai) return setPesan("Jam selesai harus setelah jam mulai.");
    simpan({ ...data, rutin: [...data.rutin, { id: Date.now(), judul: String(f.get("judul")), hari, mulai, selesai }] });
    setHari([]);
    setPesan("");
    form.reset();
  }

  function tambahTugas(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    simpan({ ...data, tugas: [...data.tugas, { id: Date.now(), judul: String(f.get("judul")), tenggat: String(f.get("tenggat")), durasi: Number(f.get("durasi")), waktu: String(f.get("waktu")) }] });
    form.reset();
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-sm text-[#E8C77B]">Perencanaan Ramadan</p>
      <h1 className="text-3xl font-bold">Tambah Kegiatan</h1>
      <p className="mb-5 text-sm text-[#9BB0A9]">Masukkan jadwal rutin dan tugasmu.</p>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-4">
          <form onSubmit={tambahRutin} className={`${kartu} space-y-3`}>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#34D399]/15 text-[#34D399]">
                <CalendarClock className="size-5" />
              </span>
              <h2 className="flex-1 text-lg font-semibold">Kegiatan Rutin</h2>
              <span className="rounded-full bg-[#34D399]/10 px-3 py-1 text-xs text-[#34D399]">Kuliah / Kerja</span>
            </div>
            <label className="block text-sm">
              Judul kegiatan
              <input name="judul" required placeholder="Contoh: Kuliah Metode Penelitian" className={input} />
            </label>
            <div className="flex flex-wrap gap-2">
              {HARI.map((h) => (
                <button
                  type="button"
                  key={h}
                  aria-pressed={hari.includes(h)}
                  onClick={() => setHari((s) => (s.includes(h) ? s.filter((x) => x !== h) : [...s, h]))}
                  className={`rounded-full px-3 py-1 text-sm ${hari.includes(h) ? "bg-[#34D399] text-[#0B1412]" : "bg-[#0B1412] text-[#9BB0A9]"}`}
                >
                  {h}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label>Jam mulai<input type="time" name="mulai" required className={input} /></label>
              <label>Jam selesai<input type="time" name="selesai" required className={input} /></label>
            </div>
            {pesan && <p role="alert" className="text-sm text-[#E8C77B]">{pesan}</p>}
            <button className={tombol}>Simpan Kegiatan</button>
          </form>

          <form onSubmit={tambahTugas} className={`${kartu} space-y-3`}>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#E8C77B]/15 text-[#E8C77B]">
                <CircleCheck className="size-5" />
              </span>
              <h2 className="flex-1 text-lg font-semibold">Tugas & Target</h2>
              <span className="rounded-full bg-[#E8C77B]/10 px-3 py-1 text-xs text-[#E8C77B]">Fleksibel</span>
            </div>
            <label className="block text-sm">
              Judul tugas
              <input name="judul" required placeholder="Contoh: Revisi laporan magang" className={input} />
            </label>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label>Tenggat<input type="date" name="tenggat" required className={input} /></label>
              <label>
                Durasi
                <select name="durasi" defaultValue="90" className={input}>
                  {[30, 60, 90, 120].map((d) => (
                    <option key={d} value={d}>{d} menit</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block text-sm">
              Waktu favorit
              <select name="waktu" defaultValue="bebas" className={input}>
                <option value="bebas">Bebas</option>
                <option value="pagi">Pagi (05.00–11.00)</option>
                <option value="siang">Siang (11.00–15.00)</option>
                <option value="sore">Sore (15.00–18.00)</option>
                <option value="malam">Malam (18.00–22.00)</option>
              </select>
            </label>
            <button className={tombol}>Simpan Tugas</button>
          </form>

          <SusunJadwal />
        </div>

        <div className="space-y-2">
          <h2 className="font-semibold">Kegiatan Rutin Tersimpan</h2>
          {data.rutin.length === 0 && <p className={kosong}><CalendarClock className="mx-auto mb-2 size-7 text-[#34D399]" />Belum ada kegiatan rutin.</p>}
          {data.rutin.map((r) => (
            <div key={r.id} className={`${kartu} flex justify-between gap-3 text-sm`}>
              <div>
                <p className="font-medium">{r.judul}</p>
                <p className="text-[#9BB0A9]">{r.hari.join(", ")} | {r.mulai}–{r.selesai}</p>
              </div>
              <button onClick={() => simpan({ ...data, rutin: data.rutin.filter((x) => x.id !== r.id) })} className="text-[#E8C77B]">Hapus</button>
            </div>
          ))}

          <h2 className="pt-3 font-semibold">Tugas Tersimpan</h2>
          {data.tugas.length === 0 && <p className={kosong}><CircleCheck className="mx-auto mb-2 size-7 text-[#E8C77B]" />Belum ada tugas.</p>}
          {data.tugas.map((t) => (
            <div key={t.id} className={`${kartu} flex justify-between gap-3 text-sm`}>
              <div>
                <p className="font-medium">{t.judul}</p>
                <p className="text-[#9BB0A9]">Tenggat {t.tenggat} | {t.durasi} menit | {t.waktu ?? "bebas"}</p>
              </div>
              <button onClick={() => simpan({ ...data, tugas: data.tugas.filter((x) => x.id !== t.id) })} className="text-[#E8C77B]">Hapus</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}