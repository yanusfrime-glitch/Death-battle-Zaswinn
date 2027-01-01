"use client";
import { useEffect, useState } from "react";

const gelar = (p) => (p >= 25 ? "Legenda" : p >= 10 ? "Petarung" : p >= 3 ? "Pendatang" : "Baru mampir");

// hasil terakhir disimpan, jadi papan langsung tampil sambil diperbarui
let simpanan = null;

// diam: cuma mencatat kehadiran, tanpa tampilan
export default function Peringkat({ sandi = "", diam = false }) {
  const [data, setData] = useState(simpanan);
  const [nama, setNama] = useState("");
  const [info, setInfo] = useState("");

  const panggil = async (isi = {}) => {
    try {
      let saya = localStorage.getItem("menu-saya");
      if (!saya) localStorage.setItem("menu-saya", (saya = crypto.randomUUID()));
      const res = await fetch("/api/peringkat", { method: "POST", body: JSON.stringify({ saya, sandi, ...isi }) });
      const d = await res.json();
      if (res.ok) { simpanan = { ...d, admin: false }; setData(d); setInfo(""); } else setInfo(d.error);
    } catch { setInfo("Gagal terhubung."); }
  };
  useEffect(() => { panggil(); }, [sandi]);
  if (diam) return null;

  return (
    <div className="space-y-2">
      <p className="text-center text-sm font-bold">Top 10 bulan ini. Mampir = 1 poin per hari. Battle = 15 EXP (20 kalau sesuai misi), tiap 100 EXP = 1 poin (maks 10 battle per hari).</p>
      {data?.misi && <p className="rounded-2xl border-[3px] border-black bg-yellow-200 p-2 text-center text-sm font-bold">🎯 Misi hari ini: adu 2 karakter {data.misi}</p>}
      {info && <p role="alert" className="text-center text-sm font-bold text-red-700">{info}</p>}
      {!data && !info && <p role="status" className="animate-pulse p-4 text-center font-bold">Memuat papan...</p>}
      {data?.top.map((p, i) => (
        <div key={i} className={"flex items-center gap-2 rounded-2xl border-[3px] border-black p-2 " + (p.aku ? "bg-yellow-200" : "bg-white")}>
          <span className="judul w-8 text-center text-xl">{["🥇", "🥈", "🥉"][i] || i + 1}</span>
          <span className="min-w-0 flex-1 break-words font-bold">{p.nama}<span className="block text-xs font-normal">{gelar(p.poin)}</span></span>
          <span className="judul text-xl">{p.poin}</span>
          {data.admin && <button type="button" aria-label="Hapus dan blokir" onClick={() => window.confirm(`Hapus dan blokir ${p.nama}?`) && panggil({ aksi: "hapus", id: p.id })}>🗑️</button>}
        </div>
      ))}
      {data && !data.top.length && <p className="p-4 text-center">Belum ada yang ikut. Jadi yang pertama!</p>}
      {data?.saya && <>
        <div className="rounded-2xl border-[3px] border-black bg-white p-2">
          <p className="text-xs font-bold">Misi battle: EXP {data.saya.exp ?? 0}/100</p>
          <div role="progressbar" aria-valuenow={data.saya.exp ?? 0} aria-valuemin={0} aria-valuemax={100} className="mt-1 h-3 overflow-hidden rounded-full border-2 border-black">
            <div className="h-full bg-red-600 transition-all duration-500" style={{ width: `${data.saya.exp ?? 0}%` }} />
          </div>
        </div>
        <p className="text-center text-sm font-bold">Kamu: {data.saya.nama}, {data.saya.poin} poin{data.saya.urut ? `, peringkat ${data.saya.urut}` : ""}</p>
        <button type="button" className="mx-auto block text-xs underline" onClick={() => window.confirm("Keluar dari papan? Poin bulan ini hilang.") && panggil({ aksi: "keluar" })}>Keluar dari papan</button>
      </>}
      {data && !data.saya && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); panggil({ aksi: "ikut", nama }); }}>
          <input className="isian min-w-0 flex-1" maxLength={20} placeholder="Nama panggilan (dilihat semua)" value={nama} onChange={(e) => setNama(e.target.value)} />
          <button type="submit" className="rounded-full border-[3px] border-black bg-red-600 px-4 font-bold text-white">Ikut</button>
        </form>
      )}
    </div>
  );
}
