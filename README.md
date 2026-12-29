# Sakinah, Perencana Ramadan

Web app untuk menyusun kuliah, kerja, dan tugas tanpa mengorbankan waktu ibadah.

**Demo:** https://ramadan-planner-tau.vercel.app/

## Fitur

- Jadwal shalat per kota (WIB, WITA, WIT) dan hitung mundur Maghrib
- Linimasa ibadah dan kegiatan untuk hari ini dan besok
- Kegiatan rutin dan tugas dengan waktu favorit
- **Susun Jadwal** dengan AI (Gemini)
- Catatan tadarus dan progres khatam
- Baca Al-Qur'an: teks Arab, latin, terjemahan, dan audio
- Pengingat dan catatan Sedekah Subuh, dengan tautan ke situs BAZNAS

## Cara kerja penyusunan jadwal

1. Server mengumpulkan waktu shalat, kegiatan rutin, dan tugas.
2. Gemini mengusulkan jam untuk tiap tugas.
3. Kode memeriksa durasi, bentrok, dan waktu favorit.
4. Jika usulan ditolak atau AI sedang tidak tersedia, penjadwal cadangan mencari slot kosong.

## Teknologi

Next.js (App Router), TypeScript, Tailwind CSS, Gemini API, Aladhan API, EQuran.id API, Vercel.

## Menjalankan di komputer

```bash
npm install
npm run dev
```

Buat file `.env.local`:

```
GEMINI_API_KEY=isi_key_sendiri
```

## Keterbatasan

- Data pengguna masih disimpan di browser, belum ada akun atau database.
- Aplikasi ini tidak menerima atau mengelola dana sedekah, dan tidak berafiliasi dengan BAZNAS.

## Rencana

Database dan login.
