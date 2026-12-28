const wib = { zona: "Asia/Jakarta", offset: "+07:00", label: "WIB" };
const wita = { zona: "Asia/Makassar", offset: "+08:00", label: "WITA" };
const wit = { zona: "Asia/Jayapura", offset: "+09:00", label: "WIT" };

// Tambah kota lain di sini
export const KOTA: Record<string, typeof wib> = {
  Jakarta: wib,
  Bandung: wib,
  Bogor: wib,
  Tasikmalaya: wib,
  Semarang: wib,
  Yogyakarta: wib,
  Surabaya: wib,
  Medan: wib,
  Palembang: wib,
  Pontianak: wib,
  Denpasar: wita,
  Makassar: wita,
  Balikpapan: wita,
  Jayapura: wit,
};