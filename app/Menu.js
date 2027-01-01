"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ROSTER } from "./roster";
import Peringkat from "./Peringkat";
import { PilihTema } from "./Tema";

const GAYA = `main header{position:relative;padding-left:4.5rem}
.m-tombol{transition:scale .12s}
.m-tombol:active{scale:.9}
.m-garis{position:absolute;inset:-150%;background:repeating-conic-gradient(#fff3 0 3deg,transparent 3deg 11deg);animation:m-putar 40s linear infinite;pointer-events:none}
@keyframes m-putar{to{rotate:1turn}}
.m-masuk{animation:m-masuk .35s cubic-bezier(.22,1,.36,1) backwards}
@keyframes m-masuk{from{opacity:0;transform:translateY(14px) scale(.97)}}
.m-titik{animation:m-titik 1.2s ease-in-out infinite alternate}
@keyframes m-titik{to{scale:1.35}}
aside.m-panel{transition:translate .45s cubic-bezier(.2,.9,.3,1.15),transform .45s cubic-bezier(.2,.9,.3,1.15),width .4s cubic-bezier(.2,.9,.3,1.3)}
.m-item{animation:m-item .5s cubic-bezier(.2,.9,.3,1.4) backwards}
@keyframes m-item{from{opacity:0;translate:-60px 0}}
.m-hentak{animation:m-hentak .5s .1s backwards}
@keyframes m-hentak{from{opacity:0;scale:2;rotate:-8deg}}
.m-goyang{animation:m-goyang .5s}
@keyframes m-goyang{30%{rotate:-20deg;scale:1.3}60%{rotate:15deg}}
aside .u-pita{animation:u-buka .7s cubic-bezier(.22,1,.36,1) backwards}
.u-pita::before{content:'';position:absolute;inset:0 -200px 0 0;background:repeating-linear-gradient(0deg,transparent 0 11px,#fff5 11px 13px,transparent 13px 29px);mask:linear-gradient(90deg,#000,transparent 80%);animation:u-laju .35s linear infinite}
.u-toa{animation:u-kiri .7s .25s cubic-bezier(.22,1,.36,1) backwards}
.u-judul{animation:u-kanan .7s .4s cubic-bezier(.22,1,.36,1) backwards}
.u-gel{animation:u-gel .7s infinite alternate}
.u-kartu{animation:u-naik .7s .65s cubic-bezier(.22,1,.36,1) backwards,u-gelombang 5s 1.4s ease-in-out infinite}
@keyframes u-buka{from{clip-path:inset(50% 0)}to{clip-path:inset(0)}}
@keyframes u-laju{to{translate:-200px 0}}
@keyframes u-kiri{from{opacity:0;translate:-140px 0}}
@keyframes u-kanan{from{opacity:0;translate:160px 0}}
@keyframes u-naik{from{opacity:0;translate:0 30px}}
@keyframes u-gel{from{opacity:.2;translate:-3px 0}}
@keyframes u-gelombang{25%{border-radius:30px 16px;translate:0 -5px;rotate:.6deg}75%{border-radius:16px 30px;translate:0 5px;rotate:-.6deg}}
@media (prefers-reduced-motion:reduce){aside .u-pita,.u-pita::before,.u-toa,.u-judul,.u-gel,.u-kartu{animation:none}}
html.ringan *,html.ringan *::before,html.ringan *::after{animation:none!important;transition-duration:0s!important}
@media (prefers-reduced-motion:reduce){.m-masuk,.m-titik,.m-garis,.m-item,.m-hentak,.m-goyang{animation:none}aside.m-panel{transition:none}}`;

const jam = (w) => new Date(w).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const baca = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const tulis = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
// waktu kabar terbaru: pengumuman atau balasan untuk pesanku
const terbaru = (d) => Math.max(0, ...d.umum.map((u) => u.waktu), ...d.pesan.filter((p) => p.punyaku).map((p) => p.waktuBalas || 0));

function Toa({ className }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="#fff" stroke="#d0021b" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M8 24h10L38 10v40L18 38H8z" />
      <path d="M15 38l4 16h9l-4-16" />
      <path className="u-gel" fill="none" stroke="currentColor" d="M45 22q6 8 0 16M52 15q11 15 0 30" />
    </svg>
  );
}

