"use client";

import { useEffect, useState } from "react";

const KEY = "sedekah-log";
const hari = (mundur = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(Date.now() - mundur * 86400000),
  );

export default function Sedekah() {
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    try {
      setLog(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {}
  }, []);

  const sudah = log.includes(hari());
  let streak = 0;
  while (log.includes(hari(streak + (sudah ? 0 : 1)))) streak++;

  const catat = () => {
    const baru = [...log, hari()];
    setLog(baru);
    localStorage.setItem(KEY, JSON.stringify(baru));
  };

  return (
    <section className="rounded-2xl border border-[#23332F] bg-[#13201D] p-4">
      <div className="flex justify-between">
        <h2 className="font-semibold">Sedekah Subuh</h2>
        <span className="text-sm text-[#E8C77B]">{streak} hari</span>
      </div>
      <p className="my-2 text-sm text-[#9BB0A9]">
        {sudah ? "Hari ini sudah tercatat." : "Hari ini belum tercatat."}
      </p>
      <div className="flex gap-2">
        <a
          href="https://baznas.go.id"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-xl bg-[#34D399] py-2 text-center text-sm font-semibold text-[#0B1412]"
        >
          Sedekah Sekarang
        </a>
        <button
          onClick={catat}
          disabled={sudah}
          className="rounded-xl border border-[#23332F] px-4 text-sm text-[#34D399] disabled:opacity-50"
        >
          Catat
        </button>
      </div>
    </section>
  );
}