import Link from "next/link";

type Surat = { nomor: number; namaLatin: string; nama: string; arti: string; jumlahAyat: number };

export default async function Quran() {
  const res = await fetch("https://equran.id/api/v2/surat", { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error("Gagal mengambil daftar surat");
  const { data }: { data: Surat[] } = await res.json();

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl font-bold">Al-Qur’an</h1>
      <p className="mb-5 text-sm text-[#9BB0A9]">Sumber: EQuran.id</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((s) => (
          <li key={s.nomor}>
            <Link href={`/quran/${s.nomor}`} className="flex items-center gap-3 rounded-2xl border border-[#23332F] bg-[#13201D] p-4 hover:border-[#34D399]">
              <span className="w-8 text-[#E8C77B]">{s.nomor}</span>
              <span className="flex-1">
                <span className="block font-semibold">{s.namaLatin}</span>
                <span className="block text-xs text-[#9BB0A9]">{s.arti}, {s.jumlahAyat} ayat</span>
              </span>
              <span lang="ar" className="text-xl">{s.nama}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}