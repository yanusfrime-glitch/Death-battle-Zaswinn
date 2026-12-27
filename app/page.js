"use client";
import { useEffect, useState } from "react";

const ROSTER = ["SCP-682", "Sun Wukong", "Saitama", "Sung Jin-Woo", "Goku", "Gojo Satoru", "Kratos", "Superman", "Rimuru Tempest", "Anos Voldigoad", "Doom Slayer", "Madara Uchiha"];
const STEPS = ["Menganalisis data VS Battles Wiki...", "Menghitung kecepatan dan Tier...", "Membandingkan kemampuan...", "Mensimulasikan pertarungan..."];
const SIDE = {
  p1: { label: "Player 1", box: "border-blue-500 shadow-blue-600/40", text: "text-blue-400", bar: "bg-blue-500" },
  p2: { label: "Player 2 / AI", box: "border-red-500 shadow-red-600/40", text: "text-red-400", bar: "bg-red-500" },
};
const empty = { name: "", version: "" };
const field = "w-full rounded-xl border border-white/15 bg-slate-950/45 p-3 text-white placeholder:text-slate-400 backdrop-blur-xl transition focus:border-cyan-300/60 focus:outline-none focus:ring-2 focus:ring-cyan-300/15 disabled:opacity-40";
const button = "rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 font-display backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-cyan-200/35 hover:bg-white/10 active:scale-[0.96]"; 
const card = "rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-2xl";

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
      <Face name={challenge ? "" : value.name.trim()} className={`mx-auto aspect-[3/4] w-40 rounded-lg border-2 ${s.box}`} />
      <div className="grid grid-cols-4 gap-2">
        {ROSTER.map((n) => (
          <button type="button" key={n} aria-pressed={value.name === n && !challenge}
            onClick={() => { set({ name: n, version: "" }); setChallenge?.(false); }}
            className={"group overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-xl text-xs transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/[0.08] hover:shadow-[0_0_24px_rgba(103,232,249,0.12)] active:scale-95 " + (value.name === n && !challenge ? s.box + " scale-[1.03] border-cyan-300/50 shadow-[0_0_30px_rgba(103,232,249,0.18)]" : "border-white/10")}
            <Face name={n} className="aspect-square w-full" />
            <span className="block truncate px-1 py-0.5">{n}</span>
          </button>
        ))}
      </div>
      <input className={field} aria-label={`Nama ${s.label}`} maxLength={80} disabled={challenge}
        placeholder={challenge ? "AI akan memilih lawan" : "Nama karakter"} value={challenge ? "" : value.name}
        onChange={(e) => set({ ...value, name: e.target.value })} />
      <input className={field} aria-label={`Versi ${s.label}`} maxLength={80} disabled={challenge}
        placeholder="Versi (opsional): True Form, Novel, Manga" value={challenge ? "" : value.version}
        onChange={(e) => set({ ...value, version: e.target.value })} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={random}>Random Pick</button>
        {setChallenge && (
          <button type="button" aria-pressed={challenge} className={button + (challenge ? " bg-red-600" : "")}
            onClick={() => setChallenge(!challenge)}>Tantang AI</button>
        )}
      </div>
    </section>
  );
}


// Sistem foto: cek lokal dulu, lalu AniList/Wikipedia
const BUKAN_ANIME = ["SCP-682", "Superman", "Kratos", "Doom Slayer", "Sun Wukong"];

const cache = new Map();
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ");

const JUDUL_WIKI = {
  Kratos: "Kratos (God of War)",
  "Doom Slayer": "Doomguy",
  Superman: "Superman",
};

async function cariFoto(name) {
  if (!BUKAN_ANIME.includes(name)) {
    try {
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: "query($q:String){Character(search:$q,sort:FAVOURITES_DESC){name{full}image{large}}}",
          variables: { q: name },
        }),
      });

      const data = await res.json();
      const c = data.data?.Character;

      if (
        c &&
        norm(name).split(" ").some(
          (k) => k.length > 2 && norm(c.name.full).includes(k)
        )
      ) {
        return c.image.large;
      }
    } catch {}
  }

  const cari = JUDUL_WIKI[name]
    ? `titles=${encodeURIComponent(JUDUL_WIKI[name])}&redirects=1`
    : `generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(name)}`;

  try {
    const d = await (
      await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&pithumbsize=500&${cari}`
      )
    ).json();

    return Object.values(d.query?.pages ?? {})[0]?.thumbnail?.source ?? "";
  } catch {
    return "";
  }
}

function getFoto(name) {
  if (!cache.has(name)) {
    cache.set(name, cariFoto(name));
  }
  return cache.get(name);
}

function Face({ name, className }) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let aktif = true;

    setFailed(false);
    setSrc("");

    if (!name) return;

    // Coba gambar lokal langsung tanpa menunggu fetch HEAD
    const lokal = `/foto/${norm(name).trim().replace(/ +/g, "-")}.jpg`;
    setSrc(lokal);

    return () => {
      aktif = false;
    };
  }, [name]);

  async function fallbackFoto() {
    if (!name || failed) return;

    setFailed(true);

    const url = await getFoto(name);

    if (url) {
      setSrc(url);
      setFailed(false);
    }
  }

  return (
    <span className={"grid place-items-center overflow-hidden bg-white/5 " + className}>
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={() => {
            if (src.startsWith("/foto/")) {
              fallbackFoto();
            } else {
              setSrc("");
            }
          }}
          className="size-full object-cover object-top"
        />
      ) : (
        <span className="vs text-4xl">
          {name?.[0] ?? "?"}
        </span>
      )}
    </span>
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

export default function Home() {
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
        <button className={button} onClick={() => setResult(null)}>Pertarungan baru</button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl p-5">
      <h1 className="vs my-10 text-center text-4xl md:text-6xl">AI Death Battle Simulator</h1>
      <form onSubmit={fight} className="space-y-6">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:items-start">
          <Fighter id="p1" value={p1} set={setP1} other={p2.name} />
          <span className="vs text-center text-6xl">VS</span>
          <Fighter id="p2" value={p2} set={setP2} other={p1.name} challenge={challenge} setChallenge={setChallenge} />
        </div>
        {error && <p role="alert" className="text-center text-amber-300">{error}</p>}
        <button className="mx-auto block rounded bg-gradient-to-r from-blue-600 to-red-600 px-12 py-4 font-display text-2xl font-bold">Mulai pertarungan</button>
      </form>
    </main>
  );
}
