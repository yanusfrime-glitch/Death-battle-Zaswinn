import { useEffect, useRef, useState } from "react";

const panggil = async (body) => {
  const res = await fetch("/api/debat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const d = await res.json().catch(() => ({ error: "Server error. Coba lagi." }));
  if (!res.ok) throw new Error(d.error || "Permintaan gagal.");
  return d;
};

// ombak: SVG yang diulang ke samping supaya geraknya mulus tanpa putus
const ombak = (warna) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='20' preserveAspectRatio='none'%3E%3Cpath d='M0 10Q40 0 80 10T160 10V20H0Z' fill='${warna}'/%3E%3C/svg%3E")`;
const GAYA = `
.gelombang{isolation:isolate;overflow:hidden;animation:apung 3.6s ease-in-out infinite}
.gelombang+.gelombang{animation-delay:-1.8s}
.gelombang::before,.gelombang::after{content:"";position:absolute;left:0;right:0;bottom:0;height:var(--tinggi,30%);z-index:-1;pointer-events:none;background:${ombak("%23e8192c")} repeat-x 0 0/160px 20px,linear-gradient(var(--isi),var(--isi)) no-repeat bottom/100% calc(100% - 19px);opacity:.18;animation:alir 4s linear infinite,naik 1.4s cubic-bezier(.22,1,.36,1) backwards}
.gelombang::after{opacity:.12;animation:alir 6.5s linear infinite reverse,naik 1.8s cubic-bezier(.22,1,.36,1) backwards}
.gelombang{--isi:#e8192c}
.kalah-ombak{--isi:#111}
.kalah-ombak::before,.kalah-ombak::after{background-image:${ombak("%23111")},linear-gradient(var(--isi),var(--isi))}
@keyframes alir{to{background-position:160px 0,0 100%}}
@keyframes naik{from{height:0}}
@keyframes apung{50%{translate:0 -5px}}
@media (prefers-reduced-motion:reduce){.gelombang,.gelombang::before,.gelombang::after{animation:none}}
`;

const MODE = [["cepat", "Cepat", "3 ronde · 2 jam"], ["normal", "Normal", "5 ronde · 5 jam"], ["panjang", "Panjang", "10 ronde · 7 jam"]];
const sisaWaktu = (ms) => {
  const m = Math.max(0, Math.ceil((ms - Date.now()) / 60000));
  return `${Math.floor(m / 60)} jam ${m % 60} menit`;
};

export default function Debat({ pick, setPick, Roster }) {
  const [nama, setNama] = useState("");
  const [kode, setKode] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("debat") ?? ""
      : ""
  );
  const [sesi, setSesi] = useState(() => {
    try {
      if (typeof window === "undefined") return null;
      const lama = JSON.parse(localStorage.getItem("debat"));
      // link undangan room lain mengalahkan sesi lama
      const undangan = new URLSearchParams(window.location.search).get("debat");
      return undangan && lama?.kode !== undangan.toUpperCase() ? null : lama;
    } catch {
      return null;
    }
  });
  const [room, setRoom] = useState(null);
  const [teks, setTeks] = useState("");
  const [info, setInfo] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const juriMulaiRef = useRef("");
  const [cari, setCari] = useState(false); // panel tanya AI terbuka
  const [tanya, setTanya] = useState("");
  const [obrolan, setObrolan] = useState([]);
  const [mikir, setMikir] = useState(false);
  const infoKe = useRef(0); // untuk mengabaikan jawaban info yang sudah ditutup

  const tutupInfo = () => { infoKe.current++; setInfo(""); setCari(false); };

  const tanyaAI = async (e) => {
    e.preventDefault();
    const q = tanya.trim();
    if (!q || mikir) return;
    setMikir(true);
    setTanya("");
    let j;
    try { j = (await panggil({ aksi: "tanya", tanya: q, ...sesi })).jawab; }
    catch (err) { j = err.message; }
    setObrolan((o) => [...o, { q, j }]);
    setMikir(false);
  };

  const hasilRef = useRef(null);
  const [mode, setMode] = useState("cepat");
  // begitu putusan keluar: hapus pesan "juri sedang menilai" dan geser ke hasil
  const adaPutusan = !!room?.putusan;
  useEffect(() => {
    if (!adaPutusan) return;
    setPesan("");
    const el = hasilRef.current, area = el?.closest("main");
    if (area) area.scrollTo({ top: area.scrollTop + el.getBoundingClientRect().top - area.getBoundingClientRect().top - 12, behavior: "smooth" });
  }, [adaPutusan]);

  // ganti P1/P2 di teks juri dengan nama pemain
  const pakaiNama = (t) => String(t ?? "").replace(/\b[Pp]([12])\b/g, (m, n) => room?.["p" + n]?.nama || m);

  const simpan = (s) => {
    infoKe.current++;
    setCari(false);
    setObrolan([]);
    setSesi(s);
    setRoom(null);
    setPesan("");
    setInfo("");
    setTeks("");
    juriMulaiRef.current = "";
    try {
      if (typeof window !== "undefined") {
        s ? localStorage.setItem("debat", JSON.stringify(s)) : localStorage.removeItem("debat");
      }
    } catch {}
  };

  const jalankan = async (fn) => {
    if (sibuk) return;
    setSibuk(true);
    setPesan("");
    try {
      await fn();
    } catch (e) {
      setPesan(e?.message || "Terjadi kesalahan. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  };

  const masuk = (aksi) =>
    jalankan(async () => {
      if (!nama.trim()) throw new Error("Isi namamu dulu.");
      if (!pick?.name?.trim()) throw new Error("Pilih atau masukkan karakter dulu.");
      const hasil = await panggil({
        aksi,
        kode: kode.trim().toUpperCase(),
        nama: nama.trim(),
        char: pick.name.trim(),
        versi: pick.version?.trim() || "",
        mode,
      });
      simpan({ kode: hasil.kode, token: hasil.token, host: hasil.host });
    });

  useEffect(() => {
    if (!sesi?.kode || !sesi?.token) return;
    let hidup = true;
    let timer;

    const cek = async () => {
      try {
        const d = await panggil({ aksi: "lihat", ...sesi });
        if (hidup) {
          setRoom(d);
          setPesan((old) => (old.startsWith("Room Debat bermasalah:") ? "" : old));
        }
      } catch (e) {
        if (hidup) setPesan(e.message || "Gagal memperbarui room.");
      }
      if (hidup) timer = setTimeout(cek, 2500);
    };

    cek();
    return () => {
      hidup = false;
      clearTimeout(timer);
    };
  }, [sesi]);

  const perluJuri = !!(room && room.pesan.length >= room.total && !room.putusan);
  const putuskan = () =>
    jalankan(async () => {
      const hasil = await panggil({ aksi: "putuskan", ...sesi });
      if (hasil.putusan) {
        setRoom((lama) => (lama ? { ...lama, putusan: hasil.putusan, status: "finished" } : lama));
      }
    });

  useEffect(() => {
    if (!perluJuri || !sesi?.kode || juriMulaiRef.current === sesi.kode) return;
    juriMulaiRef.current = sesi.kode;
    putuskan();
    // Sengaja hanya memicu sekali ketika semua argumen sudah masuk.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perluJuri, sesi?.kode]);

  if (!sesi) {
    return (
      <section className="panel mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b-2 border-black/15 pb-3">
          <div>
            <p className="label">ZASWINNDBA · MULTIPLAYER</p>
            <h2 className="judul text-3xl">Room Debat</h2>
          </div>
          <span className="rounded-full border-2 border-black bg-red-600 px-3 py-1 text-xs font-black text-white">LIVE DB</span>
        </div>
        <input
          className="isian"
          placeholder="Namamu"
          maxLength={20}
          value={nama}
          onChange={(e) => setNama(e.target.value)}
        />
        <input
          className="isian"
          placeholder="Karaktermu"
          maxLength={80}
          value={pick.name}
          onChange={(e) => setPick({ name: e.target.value, version: "" })}
        />
        <input
          className="isian"
          placeholder="Versi (boleh kosong)"
          maxLength={80}
          value={pick.version || ""}
          onChange={(e) => setPick({ ...pick, version: e.target.value })}
        />
        <Roster aktif={pick.name} onPilih={(n) => setPick({ name: n, version: "" })} />
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pilih mode debat">
          {MODE.map(([k, judul, ket]) => (
            <button type="button" key={k} aria-pressed={mode === k} onClick={() => setMode(k)} className={"rounded-xl border-[3px] border-black p-2 text-center transition-transform active:scale-95 " + (mode === k ? "bg-red-600 text-white" : "bg-white text-black")}>
              <span className="judul block text-lg">{judul}</span>
              <span className="block text-[11px] font-bold leading-tight">{ket}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="tombol merah w-full"
          disabled={sibuk}
          onClick={() => masuk("buat")}
        >
          {sibuk ? "Membuat room..." : "Buat room"}
        </button>
        <input
          className="isian"
          placeholder="Kode room (6 karakter)"
          maxLength={6}
          value={kode}
          onChange={(e) => setKode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
        />
        <button
          type="button"
          className="tombol w-full"
          disabled={sibuk}
          onClick={() => masuk("gabung")}
        >
          {sibuk ? "Gabung..." : "Gabung room"}
        </button>
        {pesan && <p role="alert" className="balon">{pesan}</p>}
      </section>
    );
  }

  const lihatInfo = async (sisi) => {
    const no = ++infoKe.current;
    setCari(false);
    setPesan("");
    setInfo("Mencari info karakter...");
    try {
      const hasil = await panggil({ aksi: "info", sisi, ...sesi });
      if (no === infoKe.current) setInfo(`${room[sisi].char}: ${hasil.info}`);
    } catch (e) {
      if (no === infoKe.current) { setInfo(""); setPesan(e.message); }
    }
  };

  const giliranku =
    !!room?.p2 &&
    room.pesan.length < room.total &&
    room.giliran === room.saya &&
    room.status === "debating";

  const salinLink = async () => {
    try {
      const link = `${window.location.origin}/?debat=${sesi.kode}`;
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard tidak tersedia di browser ini.");
      await navigator.clipboard.writeText(link);
      setPesan("Link undangan berhasil disalin!");
    } catch (e) {
      setPesan(e.message || "Gagal menyalin link. Salin kode room secara manual.");
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <style dangerouslySetInnerHTML={{ __html: GAYA }} />
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
        <div className="min-w-0">
          <p className="label">RUANG DISKUSI</p>
          <p className="judul text-2xl">Room {sesi.kode}</p>
          <p className="text-sm font-bold opacity-75">
            {!room?.p2 ? "Menunggu lawan bergabung..." : room.status === "finished" ? "Debat selesai" : "Debat berlangsung · sinkron otomatis"}
          </p>
        </div>
        <button type="button" className="tombol merah !w-auto" onClick={salinLink}>Salin undangan</button>
        {room && (
          <div className="grid w-full grid-cols-2 gap-2">
            {["p1", "p2"].map((s) => room[s] ? (
              <button type="button" key={s} className="tombol gelombang !flex !min-w-0 !flex-col !items-start !justify-start !rounded-xl !px-4 !text-left !text-sm" onClick={() => lihatInfo(s)}>
                <span className="block text-xs opacity-70">{s === "p1" ? "PEMAIN 1" : "PEMAIN 2"}</span>
                <span className="block w-full break-words">{room[s].nama}</span>
                <span className="block w-full break-words text-xs opacity-75">{room[s].char} · {room.privat?.[s] ? (s === room.saya ? "🔒 privat (kamu)" : "🔒 privat") : "info ⓘ"}</span>
              </button>
            ) : <p key={s} className="rounded-xl border-2 border-dashed border-black/30 p-3 text-center text-sm font-bold">Menunggu pemain...</p>)}
          </div>
        )}
      </div>

      {room?.berakhir && (
        <p className="text-center text-sm font-bold">⏳ Room hangus dalam {sisaWaktu(room.berakhir)}</p>
      )}

      {room && !room.putusan && (
        <div className="flex items-stretch gap-2">
          <button type="button" aria-pressed={!!room.privat?.[room.saya]} className={"tombol shrink-0 !text-base " + (room.privat?.[room.saya] ? "merah" : "")} disabled={sibuk}
          onClick={() => jalankan(async () => {
            await panggil({ aksi: "privat", nilai: !room.privat?.[room.saya], ...sesi });
            setRoom(await panggil({ aksi: "lihat", ...sesi }));
          })}>
            {room.privat?.[room.saya] ? "🔒 Privat" : "🔓 Terbuka"}
          </button>
          {!room.putusan && !perluJuri && (
            <div className="panel min-w-0 flex-1 px-3 py-2">
              <p className="judul">⚖ AI JURI · {room.pesan.length}/{room.total}</p>
              <div className="h-2 overflow-hidden rounded-full border border-black bg-white">
                <div className="h-full bg-red-600 transition-all duration-700" style={{ width: `${(room.pesan.length / room.total) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      <button type="button" className="tombol w-full" onClick={() => setCari(true)}>🔎 Tanya AI soal karakter</button>

      {(info || cari) && (
        <div className="panel fixed inset-x-3 bottom-24 z-50 mx-auto flex max-h-[65vh] max-w-xl flex-col overflow-hidden rounded-2xl text-left" role="dialog" aria-label="Info karakter">
          <div className="flex items-center justify-between gap-2 border-b-[3px] border-black bg-red-600 px-3 py-2 text-white">
            <p className="judul min-w-0 text-xl">{cari ? "🔎 TANYA AI" : info.includes(": ") ? info.slice(0, info.indexOf(": ")) : "INFO KARAKTER"}</p>
            <button type="button" aria-label="Tutup" className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-black bg-white text-xl font-black text-black" onClick={tutupInfo}>×</button>
          </div>
          <div className="min-h-0 space-y-2 overflow-y-auto p-3 text-sm leading-relaxed">
            {cari ? (<>
              {!obrolan.length && !mikir && <p className="opacity-70">Contoh: &quot;Thor kekuatannya apa?&quot;</p>}
              {obrolan.map((o, i) => (
                <div key={i} className="space-y-2">
                  <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm border-2 border-black bg-[#d9fdd3] px-3 py-2 text-black">{o.q}</p>
                  <p className="w-fit max-w-[92%] whitespace-pre-line rounded-2xl rounded-bl-sm border-2 border-black bg-white px-3 py-2 text-black">{o.j}</p>
                </div>
              ))}
              {mikir && <p role="status" className="judul animate-pulse">AI lagi nyari...</p>}
            </>) : info === "Mencari info karakter..." ? (
              <div role="status" className="space-y-2">
                <p className="judul animate-pulse">Mencari info karakter...</p>
                {["w-full", "w-5/6", "w-2/3"].map((w) => <div key={w} className={"h-3 animate-pulse rounded bg-black/15 " + w} />)}
              </div>
            ) : (
              info.slice(info.indexOf(": ") + 2).replace(/[*#]/g, "").split(/\n+/).filter(Boolean).map((baris, i) => {
                const m = baris.match(/^\s*(Tier|Kekuatan|Kecepatan|Kemampuan|Kelemahan|Feat)\s*:\s*(.*)$/i);
                return m ? (
                  <div key={i} className="rounded-xl border-2 border-black bg-white p-2 text-black">
                    <span className="judul inline-block rounded-md bg-black px-2 text-white">{m[1].toUpperCase()}</span>
                    <p className="mt-1">{m[2]}</p>
                  </div>
                ) : <p key={i}>{baris}</p>;
              })
            )}
            <p className="text-xs opacity-70">Info dari AI, bisa salah. Cek lagi sebelum dipakai debat.</p>
          </div>
          {cari && (
            <form onSubmit={tanyaAI} className="flex gap-2 border-t-[3px] border-black p-2">
              <input className="isian min-w-0 flex-1" maxLength={200} placeholder="Tanya soal karakter..." value={tanya} onChange={(e) => setTanya(e.target.value)} />
              <button type="submit" className="tombol merah shrink-0" disabled={mikir || !tanya.trim()}>Cari</button>
            </form>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border-[3px] border-black bg-[#efe9df] p-3 shadow-[4px_4px_0_#111] sm:p-5">
        <div className="mb-3 flex items-center justify-between border-b border-black/10 pb-2 text-xs font-black tracking-wider text-black/60">
          <span>DEBAT CHAT</span><span>{room?.pesan?.length || 0} / {room?.total || "—"} ARGUMEN</span>
        </div>
        <div className="min-h-[22vh] space-y-3">
          {!room?.pesan?.length && <div className="mx-auto mt-10 max-w-xs rounded-xl border border-black/10 bg-white/75 p-4 text-center text-sm font-semibold text-black/60">Chat room siap. Argumen akan muncul di sini seperti percakapan.</div>}
          {room?.pesan.map((m, i) => {
            const milikku = m.dari === room.saya;
            return (
              <div key={`${m.waktu || i}-${i}`} className={"flex " + (milikku ? "justify-end" : "justify-start")}>
                <div className={"w-fit max-w-[88%] rounded-2xl border-2 border-black/15 px-3 py-2 shadow-sm sm:max-w-[78%] " + (milikku ? "rounded-br-sm bg-[#d9fdd3]" : "rounded-bl-sm bg-white")}>
                  <p className="mb-1 text-xs font-black text-black/60">{room[m.dari]?.nama || m.dari} <span className="font-semibold">· Argumen {i + 1}</span></p>
                  <p className="break-words whitespace-pre-wrap text-sm leading-relaxed text-black">{m.teks}</p>
                  <p className="mt-1 text-right text-[10px] font-bold text-black/40">{milikku ? "TERKIRIM" : "MASUK"}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {giliranku && (
        <div className="panel sticky bottom-2 z-30 flex items-end gap-2 rounded-2xl p-2">
          <textarea
            className="isian min-w-0 flex-1"
            rows={2}
            maxLength={1500}
            placeholder="Giliranmu: argumen + feat"
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
          />
          <button
            type="button"
            className="tombol merah shrink-0"
            disabled={sibuk || !teks.trim()}
            onClick={() =>
              jalankan(async () => {
                await panggil({ aksi: "kirim", teks: teks.trim(), ...sesi });
                setTeks("");
                setRoom(await panggil({ aksi: "lihat", ...sesi }));
              })
            }
          >
            {sibuk ? "..." : "Kirim"}
          </button>
        </div>
      )}

      {room?.p2 && !giliranku && room.pesan.length < room.total && (
        <div className="panel p-3 text-center">
          <p className="judul">{room.status === "waiting" ? "MENUNGGU LAWAN" : "GILIRAN LAWAN"}</p>
          <p className="text-sm">Room diperbarui otomatis setiap beberapa detik.</p>
        </div>
      )}

      {perluJuri && (
        <div className="panel space-y-2 p-4" aria-live="polite">
          <p className="judul text-xl">⚖ AI JURI</p>
          <p className={"text-sm " + (sibuk ? "animate-pulse" : "")}>{sibuk ? "Lagi membaca argumen dan cek feat..." : "Semua argumen sudah masuk."}</p>
          <button type="button" className="tombol merah w-full" disabled={sibuk} onClick={putuskan}>{sibuk ? "Menilai..." : "Minta putusan"}</button>
        </div>
      )}

      {room?.putusan && (
        <div ref={hasilRef} className="panel dipilih scroll-mt-3 space-y-3 p-4 sm:p-5" aria-live="polite">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-full border-2 border-black bg-red-600 text-2xl text-white">⚖</span>
            <div><p className="label">HASIL RESMI · AI JURI</p><p className="judul text-2xl">{room[room.putusan.pemenang]?.nama || room.putusan.pemenang} MENANG!</p></div>
          </div>
          {room.putusan.skor && <div className="grid grid-cols-2 gap-2 text-center">{["p1", "p2"].map((p, i) => (
            <div key={p} style={{ "--tinggi": `${Math.max(20, room.putusan.skor[i])}%` }} className={"panel gelombang relative rounded-xl p-2 " + (room.putusan.pemenang === p ? "" : "kalah-ombak")}><p className="judul text-3xl">{room.putusan.skor[i]}</p><p className="text-xs font-bold">{room[p]?.nama}</p></div>
          ))}</div>}
          <div className="rounded-xl border-2 border-black/15 bg-white/70 p-3 text-sm leading-relaxed text-black">
            <p className="mb-1 font-black">ALASAN KEPUTUSAN</p><p>{pakaiNama(room.putusan.alasan)}</p>
          </div>
          {Array.isArray(room.putusan.cek) && room.putusan.cek.length > 0 && <div className="space-y-2"><p className="label">RINCIAN PENILAIAN</p>{room.putusan.cek.map((c, i) => <p key={i} className="rounded-lg bg-black/5 p-2 text-sm">• {pakaiNama(c)}</p>)}</div>}
          {room.putusan.difficulty && <p className="text-sm font-bold">Tingkat debat: {room.putusan.difficulty}</p>}
        </div>
      )}

      {pesan && !(room?.putusan && /menilai/i.test(pesan)) && <p role="alert" className="balon">{pesan}</p>}

      <button
        type="button"
        className="tombol w-full"
        disabled={sibuk}
        onClick={() => simpan(null)}
      >
        Keluar room
      </button>
    </section>
  );
}
