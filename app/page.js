"use client";
import { useEffect, useRef, useState } from "react";

const ROSTER = ["SCP-682", "Sun Wukong", "Saitama", "Sung Jin-Woo", "Goku", "Gojo Satoru", "Kratos", "Superman", "Rimuru Tempest", "Anos Voldigoad", "Doom Slayer", "Madara Uchiha"];
const STEPS = ["Menganalisis data VS Battles Wiki...", "Menghitung kecepatan dan Tier...", "Membandingkan kemampuan...", "Mensimulasikan pertarungan..."];
// Foto: public/foto, lalu AniList, lalu Wikipedia, lalu huruf awal
const BUKAN_ANIME = ["SCP-682", "Superman", "Kratos", "Doom Slayer", "Sun Wukong"];
const cache = new Map();
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ");

const JUDUL_WIKI = { Kratos: "Kratos (God of War)", "Doom Slayer": "Doomguy", Superman: "Superman" };

async function cariFoto(name) {
  // foto sendiri di public/foto menang duluan, mis. sung-jin-woo.jpg
  const lokal = `/foto/${norm(name).trim().replace(/ +/g, "-")}.jpg`;
  try {
    if ((await fetch(lokal, { method: "HEAD" })).ok) return lokal;
  } catch {}
  if (!BUKAN_ANIME.includes(name)) {
    try {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "query($q:String){Character(search:$q,sort:FAVOURITES_DESC){name{full}image{large}}}", variables: { q: name } }),
      });
      const c = (await res.json()).data?.Character;
      if (c && norm(name).split(" ").some((k) => k.length > 2 && norm(c.name.full).includes(k))) return c.image.large;
    } catch {}
  }
  const cari = JUDUL_WIKI[name]
    ? `titles=${encodeURIComponent(JUDUL_WIKI[name])}&redirects=1&pilicense=any`
    : `generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(name)}`;
  try {
    const d = await (await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&pithumbsize=500&${cari}`)).json();
    return Object.values(d.query?.pages ?? {})[0]?.thumbnail?.source ?? "";
  } catch {
    return "";
  }
}

// ikon garis ala Lucide
const PATH = {
  dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01",
  bot: "M12 8V4M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13v2M15 13v2",
  swords: "M14 4h6v6L8 22l-6-6zM4 4h4l12 12-4 4L4 8z",
  on: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
  off: "M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6",
  redo: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
};
const Icon = ({ n }) => (
  <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATH[n]} /></svg>
);

const siap = new Map();
function Face({ name, className }) {
  const [, segar] = useState(0);
  useEffect(() => {
    if (!name || siap.has(name)) return;
    let aktif = true;
    const t = setTimeout(() => {
      if (!cache.has(name)) cache.set(name, cariFoto(name));
      cache.get(name).then((u) => { siap.set(name, u); aktif && segar((n) => n + 1); });
    }, ROSTER.includes(name) ? 0 : 600);
    return () => { aktif = false; clearTimeout(t); };
  }, [name]);
  const src = siap.get(name);
  return (
    <span className={"grid place-items-center overflow-hidden bg-white/5 " + className}>
      {src ? <img key={src} src={src} alt={name} className="size-full object-cover object-top" /> : <span className="vs text-4xl">{name?.[0] ?? "?"}</span>}
    </span>
  );
}

// partikel + suara untuk semua tombol
function Efek() {
  const ref = useRef(null);
  const audio = useRef(null);
  const bisu = useRef(false);
  const [mute, setMute] = useState(false);
  useEffect(() => {
    try { bisu.current = localStorage.getItem("mute") === "1"; setMute(bisu.current); } catch {}
    const kanvas = ref.current, c = kanvas.getContext("2d");
    const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let bintik = [], id = 0;
    const gambar = () => {
      c.clearRect(0, 0, kanvas.width, kanvas.height);
      c.globalCompositeOperation = "lighter";
      bintik = bintik.filter((p) => (p.umur -= 0.025) > 0);
      for (const p of bintik) {
        p.vy += 0.18; p.x += p.vx; p.y += p.vy;
        c.globalAlpha = p.umur; c.fillStyle = p.warna;
        c.beginPath(); c.arc(p.x, p.y, 3 * p.umur + 1, 0, 7); c.fill();
      }
      id = bintik.length ? requestAnimationFrame(gambar) : 0;
    };
    const bunyi = () => {
      if (bisu.current) return;
      const a = (audio.current ??= new AudioContext());
      a.resume();
      const nada = [523, 587, 659, 784, 880][Math.floor(Math.random() * 5)];
      [1, 2].forEach((k) => {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.value = nada * k;
        g.gain.setValueAtTime(0.12 / k, a.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.25);
        o.connect(g).connect(a.destination);
        o.start(); o.stop(a.currentTime + 0.25);
      });
    };
    // "click" dipakai agar menggeser layar tidak ikut memicu efek
    const klik = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      bunyi();
      if (tenang) return;
      const r = b.getBoundingClientRect();
      const x = e.clientX || r.x + r.width / 2, y = e.clientY || r.y + r.height / 2;
      kanvas.width = innerWidth; kanvas.height = innerHeight;
      for (let i = 0; i < 18; i++) bintik.push({ x, y, umur: 1, vx: (Math.random() - 0.5) * 8, vy: Math.random() * -7, warna: i % 2 ? "#5aa2ff" : "#ff4d6d" });
      if (!id) id = requestAnimationFrame(gambar);
    };
    document.addEventListener("click", klik, true);
    return () => { document.removeEventListener("click", klik, true); cancelAnimationFrame(id); };
  }, []);
  const ganti = () => {
    bisu.current = !bisu.current; setMute(bisu.current);
    try { localStorage.setItem("mute", bisu.current ? "1" : "0"); } catch {}
  };
  return (
    <>
      <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
      <button type="button" onClick={ganti} aria-label={mute ? "Nyalakan suara" : "Matikan suara"} className="glass tekan fixed right-3 top-3 z-40 rounded-full p-3">
        <Icon n={mute ? "off" : "on"} />
      </button>
    </>
  );
}

const SIDE = {
  p1: { label: "Player 1", box: "!border-blue-400/60 shadow-blue-600/30", ring: "border-blue-400", text: "text-blue-300", bar: "bg-blue-500" },
  p2: { label: "Player 2 / AI", box: "!border-red-400/60 shadow-red-600/30", ring: "border-red-400", text: "text-red-300", bar: "bg-red-500" },
};
const empty = { name: "", version: "" };
const field = "w-full rounded-2xl border border-white/15 bg-white/5 p-3 focus:border-white/60 focus:outline-none disabled:opacity-40";
const button = "glass tekan flex items-center gap-2 rounded-2xl px-4 py-3 font-display";
const card = "glass rounded-3xl p-4 shadow-2xl ";

function Fighter({ id, value, set, challenge, setChallenge, other }) {
  const s = SIDE[id];
  const random = () => {
    const pool = ROSTER.filter((n) => n !== other && n !== value.name);
    set({ name: pool[Math.floor(Math.random() * pool.length)], version: "" });
    setChallenge?.(false);
  };
  return (
    <section className={card + s.box + " space-y-3"}>
      <h2 className={`font-display text-2xl font-bold ${s.text}`}>{s.label}</h2>
      <Face name={challenge ? "" : value.name.trim()} className={`mx-auto aspect-[3/4] w-40 rounded-2xl border-2 ${s.ring}`} />
      <div className="grid grid-cols-4 gap-2">
        {ROSTER.map((n) => {
          const pilih = value.name === n && !challenge;
          return (
            <button type="button" key={n} aria-pressed={pilih}
              onClick={() => { set({ name: n, version: "" }); setChallenge?.(false); }}
              className={"tekan overflow-hidden rounded-xl border-2 bg-white/5 text-xs " + (pilih ? s.ring : "border-white/10")}>
              <Face name={n} className="aspect-square w-full" />
              <span className="block truncate px-1 py-0.5">{n}</span>
            </button>
          );
        })}
      </div>
      <input className={field} aria-label={`Nama ${s.label}`} maxLength={80} disabled={challenge}
        placeholder={challenge ? "AI akan memilih lawan" : "Nama karakter"} value={challenge ? "" : value.name}
        onChange={(e) => set({ ...value, name: e.target.value })} />
      <input className={field} aria-label={`Versi ${s.label}`} maxLength={80} disabled={challenge}
        placeholder="Versi (opsional): True Form, Manga" value={challenge ? "" : value.version}
        onChange={(e) => set({ ...value, version: e.target.value })} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={random}><Icon n="dice" />Random Pick</button>
        {setChallenge && (
          <button type="button" aria-pressed={challenge} className={button + (challenge ? " !bg-red-500/50" : "")}
            onClick={() => setChallenge(!challenge)}><Icon n="bot" />Tantang AI</button>
        )}
      </div>
    </section>
  );
}

function Stats({ id, f }) {
  const s = SIDE[id];
  return (
    <article className={card + s.box}>
      <h3 className={`font-display text-2xl font-bold ${s.text}`}>{f.name}</h3>
      <p className="opacity-70">{f.version}</p>
      <dl className="my-3 space-y-1">
        {[["Tier", f.tier], ["Serangan", f.attack], ["Kecepatan", f.speed], ["Daya tahan", f.durability], ["Kemampuan", f.abilities?.join(", ")]].map(([k, v]) => (
          <div key={k}><dt className="inline font-bold">{k}: </dt><dd className="inline">{v}</dd></div>
        ))}
      </dl>
      {Object.entries(f.scores ?? {}).map(([k, v]) => (
        <div key={k} className="mt-2 text-sm">
          <div className="flex justify-between"><span>{k}</span><span>{v}</span></div>
          <div className="h-2 bg-white/10"><div className={`h-full ${s.bar}`} style={{ width: `${Math.min(100, Math.max(0, Number(v) || 0))}%` }} /></div>
        </div>
      ))}
    </article>
  );
}

function Arena() {
  const [p1, setP1] = useState(empty);
  const [p2, setP2] = useState(empty);
  const [challenge, setChallenge] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setStep((n) => (n + 1) % STEPS.length), 2500);
    return () => clearInterval(t);
  }, [loading]);

  async function fight(e) {
    e.preventDefault();
    if (!p1.name.trim() || (!challenge && !p2.name.trim())) return setError("Isi nama kedua petarung, atau pilih Tantang AI.");
    setError(""); setStep(0); setLoading(true);
    try {
      const res = await fetch("/api/battle", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p1, p2, challenge }) });
      const data = await res.json().catch(() => ({ error: "Server kelamaan atau error. Coba lagi." }));
      if (!res.ok) throw new Error(data.error);
      setResult(data); window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message || "Koneksi gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  if (loading)
    return (
      <main className="grid min-h-screen place-content-center gap-8 overflow-hidden p-6 text-center" aria-live="polite">
        <Face name={p1.name.trim()} className="slam-l mx-auto size-32 rounded-full border-4 border-blue-500" />
        <p className="slam-l font-display text-3xl font-bold text-blue-400">{p1.name}</p>
        <p className="vs pulse-vs text-8xl">VS</p>
        <Face name={challenge ? "" : p2.name.trim()} className="slam-r mx-auto size-32 rounded-full border-4 border-red-500" />
        <p className="slam-r font-display text-3xl font-bold text-red-400">{challenge ? "???" : p2.name}</p>
        <p>{STEPS[step]}</p>
      </main>
    );

  if (result) {
    const win = result[result.winner];
    return (
      <main className="mx-auto max-w-5xl space-y-10 p-5">
        <div className="grid gap-6 md:grid-cols-2"><Stats id="p1" f={result.p1} /><Stats id="p2" f={result.p2} /></div>
        <section className="mx-auto max-w-prose">
          <h2 className="mb-4 font-display text-3xl font-bold">Jalannya pertarungan</h2>
          {String(result.story).split(/\n+/).map((t, i) => <p key={i} className="mb-4 text-lg leading-8">{t}</p>)}
        </section>
        <section className="space-y-5 text-center">
          <h2 className="vs text-5xl">The Verdict</h2>
          <Face name={win.name} className="winner mx-auto size-48 rounded-full border-4 border-amber-300" />
          <p className="font-display text-4xl font-bold text-amber-300">{win.name} menang</p>
          <p>Tingkat kesulitan: {result.difficulty}</p>
          <div className="grid gap-6 text-left md:grid-cols-2">
            {[["Alasan menang", result.winReasons], ["Alasan lawan kalah", result.loseReasons]].map(([title, list]) => (
              <div key={title}><h3 className="font-display text-xl font-bold">{title}</h3>
                <ul className="list-disc pl-5">{list?.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
            ))}
          </div>
        </section>
        {result.sources.length > 0 && (
          <section className="text-sm"><h3 className="font-bold">Sumber</h3>
            {result.sources.map((s, i) => <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="mr-3 underline">{s.title}</a>)}
          </section>
        )}
        {result.suggestions && <iframe title="Saran Google Search" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={`<base target="_blank">${result.suggestions}`} className="h-16 w-full" />}
        <button className={button} onClick={() => setResult(null)}><Icon n="redo" />Pertarungan baru</button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl p-5">
      <h1 className="vs mb-8 mt-20 text-center text-4xl md:text-6xl">AI Death Battle Simulator</h1>
      <form onSubmit={fight} className="space-y-6">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:items-start">
          <Fighter id="p1" value={p1} set={setP1} other={p2.name} />
          <span className="vs text-center text-6xl">VS</span>
          <Fighter id="p2" value={p2} set={setP2} other={p1.name} challenge={challenge} setChallenge={setChallenge} />
        </div>
        {error && <p role="alert" className="text-center text-amber-300">{error}</p>}
        <button className="tekan mx-auto flex items-center gap-3 rounded-full border border-white/30 bg-gradient-to-r from-blue-600/80 to-red-600/80 px-8 py-4 font-display text-xl font-bold shadow-2xl"><Icon n="swords" />Mulai pertarungan</button>
      </form>
    </main>
  );
}

export default function Home() {
  return (<><Arena /><Efek /></>);
}
