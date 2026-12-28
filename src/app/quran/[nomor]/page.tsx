import Link from "next/link";
import { notFound } from "next/navigation";

type Ayat = {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<string, string>;
};

export default async function Surat({ params }: { params: Promise<{ nomor: string }> }) {
  const { nomor } = await params;
  const n = Number(nomor);
  if (!Number.isInteger(n) || n < 1 || n > 114) notFound();

  const res = await fetch(`https://equran.id/api/v2/surat/${n}`, { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error("Gagal mengambil surat");
  const { data } = await res.json();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/quran" className="text-sm text-[#34D399]">Kembali ke daftar surat</Link>
      <h1 className="my-3 text-3xl font-bold">{data.namaLatin}</h1>
      <ul className="space-y-3">
        {(data.ayat as Ayat[]).map((a) => (
          <li key={a.nomorAyat} className="space-y-3 rounded-2xl border border-[#23332F] bg-[#13201D] p-5">
            <span className="text-sm text-[#E8C77B]">Ayat {a.nomorAyat}</span>
            <p lang="ar" dir="rtl" className="text-3xl leading-[2.2]">{a.teksArab}</p>
            <p className="text-sm italic text-[#9BB0A9]">{a.teksLatin}</p>
            <p className="text-sm">{a.teksIndonesia}</p>
            <audio controls preload="none" src={a.audio["05"]} className="w-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}