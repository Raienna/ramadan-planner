import { cookies } from "next/headers";
import { KOTA } from "@/components/kota";

type Blok = { id: string; mulai: string; selesai: string };

const menit = (j: string) => Number(j.slice(0, 2)) * 60 + Number(j.slice(3, 5));
const WAKTU: Record<string, number[]> = { pagi: [300, 660], siang: [660, 900], sore: [900, 1080], malam: [1080, 1320] };
const cocok = (waktu: string, a: number, z: number) => !WAKTU[waktu] || (a >= WAKTU[waktu][0] && z <= WAKTU[waktu][1]);
const gagal = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return gagal("GEMINI_API_KEY belum diisi di .env.local", 500);

  const { rutin = [], tugas = [], besok = false } = await req.json();
  if (!tugas.length) return gagal("Tambahkan minimal satu tugas dulu.");

  const pilihan = (await cookies()).get("kota")?.value ?? "";
  const kota = pilihan in KOTA ? pilihan : "Jakarta";
  const { zona } = KOTA[kota];
  const now = new Date();
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(now.getTime() + (besok ? 86400000 : 0));
  const sekarang = new Intl.DateTimeFormat("en-GB", { timeZone: zona, hour: "2-digit", minute: "2-digit" }).format(now);

  const res = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${iso.split("-").reverse().join("-")}?city=${kota}&country=Indonesia&method=20`,
  );
  if (!res.ok) return gagal("Gagal mengambil jadwal sholat.", 502);
  const t = (await res.json()).data.timings;

  // Waktu yang tidak boleh ditempati: [mulai, selesai] dalam menit
  const sibuk = [
    [0, besok ? 0 : menit(sekarang)],
    [0, menit(t.Fajr) + 30],
    [menit(t.Dhuhr), menit(t.Dhuhr) + 30],
    [menit(t.Asr), menit(t.Asr) + 30],
    [menit(t.Maghrib) - 15, menit(t.Maghrib) + 45],
    [menit(t.Isha), menit(t.Isha) + 90],
    [22 * 60, 24 * 60],
    ...rutin.map((r: { mulai: string; selesai: string }) => [menit(r.mulai), menit(r.selesai)]),
  ];
  const teksSibuk = sibuk.map(([a, b]) => `${a}-${b}`).join(", ");

  const valid = (blok: Blok[]) =>
    Array.isArray(blok) &&
    tugas.every((x: { id: number }) => blok.some((b) => b.id === `t${x.id}`)) &&
    blok.every((b, i) => {
      if (!/^\d\d:\d\d$/.test(b.mulai) || !/^\d\d:\d\d$/.test(b.selesai)) return false;
      const [a, z] = [menit(b.mulai), menit(b.selesai)];
      const tugasnya = tugas.find((x: { id: number }) => `t${x.id}` === b.id);
      if (tugasnya ? z - a !== tugasnya.durasi : b.id !== "tadarus" || z <= a) return false;
      if (tugasnya && !cocok(tugasnya.waktu, a, z)) return false;
      const lain = blok.filter((_, j) => j !== i).map((o) => [menit(o.mulai), menit(o.selesai)]);
      return [...sibuk, ...lain].every(([m, s]) => z <= m || a >= s);
    });

  const prompt = `Susun jadwal satu hari. Patuhi waktu favorit (pagi 05-11, siang 11-15, sore 15-18, malam 18-22). Semua tugas wajib dijadwalkan sesuai durasinya, prioritaskan tenggat terdekat.
Tambahkan satu blok tadarus 30 menit dengan id "tadarus" bila muat.
Menit terpakai (dihitung dari 00:00), jangan ditabrak: ${teksSibuk}
Tugas: ${JSON.stringify(tugas.slice(0, 10).map((x: { id: number; judul: string; durasi: number; tenggat: string; waktu?: string }) => ({ id: `t${x.id}`, judul: x.judul, durasi: x.durasi, tenggat: x.tenggat, waktu: x.waktu })))}
Balas JSON array saja: [{"id":"...","mulai":"HH:MM","selesai":"HH:MM"}]`;

  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
  // Dicoba dua kali kalau hasilnya melanggar aturan
  for (let coba = 0; coba < 2; coba++) {
    const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      signal: AbortSignal.timeout(25000),
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }).catch((e) => {
      console.error(e);
      return null;
    });
    // Sibuk, kuota habis, atau tidak menjawab: langsung pakai cadangan
    if (!ai || ai.status === 429 || ai.status >= 500) {
      console.warn("AI tidak tersedia:", ai?.status ?? "tidak menjawab");
      break;
    }
    if (!ai.ok) {
      console.error(await ai.text());
      return gagal(`AI gagal dipanggil (kode ${ai.status}).`, 502);
    }
    try {
      const blok: Blok[] = JSON.parse((await ai.json()).candidates[0].content.parts[0].text);
      if (valid(blok)) return Response.json({ tanggal: iso, blok });
      console.warn("Jawaban AI ditolak:", blok);
    } catch {}
  }
  // Cadangan: AI gagal, jadi cari slot kosong paling awal dengan kode
  const jam = (m: number) => [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, "0")).join(":");
  const terisi = [...sibuk];
  const blok: Blok[] = [];
  const taruh = (id: string, durasi: number, waktu = "bebas") => {
    for (let a = 0; a + durasi <= 24 * 60; a++) {
      if (cocok(waktu, a, a + durasi) && terisi.every(([m, n]) => a + durasi <= m || a >= n)) {
        terisi.push([a, a + durasi]);
        blok.push({ id, mulai: jam(a), selesai: jam(a + durasi) });
        return true;
      }
    }
    return false;
  };
  // Tugas dengan waktu favorit ditempatkan lebih dulu
  const urut = [...tugas].sort((a, b) => Number(!WAKTU[a.waktu]) - Number(!WAKTU[b.waktu]) || a.tenggat.localeCompare(b.tenggat));
  for (const x of urut) {
    if (!taruh(`t${x.id}`, x.durasi, x.waktu)) {
      return gagal(`"${x.judul}" (${x.durasi} menit) tidak muat. Ganti waktu favorit atau pendekkan durasinya.`, 422);
    }
  }
  taruh("tadarus", 30);
  return Response.json({ tanggal: iso, blok });
}