const PANDUAN = {
  "Cara Main": [
    ["🥊", "Pilih petarung", "Ketuk foto Player 1 atau Player 2, lalu pilih karakter. Bisa juga ketik namanya, atau pakai Acak."],
    ["🤖", "Lawan AI & Versi", "Lawan AI membuat AI memilih lawanmu. Versi menentukan wujud karakternya."],
    ["⚔️", "Mulai battle", "Ketuk Start DB di menu bawah, lalu konfirmasi Mulai battle."],
    ["🏆", "Baca hasil", "Ada tab Pemenang, Statistik, Cerita, dan Protes. Kalau tidak setuju, ajukan Banding."],
    ["🌐", "Main online", "Buka Online, lalu pilih Cari lawan acak, atau Buat room untuk mengajak teman."],
    ["💬", "Room DB", "Buat room, kirim undangan, masing-masing pilih karakter, lalu debat bergantian 3, 5, atau 10 ronde sesuai mode. AI Juri menentukan pemenang."],
    ["🔎", "Info & privat", "Di Room DB kamu bisa tanya AI soal karakter, dan memprivat info karaktermu dari lawan."],
  ],
  "Dasar DB": [
    ["🧬", "Versi", "Sepakati dulu wujud karakternya. Goku Saiyan biasa beda jauh dengan Goku Ultra Instinct."],
    ["📶", "Tier", "Tingkat daya hancur. Contoh skala VS Battles: 10 manusia, 7 kota, 5 planet, 3 galaksi, 2 alam semesta. Makin kecil angkanya, makin kuat."],
    ["📜", "Feat", "Bukti aksi di cerita asli. Sebut arc, episode, atau chapternya. Tanpa feat, klaimmu lemah."],
    ["🕳️", "Anti-feat", "Momen karakter terlihat lebih lemah dari klaimnya. Berguna untuk membantah."],
    ["🔗", "Scaling", "Kalau A mengalahkan B, A bisa disetarakan dengan B. Pastikan B tidak sedang lemah atau menahan diri."],
    ["🎭", "Outlier", "Feat yang jauh melenceng dari biasanya. Jangan dijadikan patokan utama."],
    ["✨", "Hax", "Kemampuan yang melewati adu kekuatan: hentikan waktu, segel, ubah realitas. Cek juga apakah lawan kebal."],
    ["⚡", "Speed equal", "Kecepatan dianggap sama supaya yang diadu teknik dan kekuatan. Sepakati sebelum mulai."],
    ["🎯", "Win condition", "Cara nyata karaktermu menang: KO, bunuh, segel, atau buat menyerah. Jelaskan langkahnya."],
    ["🚫", "NLF", "No Limit Fallacy: menganggap kemampuan tak punya batas hanya karena batasnya belum terlihat."],
    ["🤝", "Etika", "Serang argumennya, bukan orangnya. Akui kalau feat lawan memang valid."],
  ],
  "PD": [
    ["❓", "Apa itu PD", "Artinya tergantung obrolan: bisa Private Debate, Power Discussion, atau Power Level. Tanyakan dulu maksud lawan bicaramu."],
    ["🔒", "Private Debate", "Adu argumen atau scaling yang santai dan tertutup, sering jadi latihan sebelum debat resmi."],
    ["🗣️", "Power Discussion", "Ngobrolin feat, statistik, dan scaling karakter. Fokusnya bertukar info, tidak harus ada pemenang."],
    ["💪", "Power Level", "Sebutan santai untuk tingkat kekuatan. Istilah yang lebih umum: AP (daya serang), durability, atau tier."],
    ["⚖️", "Beda dengan DB", "DB mengadu dua karakter sampai ada pemenang. PD lebih longgar: latihan, diskusi, atau membandingkan kekuatan."],
  ],
};

// kotak-kotak kecil; isinya baru tampil di satu kartu saat diketuk
function CaraMain() {
  const [bab, setBab] = useState("Cara Main");
  const [pilih, setPilih] = useState(0);
  const isi = PANDUAN[bab];
  const [ikon, judul, teks] = isi[pilih];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {Object.keys(PANDUAN).map((b) => (
          <button type="button" key={b} aria-pressed={bab === b} className={"judul rounded-full border-[3px] border-black py-1 text-lg transition-colors " + (bab === b ? "bg-red-600 text-white" : "bg-white")} onClick={() => { setBab(b); setPilih(0); }}>{b}</button>
        ))}
      </div>
      <div key={bab + pilih} className="m-masuk min-h-36 rounded-2xl border-[3px] border-black bg-white p-3 shadow-[4px_4px_0_#111]" aria-live="polite">
        <p className="judul text-2xl leading-tight">{ikon} {judul}</p>
        <p className="mt-1 text-sm leading-relaxed">{teks}</p>
        <p className="mt-2 text-right text-xs font-bold opacity-50">{pilih + 1}/{isi.length}</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {isi.map(([i, j], n) => (
          <button type="button" key={j} aria-pressed={pilih === n} className={"flex flex-col items-center gap-1 rounded-xl border-2 border-black p-2 text-center text-xs font-bold leading-tight transition-transform active:scale-90 " + (pilih === n ? "bg-[#111] text-white" : "bg-white")} onClick={() => setPilih(n)}>
            <span className="text-2xl">{i}</span>{j}
          </button>
        ))}
      </div>
    </div>
  );
}

const STATUS = { tunggu: "⏳ Menunggu", masuk: "✓ Sudah masuk", belum: "✕ Belum bisa" };
const polos = (t) => String(t).toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
const NAMA = new Map(ROSTER.map((n) => [polos(n), n]));
const WARNA = { tunggu: "#9ca3af", masuk: "#15803d", belum: "#b91c1c" };
// tanda dari admin menang; kalau belum ditandai, cocokkan dengan daftar karakter
const statusUsul = (p) => p.status || (NAMA.has(polos(p.teks)) ? "masuk" : "tunggu");

