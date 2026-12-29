"use client";
import { useEffect, useState } from "react";

// tombol ada di kiri atas, jadi judul halaman digeser sedikit
const GAYA = `main header{padding-left:3.5rem}`;

export default function Menu() {
  const [buka, setBuka] = useState(false);
  const [tab, setTab] = useState("chat");
  const [data, setData] = useState({ pesan: [], umum: [], admin: false });
  const [sandi, setSandi] = useState("");
  const [form, setForm] = useState({ nama: "", teks: "", jenis: "Ide", privat: false });
  const [balas, setBalas] = useState({});
  const [info, setInfo] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const panggil = async (isi = {}, pakaiSandi = data.admin ? sandi : "") => {
    setSibuk(true); setInfo("");
    let ok = false;
    try {
      let saya = localStorage.getItem("menu-saya");
      if (!saya) localStorage.setItem("menu-saya", (saya = crypto.randomUUID()));
      const res = await fetch("/api/menu", { method: "POST", body: JSON.stringify({ aksi: "lihat", saya, sandi: pakaiSandi, ...isi }) });
      const d = await res.json();
      if (res.ok) { setData(d); ok = true; } else setInfo(d.error);
    } catch { setInfo("Gagal terhubung."); }
    setSibuk(false);
    return ok;
  };
  useEffect(() => { if (buka) panggil(); }, [buka]);

  const kirim = async () => {
    if (await panggil({ aksi: "kirim", ...form })) setForm({ ...form, teks: "" });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GAYA }} />
      <button type="button" aria-label="Buka menu" className="tombol fixed left-3 top-5 z-40 !p-2 !text-2xl" style={{ position: "fixed" }} onClick={() => setBuka(true)}>☰</button>
      <div className={"fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 " + (buka ? "" : "pointer-events-none opacity-0")} onClick={() => setBuka(false)} />
      <aside inert={!buka} className={"fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-sm flex-col border-r-4 border-black bg-[#f4f1ea] text-black transition-transform duration-300 ease-out " + (buka ? "" : "-translate-x-full")}>
        <div className="flex items-center justify-between border-b-4 border-black bg-red-600 p-3 text-white">
          <p className="judul text-2xl">MENU {data.admin && "· ADMIN"}</p>
          <button type="button" aria-label="Tutup menu" className="tombol !px-3 !py-1" onClick={() => setBuka(false)}>×</button>
        </div>
        <div className="grid grid-cols-3 gap-2 p-2">
          {[["chat", "💬 Chat"], ["umum", "📢 Info"], ["admin", "🔑 Admin"]].map(([k, l]) => (
            <button type="button" key={k} className={"tombol !text-base " + (tab === k ? "merah" : "")} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        {info && <p role="alert" className="mx-2 rounded-lg border-2 border-black bg-white p-2 text-sm">{info}</p>}

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-2">
          {tab === "chat" && data.pesan.map((p) => (
            <div key={p.id} className="panel space-y-2 rounded-xl p-3 text-sm">
              <p className="font-bold">{p.nama}{p.punyaku && " (kamu)"} · {p.jenis}{p.privat && " · 🔒 pribadi"}</p>
              <p className="whitespace-pre-wrap break-words">{p.teks}</p>
              {p.balasan && <p className="whitespace-pre-wrap rounded-lg border-2 border-black bg-[#d9fdd3] p-2"><b>Admin:</b> {p.balasan}</p>}
              {!p.privat && <button type="button" disabled={sibuk} className="tombol !text-sm" onClick={() => panggil({ aksi: "setuju", id: p.id })}>👍 Sependapat · {p.setuju}</button>}
              {data.admin && (
                <div className="flex gap-2">
                  <input className="isian min-w-0 flex-1" placeholder="Balas..." maxLength={500} value={balas[p.id] ?? ""} onChange={(e) => setBalas({ ...balas, [p.id]: e.target.value })} />
                  <button type="button" disabled={sibuk || !balas[p.id]?.trim()} className="tombol !text-sm" onClick={() => panggil({ aksi: "balas", id: p.id, teks: balas[p.id] })}>Balas</button>
                  <button type="button" disabled={sibuk} aria-label="Hapus pesan" className="tombol !text-sm" onClick={() => panggil({ aksi: "hapus", id: p.id })}>🗑️</button>
                </div>
              )}
            </div>
          ))}
          {tab === "chat" && !data.pesan.length && <p className="p-4 text-center text-sm">{sibuk ? "Memuat..." : "Belum ada pesan. Jadi yang pertama!"}</p>}

          {tab === "umum" && (<>
            {data.admin && (<>
              <textarea className="isian" rows={3} maxLength={500} placeholder="Tulis pengumuman" value={balas.umum ?? ""} onChange={(e) => setBalas({ ...balas, umum: e.target.value })} />
              <button type="button" disabled={sibuk} className="tombol merah w-full" onClick={async () => { if (await panggil({ aksi: "umumkan", teks: balas.umum })) setBalas({ ...balas, umum: "" }); }}>Umumkan</button>
            </>)}
            {data.umum.map((u) => (
              <div key={u.waktu} className="panel rounded-xl p-3 text-sm">
                <p className="whitespace-pre-wrap break-words">{u.teks}</p>
                <p className="mt-1 text-xs opacity-60">{new Date(u.waktu).toLocaleDateString("id-ID")}</p>
              </div>
            ))}
            {!data.umum.length && <p className="p-4 text-center text-sm">Belum ada pengumuman.</p>}
          </>)}

          {tab === "admin" && (data.admin ? (
            <button type="button" className="tombol w-full" onClick={() => { setSandi(""); panggil({}, ""); }}>Keluar admin</button>
          ) : (<>
            <input className="isian" type="password" placeholder="Password admin" value={sandi} onChange={(e) => setSandi(e.target.value)} />
            <button type="button" disabled={sibuk || !sandi} className="tombol merah w-full" onClick={() => panggil({}, sandi)}>Masuk</button>
          </>))}
        </div>

        {tab === "chat" && !data.admin && (
          <div className="space-y-2 border-t-4 border-black bg-white p-2">
            <div className="flex gap-2">
              <input className="isian min-w-0 flex-1" placeholder="Nama" maxLength={20} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
              <select aria-label="Jenis pesan" className="isian !w-auto" value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })}>
                <option>Ide</option><option>Protes</option><option>Bug</option>
              </select>
            </div>
            <textarea className="isian" rows={2} maxLength={500} placeholder="Tulis pesan..." value={form.teks} onChange={(e) => setForm({ ...form, teks: e.target.value })} />
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-bold"><input type="checkbox" checked={form.privat} onChange={(e) => setForm({ ...form, privat: e.target.checked })} /> 🔒 Pribadi ke admin</label>
              <button type="button" className="tombol merah" disabled={sibuk || form.teks.trim().length < 5} onClick={kirim}>Kirim</button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
