import { cookies } from "next/headers";
import { KOTA } from "@/components/kota";
import PilihKota from "@/components/PilihKota";
import Countdown from "@/components/Countdown";
import Linimasa from "@/components/Linimasa";
import Sedekah from "@/components/Sedekah";

export const dynamic = "force-dynamic";

const daftar = [
  ["Imsak", "Imsak"],
  ["Fajr", "Subuh"],
  ["Dhuhr", "Dzuhur"],
  ["Asr", "Ashar"],
  ["Maghrib", "Maghrib"],
  ["Isha", "Isya"],
];

export default async function HariIni() {
  const pilihan = (await cookies()).get("kota")?.value ?? "";
  const kota = pilihan in KOTA ? pilihan : "Jakarta";
  const { zona, offset, label: wilayah } = KOTA[kota];
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());
  const tanggal = iso.split("-").reverse().join("-");
  const res = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${tanggal}?city=${encodeURIComponent(kota)}&country=Indonesia&method=20`,
    { next: { revalidate: 3600 } },
  );
  if (!res.ok) throw new Error("Gagal mengambil jadwal sholat");
  const { data } = await res.json();
  const jadwal: Record<string, string> = data.timings;
  const h = data.date.hijri;
  const maghrib = jadwal.Maghrib.slice(0, 5);

  const isoBesok = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(Date.now() + 86400000);
  const resBesok = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${isoBesok.split("-").reverse().join("-")}?city=${encodeURIComponent(kota)}&country=Indonesia&method=20`,
    { next: { revalidate: 3600 } },
  );
  const jadwalBesok: Record<string, string> = resBesok.ok ? (await resBesok.json()).data.timings : jadwal;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-sm text-[#9BB0A9]">{h.day} {h.month.en} {h.year} H</p>
          <h1 className="text-2xl font-semibold">Hari Ini</h1>
        </div>
        <PilihKota aktif={kota} />
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="lg:col-start-2 lg:row-start-1">
          <Countdown target={`${iso}T${maghrib}:00${offset}`} jam={maghrib} zona={wilayah} />
        </div>

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <Linimasa jadwal={jadwal} jadwalBesok={jadwalBesok} />
        </div>

        <div className="space-y-4 lg:col-start-2 lg:row-start-2">
          <section>
            <h2 className="mb-2 text-sm font-semibold">Jadwal Shalat</h2>
            <ul className="grid grid-cols-2 gap-2">
              {daftar.map(([kunci, label]) => (
                <li
                  key={kunci}
                  className={`flex justify-between rounded-xl border p-3 text-sm ${
                    kunci === "Maghrib"
                      ? "border-[#E8C77B] bg-[#E8C77B]/10 text-[#E8C77B]"
                      : "border-[#23332F] bg-[#13201D]"
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-mono font-semibold">{jadwal[kunci].slice(0, 5)}</span>
                </li>
              ))}
            </ul>
          </section>
          <Sedekah />
        </div>
      </div>
    </div>
  );
}