export default function Menu() {
  const [saring, setSaring] = useState("semua");
  const [buka, setBuka] = useState(false);
  const [tab, setTab] = useState("chat");
  const [data, setData] = useState({ pesan: [], umum: [], admin: false });
  const [sandi, setSandi] = useState("");
  const [form, setForm] = useState({ nama: "", teks: "", jenis: "Ide", privat: false });
  const [balas, setBalas] = useState({});
  const [info, setInfo] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [dilihat, setDilihat] = useState(Infinity);
  const [batasBaru, setBatasBaru] = useState(Infinity);
  const ketuk = useRef({ n: 0, t: 0 });
  const [pintu, setPintu] = useState(false); // tab admin tersembunyi
  const area = useRef(null);
  const [geser, setGeser] = useState(0); // geser ke kiri untuk menutup
  const awal = useRef(null);
  const [layar, setLayar] = useState(null); // area yang tidak tertutup keyboard
  useEffect(() => {
    const vv = window.visualViewport;
    if (!buka || !vv) return setLayar(null);
    const ukur = () => setLayar({ top: vv.offsetTop, height: vv.height, bottom: "auto" });
    ukur();
    vv.addEventListener("resize", ukur);
    vv.addEventListener("scroll", ukur);
    return () => { vv.removeEventListener("resize", ukur); vv.removeEventListener("scroll", ukur); };
  }, [buka]);
  const mulai = (e) => { awal.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const gerak = (e) => {
    if (!awal.current) return;
    const dx = e.touches[0].clientX - awal.current.x, dy = e.touches[0].clientY - awal.current.y;
    setGeser(dx < 0 && Math.abs(dx) > Math.abs(dy) ? dx : 0);
  };
  const lepas = () => { if (geser < -80) setBuka(false); setGeser(0); awal.current = null; };
  const [ruang, setRuang] = useState("publik"); // publik atau privat
  const privat = ruang === "privat";
  const [lihatDaftar, setLihatDaftar] = useState(true); // daftar pilihan atau isinya
  const [ciut, setCiut] = useState(false);
  const daftar = data.pesan.filter((p) => !!p.privat === privat && p.jenis !== "Karakter");
  const usulan = data.pesan.filter((p) => p.jenis === "Karakter" && !p.privat).sort((a, z) => z.setuju - a.setuju);
  const [usul, setUsul] = useState("");
  const [riwayat, setRiwayat] = useState([]);
  const [ringan, setRingan] = useState(false);
  const [bisu, setBisu] = useState(false);
  useEffect(() => { setRingan(baca("ringan") === "1"); }, []);
  useEffect(() => { document.documentElement.classList.toggle("ringan", ringan); }, [ringan]);

  const panggil = async (isi = {}, pakaiSandi = data.admin ? sandi : "", diam = false) => {
    if (!diam) { setSibuk(true); setInfo(""); }
    let ok = false;
    try {
      let saya = baca("menu-saya");
      if (!saya) tulis("menu-saya", (saya = crypto.randomUUID()));
      const res = await fetch("/api/menu", { method: "POST", body: JSON.stringify({ aksi: "lihat", saya, sandi: pakaiSandi, ...isi }) });
      const d = await res.json();
      if (res.ok) { setData(d); ok = true; } else if (!diam) setInfo(d.error);
    } catch { if (!diam) setInfo("Gagal terhubung."); }
    if (!diam) setSibuk(false);
    return ok;
  };

  useEffect(() => {
    setDilihat(Number(baca("menu-dilihat")) || 0);
    setForm((f) => ({ ...f, nama: baca("menu-nama") }));
  }, []);
  // jarang-jarang saja supaya kuota database hemat
  useEffect(() => {
    const cek = () => { if (!document.hidden) panggil({}, data.admin ? sandi : "", true); };
    if (buka) panggil(); else cek();
    const t = setInterval(cek, buka ? 20000 : 180000);
    return () => clearInterval(t);
  }, [buka, data.admin]);

  const kabar = terbaru(data);
  useEffect(() => {
    if (buka && kabar > dilihat) { setDilihat(kabar); tulis("menu-dilihat", kabar); }
  }, [buka, kabar]);
  useEffect(() => {
    if (buka && area.current) area.current.scrollTop = tab === "chat" ? area.current.scrollHeight : 0;
  }, [buka, tab, ruang, data.pesan.length, lihatDaftar]);

  // tombol menu ditaruh di dalam judul halaman, jadi diam di tempatnya tanpa mengikuti geseran
  const [judulHalaman, setJudulHalaman] = useState(null);
  useEffect(() => { setJudulHalaman(document.querySelector("main header")); }, []);
  const bukaMenu = () => { setBatasBaru(dilihat); setLihatDaftar(true); setBuka(true); };
  const ketukJudul = () => {
    const k = ketuk.current, kini = Date.now();
    k.n = kini - k.t < 1000 ? k.n + 1 : 1;
    k.t = kini;
    if (k.n >= 5) { setPintu(true); setTab("admin"); setLihatDaftar(false); }
  };
  const kirim = async (e) => {
    e.preventDefault();
    if (sibuk || form.teks.trim().length < 5) return;
    tulis("menu-nama", form.nama);
    if (await panggil({ aksi: "kirim", ...form, privat })) setForm({ ...form, teks: "" });
  };

  // angka = yang belum dibaca; hilang setelah isinya dibuka
  const [sudah, setSudah] = useState(null);
  useEffect(() => {
    try { setSudah(JSON.parse(baca("menu-sudah")) || {}); } catch { setSudah({}); }
  }, []);
  const waktuIsi = (kunci) => kunci === "umum"
    ? data.umum.map((u) => u.waktu)
    : data.pesan.filter((p) => !!p.privat === (kunci === "privat") && p.jenis !== "Karakter")
        .map((p) => Math.max(p.punyaku ? 0 : Number(p.id.split("-")[0]), p.waktuBalas || 0));
  const belum = (kunci) => (sudah ? waktuIsi(kunci).filter((w) => w > (sudah[kunci] || 0)).length : 0);
  useEffect(() => {
    if (!buka || lihatDaftar || !sudah || (tab !== "chat" && tab !== "umum")) return;
    const kunci = tab === "umum" ? "umum" : ruang;
    const baru = Math.max(0, ...waktuIsi(kunci));
    if (baru <= (sudah[kunci] || 0)) return;
    const isi = { ...sudah, [kunci]: baru };
    setSudah(isi);
    tulis("menu-sudah", JSON.stringify(isi));
  }, [buka, lihatDaftar, tab, ruang, data, sudah]);
  const pilihan = [
    { ikon: "💬", label: "Chat Publik", tab: "chat", ruang: "publik", n: belum("publik") },
    { ikon: "🔒", label: "Chat Pribadi", tab: "chat", ruang: "privat", n: belum("privat") },
    { ikon: "📢", label: "Pengumuman", tab: "umum", n: belum("umum") },
    { ikon: "📜", label: "Riwayat Battle", tab: "riwayat" },
    { ikon: "➕", label: "Request Karakter", tab: "request" },
    { ikon: "🏆", label: "Papan Peringkat", tab: "peringkat" },
    { ikon: "⚙️", label: "Pengaturan", tab: "atur" },
    { ikon: "❓", label: "Cara Main", tab: "cara" },
    ...(pintu || data.admin ? [{ ikon: "🔑", label: "Admin", tab: "admin" }] : []),
  ];
  const aktif = (m) => tab === m.tab && (!m.ruang || ruang === m.ruang);
  const kecil = lihatDaftar && ciut;
  const suara = useRef(null);
  // wuush, dum, ting-ting; ikut tombol bisu yang sudah ada
  const bunyiInfo = () => {
    if (baca("mute") === "1") return;
    try {
      const a = (suara.current ??= new AudioContext());
      a.resume();
      [[0, 120, 1400, .35, "sawtooth", .12], [.4, 180, 45, .45, "sine", .7], [.65, 784, 784, .18, "triangle", .3], [.8, 1175, 1175, .35, "triangle", .3]].forEach(([t, dari, ke, lama, jenis, keras]) => {
        const o = a.createOscillator(), g = a.createGain(), mulaiPada = a.currentTime + t;
        o.type = jenis;
        o.frequency.setValueAtTime(dari, mulaiPada);
        o.frequency.exponentialRampToValueAtTime(ke, mulaiPada + lama);
        g.gain.setValueAtTime(keras, mulaiPada);
        g.gain.exponentialRampToValueAtTime(.001, mulaiPada + lama);
        o.connect(g).connect(a.destination);
        o.start(mulaiPada);
        o.stop(mulaiPada + lama);
      });
    } catch {}
  };
  const [ulang, setUlang] = useState(0);
  const [tulisBaru, setTulisBaru] = useState(false);
  const [semuaUmum, setSemuaUmum] = useState(false);
  const [yakin, setYakin] = useState(null);
  const putarInfo = () => { setUlang((n) => n + 1); bunyiInfo(); };
  const pilih = (m) => { if (m.tab === "umum") bunyiInfo();
    if (m.tab === "atur") setBisu(baca("mute") === "1");
    if (m.tab === "riwayat") { try { setRiwayat(JSON.parse(baca("riwayat")) || []); } catch { setRiwayat([]); } } setTab(m.tab); if (m.ruang) setRuang(m.ruang); setLihatDaftar(false); };
  const chip = (aktif) => "rounded-full border-2 border-black px-3 py-1 text-xs font-bold transition-colors " + (aktif ? "bg-red-600 text-white" : "bg-white");

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GAYA }} />
      {judulHalaman && createPortal(
      <button type="button" aria-label="Buka menu" className="m-tombol absolute left-0 top-1 z-10 grid size-[52px] -rotate-3 place-items-center rounded-2xl border-[3px] border-black bg-red-600 shadow-[4px_4px_0_#111]" onClick={bukaMenu}>
        <svg viewBox="0 0 30 30" aria-hidden="true" className="size-8" fill="#fff"><path d="M3 8L29 3 24 9 3 10zM1 16l23-3-5 6-18 1zM6 24l21-3-6 6-15-1z" /></svg>
        {kabar > dilihat && <span aria-label="Ada kabar baru" className="m-titik absolute -right-1 -top-1 size-4 rounded-full border-2 border-black bg-yellow-300" />}
      </button>,
        judulHalaman
      )}
      <div className={"fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 " + (buka ? "" : "pointer-events-none opacity-0")} onClick={() => setBuka(false)} />
      <aside inert={!buka} onTouchStart={mulai} onTouchMove={gerak} onTouchEnd={lepas} onTouchCancel={lepas} style={{ ...layar, touchAction: "pan-y", ...(buka && geser ? { transform: `translateX(${geser}px)`, transition: "none" } : {}) }} className={"m-panel fixed inset-y-0 left-0 z-50 flex max-w-sm " + (kecil ? "w-[76px] " : lihatDaftar ? "w-[270px] " : "w-[90%] ") + "flex-col overflow-hidden rounded-r-3xl border-r-4 border-black bg-[#efe9df] text-black transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] " + (buka ? "" : "-translate-x-full")}>
        <div className="relative flex shrink-0 items-center justify-between overflow-hidden bg-red-600 px-4 pb-6 pt-3 text-white [clip-path:polygon(0_0,100%_0,100%_100%,0_calc(100%-14px))]">
          <span aria-hidden="true" className="m-garis" />
          <button type="button" aria-label={lihatDaftar ? "Ciutkan menu" : "Kembali ke daftar menu"} className="relative grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-black bg-white text-2xl font-black text-black shadow-[3px_3px_0_#111] transition-transform active:scale-90" onClick={() => (lihatDaftar ? setCiut(!ciut) : setLihatDaftar(true))}>{lihatDaftar ? "⇆" : <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12H5M11 5l-7 7 7 7" /></svg>}</button>
          {!kecil && (<>
            <div onClick={() => { ketukJudul(); if (!lihatDaftar && tab === "umum") putarInfo(); }} className="relative min-w-0 flex-1 select-none px-3">
              <p key={lihatDaftar ? "menu" : tab + ruang} className="m-hentak judul -rotate-3 whitespace-nowrap text-3xl leading-none [text-shadow:2px_2px_0_#111]">{lihatDaftar ? "MENU" : pilihan.find(aktif)?.label}</p>
              <p className="text-xs font-bold opacity-90">{data.admin ? "Mode admin" : "ZaswinDBA"}</p>
            </div>
            <button type="button" aria-label="Tutup menu" className="relative grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-black bg-[#111] text-white shadow-[3px_3px_0_#fff] transition-transform active:scale-90" onClick={() => setBuka(false)}><svg viewBox="0 0 24 24" aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </>)}
        </div>

        {lihatDaftar && (
          <nav key={String(buka)} className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
            {pilihan.map((m, i) => (
              <button type="button" key={m.label} aria-label={m.label} style={{ animationDelay: `${i * 80}ms` }} className={"m-item judul flex w-full items-center gap-3 whitespace-nowrap rounded-2xl border-2 px-3 py-3 text-xl " + (aktif(m) ? "border-black bg-white text-red-600 shadow-[3px_3px_0_#111]" : "border-transparent")} onClick={() => pilih(m)}>
                <span className={"grid w-7 shrink-0 place-items-center text-black " + (aktif(m) ? "m-goyang" : "")}>{m.tab === "umum" ? <Toa className="size-7" /> : m.ikon}</span>
                {!ciut && <span>{m.label}</span>}
                {!ciut && m.n > 0 && <span className="ml-auto rounded-full bg-red-600 px-2 text-sm text-white">{m.n}</span>}
              </button>
            ))}
          </nav>
        )}

        {info && <p role="alert" className="m-masuk mx-2 rounded-xl border-2 border-black bg-white p-2 text-sm">{info}</p>}

        {!lihatDaftar && tab === "chat" && privat && <p className="px-3 text-center text-sm">{data.admin ? "Pesan pribadi dari pemain, balasanmu cuma dilihat pengirimnya." : "Cuma kamu dan admin yang bisa lihat."}</p>}

        {!lihatDaftar && <div ref={area} key={tab + ruang} className="min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden overscroll-contain p-3">
          {tab === "chat" && [...daftar].reverse().map((p, i) => (
            <div key={p.id} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }} className={"m-masuk flex flex-col gap-1 " + (p.punyaku ? "items-end" : "items-start")}>
              <div className={"relative max-w-[85%] rounded-2xl border-2 border-black px-3 py-2 text-sm shadow-[2px_2px_0_#111] " + (p.punyaku ? "rounded-br-sm bg-[#111] text-white" : "ml-10 rounded-bl-sm bg-white")}>
                {!p.punyaku && <span aria-hidden="true" className="judul absolute -left-10 bottom-0 grid size-8 place-items-center rounded-full border-2 border-black bg-red-600 text-lg text-white">{p.nama.charAt(0).toUpperCase()}</span>}
                <p className={"judul text-lg leading-tight " + (p.punyaku ? "text-yellow-300" : "text-red-600")}>{p.nama} <span className="text-sm opacity-70">· {p.jenis}</span></p>
                <p className="whitespace-pre-wrap break-words">{p.teks}</p>
                <p className="text-right text-xs opacity-70">{jam(Number(p.id.split("-")[0]))}</p>
              </div>
              {p.balasan && (
                <div className="ml-4 max-w-[85%] rounded-2xl rounded-tl-sm border-2 border-black bg-[#111] px-3 py-2 text-sm text-white">
                  <p className="text-xs font-black text-yellow-300">Admin Zasky ✔️✔️</p>
                  <p className="whitespace-pre-wrap break-words">{p.balasan}</p>
                </div>
              )}
              {!p.privat && <button type="button" disabled={sibuk} className={chip(false) + " active:scale-90"} onClick={() => panggil({ aksi: "setuju", id: p.id })}>👍 {p.setuju} sependapat</button>}
              {data.admin && (
                <div className="flex w-full gap-1">
                  <input className="isian min-w-0 flex-1 !py-1 text-sm" placeholder="Balas..." maxLength={500} value={balas[p.id] ?? ""} onChange={(e) => setBalas({ ...balas, [p.id]: e.target.value })} />
                  <button type="button" className={chip(true)} disabled={sibuk || !balas[p.id]?.trim()} onClick={async () => { if (await panggil({ aksi: "balas", id: p.id, teks: balas[p.id] })) setBalas({ ...balas, [p.id]: "" }); }}>Balas</button>
                  <button type="button" aria-label="Hapus pesan" className={chip(false)} disabled={sibuk} onClick={() => panggil({ aksi: "hapus", id: p.id })}>🗑️</button>
                </div>
              )}
            </div>
          ))}
          {tab === "chat" && !daftar.length && <p className="p-6 text-center text-sm">{sibuk ? "Memuat..." : "Belum ada pesan. Jadi yang pertama!"}</p>}

          {tab === "riwayat" && (<>
            {riwayat.map((r, i) => {
              const h = r.hasil, menang = h[h.winner]?.name;
              return (
                <div key={r.waktu} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }} className="m-masuk rounded-2xl border-[3px] border-black bg-white p-3 shadow-[4px_4px_0_#111]">
                  <p className="judul text-xl leading-tight">{h.p1.name} <span className="text-red-600">VS</span> {h.p2.name}</p>
                  <p className="text-sm">🏆 {menang}</p>
                  <p className="text-right text-xs opacity-70">{jam(r.waktu)}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className={chip(true)} onClick={() => { window.dispatchEvent(new CustomEvent("buka-riwayat", { detail: h })); setBuka(false); }}>Buka</button>
                    <button type="button" className={chip(false)} onClick={async () => {
                      const teks = `${h.p1.name} VS ${h.p2.name}, pemenangnya ${menang}! ${location.origin}`;
                      try { if (navigator.share) await navigator.share({ text: teks }); else { await navigator.clipboard.writeText(teks); setInfo("Teks disalin."); } } catch {}
                    }}>Bagikan</button>
                  </div>
                </div>
              );
            })}
            {!riwayat.length && <p className="p-6 text-center">Belum ada battle. Mainkan satu dulu di Arena!</p>}
          </>)}

          {tab === "peringkat" && <Peringkat sandi={data.admin ? sandi : ""} />}

          {tab === "request" && (<>
            <div className="grid grid-cols-4 overflow-hidden rounded-xl border-2 border-black bg-white shadow-[2px_2px_0_#111] shrink-0">
              {[["semua", "Semua"], ["tunggu", "Menunggu"], ["masuk", "Masuk"], ["belum", "Belum"]].map(([k, label], n) => (
                <button key={k} type="button" aria-pressed={saring === k} onClick={() => setSaring(k)} className={"flex flex-col items-center py-1 transition-colors duration-300 active:scale-95 " + (n ? "border-l-2 border-black " : "") + (saring === k ? "bg-red-600 text-white" : "text-black")}>
                  <span className={"judul text-lg leading-none " + (saring === k ? "angka-goyang" : "")}>{k === "semua" ? usulan.length : usulan.filter((p) => statusUsul(p) === k).length}</span>
                  <span className="text-[10px] font-bold">{label}</span>
                </button>
              ))}
            </div>
            {usulan.filter((p) => saring === "semua" || statusUsul(p) === saring).map((p, i) => (
              <div key={p.id} className="goyang shrink-0" style={{ animationDelay: `${(i % 4) * -1.2}s` }}>
              <div style={{ animationDelay: `${Math.min(i, 8) * 60}ms`, borderLeftWidth: 10, borderLeftColor: WARNA[statusUsul(p)] }} className="m-masuk relative flex items-center gap-2 rounded-2xl border-[3px] border-black bg-white p-3 shadow-[4px_4px_0_#111]">
                {statusUsul(p) === "masuk" && <span className="judul pointer-events-none absolute -top-3 right-2 rotate-6 border-[3px] border-green-700 bg-white px-2 text-green-700">SUDAH MASUK!</span>}
                <div className="min-w-0 flex-1">
                  <p className="judul break-words text-xl leading-tight">{p.teks}</p>
                  <p className="text-xs opacity-70">usul {p.nama}</p>
                  {!data.admin && <p className={"text-sm font-bold " + { masuk: "text-green-700", belum: "text-red-700", tunggu: "text-gray-600" }[statusUsul(p)]}>{STATUS[statusUsul(p)]}</p>}
                  {p.catatan && <p className="text-sm">📝 {p.catatan}</p>}
                  {data.admin && <button type="button" disabled={sibuk} className={chip(false) + " mt-1 mr-1"} onClick={() => { const t = window.prompt("Catatan admin (kosongkan buat hapus)", p.catatan || ""); if (t !== null) panggil({ aksi: "catatan", id: p.id, teks: t }); }}>📝 Catatan</button>}
                  {statusUsul(p) === "masuk" && NAMA.has(polos(p.teks)) && <button type="button" className={chip(false) + " mt-1"} onClick={() => { setBuka(false); window.dispatchEvent(new CustomEvent("lihat-karakter", { detail: NAMA.get(polos(p.teks)) })); }}>Lihat karakter</button>}
                  {data.admin && (
                    <select aria-label="Ubah status" disabled={sibuk} className="isian mt-1 text-sm" value={statusUsul(p)} onChange={(e) => panggil({ aksi: "status", id: p.id, status: e.target.value })}>
                      {Object.entries(STATUS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                    </select>
                  )}
                </div>
                <button type="button" disabled={sibuk} className={chip(false) + " shrink-0 active:scale-90"} onClick={() => panggil({ aksi: "setuju", id: p.id })}>👍 {p.setuju}</button>
                {data.admin && <button type="button" aria-label="Hapus usulan" disabled={sibuk} className={chip(false)} onClick={() => panggil({ aksi: "hapus", id: p.id })}>🗑️</button>}
                <span aria-hidden="true" className="riak" />
              </div>
              </div>
            ))}
            {!usulan.length && <p className="p-6 text-center">{sibuk ? "Memuat..." : "Belum ada usulan. Usulkan jagoanmu!"}</p>}
          </>)}

          {tab === "atur" && (<>
            <PilihTema />
            {[
              // tombol suara asli di halaman yang ditekan, supaya keduanya selalu sama
              ["🔊 Suara", !bisu, () => { document.querySelector('button[aria-label$="suara"]')?.click(); setBisu(baca("mute") === "1"); }],
              ["✨ Animasi", !ringan, () => { tulis("ringan", ringan ? "0" : "1"); setRingan(!ringan); }],
            ].map(([label, nyala, ganti]) => (
              <button type="button" role="switch" aria-checked={nyala} key={label} onClick={ganti} className="flex w-full items-center justify-between rounded-2xl border-[3px] border-black bg-white p-3 shadow-[4px_4px_0_#111]">
                <span className="judul text-xl">{label}</span>
                <span className={"judul rounded-full border-2 border-black px-4 py-1 " + (nyala ? "bg-red-600 text-white" : "bg-white")}>{nyala ? "ON" : "OFF"}</span>
              </button>
            ))}
            <p className="text-sm">HP terasa lag? Matikan animasi.</p>
            <label className="block rounded-2xl border-[3px] border-black bg-white p-3 shadow-[4px_4px_0_#111]">
              <span className="judul text-xl">👤 Namamu</span>
              <input className="isian mt-2 w-full" maxLength={20} placeholder="Dipakai di chat dan usulan" value={form.nama} onChange={(e) => { setForm({ ...form, nama: e.target.value }); tulis("menu-nama", e.target.value); }} />
            </label>
          </>)}

          {tab === "cara" && <CaraMain />}

          {tab === "umum" && (<>
            {data.admin && (<>
              <button type="button" aria-expanded={tulisBaru} className={chip(false)} onClick={() => setTulisBaru(!tulisBaru)}>{tulisBaru ? "Tutup" : "✏️ Buat pengumuman"}</button>
              {tulisBaru && (<>
                <textarea className="isian" rows={3} maxLength={500} placeholder="Tulis pengumuman" value={balas.umum ?? ""} onChange={(e) => setBalas({ ...balas, umum: e.target.value })} />
                <button type="button" disabled={sibuk || !balas.umum?.trim()} className="tombol merah w-full" onClick={async () => { if (await panggil({ aksi: "umumkan", teks: balas.umum })) { setBalas({ ...balas, umum: "" }); setTulisBaru(false); } }}>Umumkan</button>
              </>)}
            </>)}
            {data.umum.length > 0 && (
              <div key={ulang} className="space-y-6">
                <div onClick={putarInfo} className="u-pita relative -mx-6 mt-4 h-40 -skew-y-6 overflow-hidden border-y-[6px] border-red-600 bg-[#111] text-white">
                  <Toa className="u-toa absolute left-12 top-7 size-24" />
                  <p className="u-judul judul absolute right-10 top-8 text-right text-4xl leading-none [text-shadow:4px_4px_0_#d0021b]">INFO<br />BARU!</p>
                </div>
                {data.umum.slice(0, semuaUmum ? undefined : 2).map((u, i) => (
                  <div key={u.waktu} className={(i === 0 ? "u-kartu" : "m-masuk") + " mr-2 rounded-2xl border-[3px] border-black bg-white p-4 shadow-[6px_6px_0_#d0021b]" + (i > 1 ? " text-sm" : "")}>
                    <div className="flex items-center justify-between">
                      <p className="judul text-xl text-red-600">Admin Zasky</p>
                      {u.waktu > batasBaru && <span className="rounded-full bg-red-600 px-2 text-xs font-black text-white">BARU</span>}
                    </div>
                    <p className={"whitespace-pre-wrap break-words " + (i > 1 ? "text-sm" : "text-lg")}>{u.teks}</p>
                    <p className="pt-2 text-right text-xs opacity-70">{jam(u.waktu)}</p>
                    {data.admin && (
                      <button type="button" disabled={sibuk} className={chip(yakin === u.waktu)} onClick={async () => { if (yakin !== u.waktu) return setYakin(u.waktu); if (await panggil({ aksi: "hapusUmum", waktu: u.waktu })) setYakin(null); }}>{yakin === u.waktu ? "Ketuk lagi untuk hapus" : "🗑️ Hapus"}</button>
                    )}
                  </div>
                ))}
                {data.umum.length > 2 && (
                  <button type="button" className={chip(false) + " mx-auto block"} onClick={() => setSemuaUmum(!semuaUmum)}>{semuaUmum ? "Sembunyikan yang lama" : `Lihat yang lama (${data.umum.length - 2})`}</button>
                )}
              </div>
            )}
            {!data.umum.length && <p className="p-6 text-center text-sm">Belum ada pengumuman.</p>}
          </>)}

          {tab === "admin" && (data.admin ? (
            <button type="button" className="tombol w-full" onClick={() => { setSandi(""); setPintu(false); setTab("chat"); panggil({}, ""); }}>Keluar admin</button>
          ) : (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); panggil({}, sandi); }}>
              <input className="isian" type="password" placeholder="Password admin" value={sandi} onChange={(e) => setSandi(e.target.value)} />
              <button type="submit" disabled={sibuk || !sandi} className="tombol merah w-full">Masuk</button>
            </form>
          ))}
        </div>}

        {!lihatDaftar && tab === "request" && (
          <form className="relative space-y-2 bg-white p-2" onSubmit={async (e) => {
            e.preventDefault();
            if (sibuk || usul.trim().length < 2) return;
            tulis("menu-nama", form.nama);
            if (await panggil({ aksi: "kirim", nama: form.nama, teks: usul, jenis: "Karakter", privat: false })) setUsul("");
          }}>
            <svg aria-hidden="true" viewBox="0 0 200 20" preserveAspectRatio="none" className="gelombang">
              <path className="belakang" d="M0 10 Q25 -2 50 10 T100 10 T150 10 T200 10 T250 10 T300 10 V20 H0 Z" />
              <path className="depan" d="M0 12 Q25 4 50 12 T100 12 T150 12 T200 12 T250 12 T300 12 V20 H0 Z" />
            </svg>
            <input aria-label="Nama" className="w-full border-b-2 border-black bg-transparent px-1 text-sm outline-none" placeholder="Namamu" maxLength={20} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            <div className="flex gap-2">
              <input className="isian min-w-0 flex-1" maxLength={80} placeholder="Nama karakter (dan asalnya)" value={usul} onChange={(e) => setUsul(e.target.value)} />
              <button type="submit" aria-label="Kirim usulan" className="grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-black bg-red-600 text-xl text-white active:scale-90 disabled:opacity-40" disabled={sibuk || usul.trim().length < 2}>➤</button>
            </div>
          </form>
        )}

        {!lihatDaftar && tab === "chat" && !data.admin && (
          <form onSubmit={kirim} className="space-y-2 border-t-4 border-black bg-white p-2">
            <div className="flex flex-wrap items-center gap-1">
              {["Ide", "Protes", "Bug"].map((j) => (
                <button type="button" key={j} aria-pressed={form.jenis === j} className={chip(form.jenis === j)} onClick={() => setForm({ ...form, jenis: j })}>{j}</button>
              ))}
              <input aria-label="Nama" className="min-w-0 flex-1 border-b-2 border-black bg-transparent px-1 text-xs outline-none" placeholder="Namamu" maxLength={20} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <input className="isian min-w-0 flex-1" maxLength={500} placeholder={privat ? "Pesan pribadi ke admin..." : "Tulis ke semua orang..."} value={form.teks} onChange={(e) => setForm({ ...form, teks: e.target.value })} />
              <button type="submit" aria-label="Kirim" className="grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-black bg-red-600 text-xl text-white transition-transform active:scale-90 disabled:opacity-40" disabled={sibuk || form.teks.trim().length < 5}>➤</button>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}
