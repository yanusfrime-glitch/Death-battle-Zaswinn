import { useEffect, useState } from "react";

const panggil = async (body) => {
  const res = await fetch("/api/debat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await res.json().catch(() => ({ error: "Server error. Coba lagi." }));
  if (!res.ok) throw new Error(d.error);
  return d;
};

export default function Debat({ pick, setPick, Roster }) {
  const [nama, setNama] = useState("");
  const [kode, setKode] = useState(() => new URLSearchParams(location.search).get("debat") ?? "");
  const [sesi, setSesi] = useState(() => { try { return JSON.parse(localStorage.getItem("debat")); } catch { return null; } });
  const [room, setRoom] = useState(null);
  const [teks, setTeks] = useState("");
  const [info, setInfo] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const simpan = (s) => {
    setSesi(s); setRoom(null); setPesan(""); setInfo("");
    try { s ? localStorage.setItem("debat", JSON.stringify(s)) : localStorage.removeItem("debat"); } catch {}
  };
  const jalankan = async (fn) => {
    setSibuk(true); setPesan("");
    try { await fn(); } catch (e) { setPesan(e.message); }
    setSibuk(false);
  };
  const masuk = (aksi) => jalankan(async () => simpan(await panggil({ aksi, kode, nama, char: pick.name, versi: pick.version })));

  useEffect(() => {
    if (!sesi) return;
    let hidup = true, t;
    const cek = async () => {
      try {
        const d = await panggil({ aksi: "lihat", ...sesi });
        if (hidup) setRoom(d);
      } catch (e) { if (hidup) setPesan(e.message); }
      if (hidup) t = setTimeout(cek, 3000);
    };
    cek();
    return () => { hidup = false; clearTimeout(t); };
  }, [sesi]);

  const perluJuri = room && room.pesan.length >= room.total && !room.putusan;
  const putuskan = () => jalankan(() => panggil({ aksi: "putuskan", ...sesi }));
  useEffect(() => { if (perluJuri) putuskan(); }, [perluJuri]);

  if (!sesi)
    return (
      <section className="panel space-y-3 p-4">
        <h2 className="judul text-3xl">Room Debat</h2>
        <input className="isian" placeholder="Namamu" maxLength={20} value={nama} onChange={(e) => setNama(e.target.value)} />
        <input className="isian" placeholder="Karaktermu" maxLength={80} value={pick.name} onChange={(e) => setPick({ name: e.target.value, version: "" })} />
        <input className="isian" placeholder="Versi (boleh kosong)" maxLength={80} value={pick.version} onChange={(e) => setPick({ ...pick, version: e.target.value })} />
        <Roster aktif={pick.name} onPilih={(n) => setPick({ name: n, version: "" })} />
        <button type="button" className="tombol merah w-full" disabled={sibuk} onClick={() => masuk("buat")}>Buat room</button>
        <input className="isian" placeholder="Kode room" maxLength={6} value={kode} onChange={(e) => setKode(e.target.value.toUpperCase())} />
        <button type="button" className="tombol w-full" disabled={sibuk} onClick={() => masuk("gabung")}>Gabung</button>
        {pesan && <p role="alert" className="balon">{pesan}</p>}
      </section>
    );

  const lihatInfo = (p) => jalankan(async () => {
    setInfo("Mencari info...");
    try { setInfo(`${p.char}: ` + (await panggil({ aksi: "info", char: p.char, versi: p.versi })).info); }
    catch (e) { setInfo(""); throw e; }
  });
  const giliranku = room?.p2 && room.pesan.length < room.total && room.giliran === room.saya;

  return (
    <section className="space-y-3">
      <div className="panel p-3 text-center">
        <p className="judul text-2xl">Room {sesi.kode}</p>
        <button type="button" className="tombol w-full" onClick={() => navigator.clipboard?.writeText(`${location.origin}/?debat=${sesi.kode}`).then(() => setPesan("Link disalin!"))}>Salin link undangan</button>
        {room && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {["p1", "p2"].map((s) => room[s] ? (
              <button type="button" key={s} className="tombol !text-base" onClick={() => lihatInfo(room[s])}>{room[s].nama}: {room[s].char} ⓘ</button>
            ) : <p key={s} className="font-bold">Nunggu lawan...</p>)}
          </div>
        )}
      </div>
      {info && <p className="panel p-3" onClick={() => setInfo("")}>{info}</p>}
      {room?.pesan.map((m, i) => (
        <div key={i} className={"panel max-w-[85%] rounded-2xl p-3 " + (m.dari === room.saya ? "ml-auto" : "")}>
          <p className="judul">{room[m.dari].nama} · ronde {Math.floor(i / 2) + 1}</p>
          <p className="break-words">{m.teks}</p>
        </div>
      ))}
      {giliranku && (
        <div className="space-y-2">
          <textarea className="isian" rows={3} maxLength={600} placeholder="Giliranmu: tulis argumen dan feat" value={teks} onChange={(e) => setTeks(e.target.value)} />
          <button type="button" className="tombol merah w-full" disabled={sibuk} onClick={() => jalankan(async () => {
            await panggil({ aksi: "kirim", teks, ...sesi }); setTeks(""); setRoom(await panggil({ aksi: "lihat", ...sesi }));
          })}>Kirim</button>
        </div>
      )}
      {room?.p2 && !giliranku && room.pesan.length < room.total && <p className="balon">Giliran lawan...</p>}
      {perluJuri && <button type="button" className="tombol w-full" disabled={sibuk} onClick={putuskan}>{sibuk ? "Juri AI lagi menilai..." : "Minta putusan"}</button>}
      {room?.putusan && (
        <div className="panel dipilih p-4">
          <p className="judul text-3xl">{room[room.putusan.pemenang].nama} MENANG!</p>
          <p className="my-2">{room.putusan.alasan}</p>
          {[].concat(room.putusan.cek ?? []).map((c, i) => <p key={i} className="text-sm">• {c}</p>)}
        </div>
      )}
      {pesan && <p role="alert" className="balon">{pesan}</p>}
      <button type="button" className="tombol w-full" onClick={() => simpan(null)}>Keluar room</button>
    </section>
  );
}
