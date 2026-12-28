import Link from "next/link";
import { BookOpen, HandCoins, Sparkles } from "lucide-react";
import Logo from "@/components/Logo";

const fitur = [
  { Icon: Sparkles, judul: "Jadwal tersusun", isi: "Tugasmu diatur di sela waktu shalat." },
  { Icon: BookOpen, judul: "Tadarus & Al-Qur’an", isi: "Baca, catat halaman, pantau khatam." },
  { Icon: HandCoins, judul: "Sedekah Subuh", isi: "Pengingat dan catatan amalan harian." },
];

export default function Beranda() {
  return (
    <div id="beranda" className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-5 py-12 text-center">
      <Logo className="mx-auto size-24" />
      <p className="mt-4 text-lg font-bold text-[#34D399]">Sakinah</p>
      <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-bold md:text-6xl">
        Ramadan lebih <span className="text-[#E8C77B]">tertata</span>, ibadah lebih tenang
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-[#9BB0A9]">
        Susun kuliah, kerja, dan tugas tanpa mengorbankan waktu ibadah.
      </p>
      <Link href="/hari-ini" className="mx-auto mt-8 rounded-full bg-[#34D399] px-8 py-4 font-semibold text-[#0B1412] shadow-lg shadow-[#34D399]/25">
        Mulai Sekarang
      </Link>
      <ul className="mt-14 grid gap-4 md:grid-cols-3">
        {fitur.map((f) => (
          <li key={f.judul} className="rounded-t-[4rem] rounded-b-2xl border border-[#E8C77B]/25 bg-[#13201D] p-6 pt-8">
            <f.Icon className="mx-auto size-8 text-[#E8C77B]" />
            <h2 className="mt-3 font-semibold">{f.judul}</h2>
            <p className="mt-1 text-sm text-[#9BB0A9]">{f.isi}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}