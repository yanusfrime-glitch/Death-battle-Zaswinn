"use client";
import { useEffect, useRef, useState } from "react";
import Debat from "./Debat";

const KATEGORI = {
  Anime: ["Giorno Giovanna", "Mikey", "Draken", "Shuji Hanma", "Zeno", "Yhwach", "Truth (FMA)", "Simon the Digger", "Anti-Spiral", "Saitama", "Goku", "Vegeta", "Naruto Uzumaki", "Sasuke Uchiha", "Madara Uchiha", "Itachi Uchiha", "Monkey D. Luffy", "Roronoa Zoro", "Ichigo Kurosaki", "Sousuke Aizen", "Gojo Satoru", "Ryomen Sukuna", "Tanjiro Kamado", "Muzan Kibutsuji", "Levi Ackerman", "Eren Yeager", "Light Yagami", "Meliodas", "Asta", "Gon Freecss", "Killua Zoldyck", "Jotaro Kujo", "Dio Brando", "Boruto Uzumaki", "Kakashi Hatake", "Might Guy", "Pain", "Obito Uchiha", "Gohan", "Broly", "Frieza", "Sanji", "Portgas D. Ace", "Trafalgar Law", "Yuji Itadori", "Megumi Fushiguro", "Toji Fushiguro", "Zenitsu Agatsuma", "Yoriichi Tsugikuni", "Mikasa Ackerman", "Edward Elric", "Yusuke Urameshi", "Hisoka Morow", "Alucard", "Guts", "All Might", "Izuku Midoriya"],
  "Novel/LN": ["Issei Hyoudou", "Hajun", "Azathoth", "Yog-Sothoth", "Featherine Augustus Aurora", "Sung Jin-Woo", "Rimuru Tempest", "Anos Voldigoad", "Ainz Ooal Gown", "Kirito", "Subaru Natsuki", "Kazuma Satou", "Tatsuya Shiba", "Ayanokouji Kiyotaka", "Shinoa Hiiragi", "Asuna", "Accelerator", "Touma Kamijou", "Rudeus Greyrat", "Naofumi Iwatani", "Tanya Degurechaff", "Sora", "Diablo", "Veldora Tempest", "Albedo", "Shalltear Bloodfallen", "Emilia", "Megumin", "Yogiri Takatou"],
  Marvel: ["The One-Above-All", "Living Tribunal", "Beyonder", "Thanos", "Hulk", "Thor", "Iron Man", "Spider-Man", "Doctor Strange", "Wolverine", "Deadpool", "Captain America", "Scarlet Witch", "Magneto", "Galactus", "Silver Surfer", "Loki", "Venom", "Carnage", "Black Panther", "Doctor Doom", "Phoenix", "Ghost Rider", "Daredevil", "Punisher", "Vision", "Ultron", "Sentry", "Odin"],
  DC: ["Lucifer Morningstar", "The Presence", "Michael Demiurgos", "Great Evil Beast", "Superman", "Batman", "The Flash", "Wonder Woman", "Darkseid", "Green Lantern", "Shazam", "Aquaman", "Joker", "Doctor Manhattan", "Black Adam", "Martian Manhunter", "Cyborg", "Supergirl", "Doomsday", "Lex Luthor", "Zatanna", "John Constantine", "The Spectre", "Lobo", "Nightwing", "Reverse-Flash"],
  Komik: ["Invincible", "Omni-Man", "Spawn", "Hellboy"],
  Kartun: ["Upin", "Ipin", "Aang", "Korra", "Ben Tennyson", "Samurai Jack", "Rick Sanchez", "SpongeBob", "Bill Cipher", "Finn the Human", "Steven Universe", "Optimus Prime", "Zuko", "Toph Beifong", "Jake the Dog", "Princess Bubblegum", "Dipper Pines", "Stanford Pines", "Danny Phantom", "Raven", "Starfire", "He-Man", "She-Ra", "Tom Cat", "Jerry Mouse", "Bugs Bunny", "Shrek", "Kim Possible"],
  Game: ["Kratos", "Doom Slayer", "Dante", "Vergil", "Sonic", "Mario", "Link", "Sephiroth"],
  SCP: ["SCP-3125", "SCP-2747", "SCP-001 Swann Entity", "SCP-682", "SCP-173", "SCP-096", "SCP-049", "SCP-999", "SCP-3812", "SCP Scarlet King", "SCP-106", "SCP-076", "SCP-079", "SCP-087", "SCP-939", "SCP-2317", "SCP-3008", "SCP-073", "SCP-105", "SCP-343", "SCP-1048"],
  WoD: ["The Creator (WoD)", "Lucifer (WoD)", "The Triat (WoD)", "Caine (WoD)", "Lilith (WoD)", "Saulot (WoD)", "Zapathasura (WoD)", "Samuel Haight (WoD)", "The Wyrm (WoD)", "Absimiliard (WoD)", "Ennoia (WoD)", "Augustus Giovanni (WoD)", "Tzimisce (WoD)", "Lasombra (WoD)", "Set (WoD)", "Haqim (WoD)", "Ventrue (WoD)", "Malkav (WoD)", "The Weaver (WoD)", "The Wild (WoD)"],
  Lainnya: ["Sun Wukong", "Zeus", "Hercules", "Godzilla"],
};
const ROSTER = Object.values(KATEGORI).flat();
const STEPS = ["Menganalisis data VS Battles Wiki...", "Menghitung kecepatan dan Tier...", "Membandingkan kemampuan...", "Mensimulasikan pertarungan..."];
// Foto: public/foto, lalu AniList, lalu Wikipedia, lalu huruf awal
const BUKAN_ANIME = Object.entries(KATEGORI).filter(([k]) => k !== "Anime" && k !== "Novel/LN").flatMap(([, v]) => v);
const cache = new Map();
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ");

const JUDUL_WIKI = { Kratos: "Kratos (God of War)", "Doom Slayer": "Doomguy", Superman: "Superman", Batman: "Batman", "The Flash": "Flash (DC Comics character)", "Wonder Woman": "Wonder Woman", Thanos: "Thanos", Hulk: "Hulk", Thor: "Thor (Marvel Comics)", "Iron Man": "Iron Man", "Spider-Man": "Spider-Man", "Doctor Strange": "Doctor Strange", Wolverine: "Wolverine (character)", Deadpool: "Deadpool", Dante: "Dante (Devil May Cry)", Vergil: "Vergil (Devil May Cry)", Sonic: "Sonic the Hedgehog (character)", Mario: "Mario", Link: "Link (The Legend of Zelda)", Sephiroth: "Sephiroth (Final Fantasy)", Godzilla: "Godzilla", "Captain America": "Captain America", "Scarlet Witch": "Scarlet Witch", Magneto: "Magneto (Marvel Comics)", Galactus: "Galactus", "Silver Surfer": "Silver Surfer", Darkseid: "Darkseid", "Green Lantern": "Green Lantern", Shazam: "Captain Marvel (DC Comics)", Aquaman: "Aquaman", Joker: "Joker (character)", "Doctor Manhattan": "Doctor Manhattan", Invincible: "Invincible (character)", "Omni-Man": "Omni-Man", Spawn: "Spawn (character)", Hellboy: "Hellboy", Aang: "Aang", Korra: "Korra", "Ben Tennyson": "Ben Tennyson", "Samurai Jack": "Samurai Jack", "Rick Sanchez": "Rick Sanchez", SpongeBob: "SpongeBob SquarePants (character)", "Bill Cipher": "Bill Cipher", "Finn the Human": "Finn the Human", "Steven Universe": "Steven Universe (character)", "Optimus Prime": "Optimus Prime", "Lucifer Morningstar": "Lucifer (DC Comics)", "Zeus": "Zeus", "Upin": "Upin & Ipin", "Ipin": "Upin & Ipin", "Kim Possible": "Kim Possible (character)", "Loki": "Loki (Marvel Comics)", "Venom": "Venom (character)", "Carnage": "Carnage (character)", "Black Panther": "Black Panther (character)", "Doctor Doom": "Doctor Doom", "Phoenix": "Phoenix Force (comics)", "Vision": "Vision (Marvel Comics)", "Sentry": "Sentry (Robert Reynolds)", "Odin": "Odin (Marvel Comics)", "Cyborg": "Cyborg (DC Comics)", "Doomsday": "Doomsday (DC Comics)", "Lobo": "Lobo (DC Comics)", "Raven": "Raven (DC Comics)", "Starfire": "Starfire (Teen Titans)", "Spectre": "Spectre (DC Comics character)", "The Spectre": "Spectre (DC Comics character)", "Punisher": "Punisher", "Zuko": "Zuko", "She-Ra": "She-Ra", "Shrek": "Shrek (character)", "Tom Cat": "Tom Cat", "Jerry Mouse": "Jerry Mouse" };

// gabungkan banyak nama dalam satu permintaan supaya tidak kena batas AniList
let antrean = [], jadwal;
function anilist(name) {
  return new Promise((selesai) => {
    antrean.push({ name, selesai });
    clearTimeout(jadwal);
    jadwal = setTimeout(kirimAntrean, 200);
  });
}

async function kirimAntrean() {
  const semua = antrean.splice(0);
  for (let i = 0; i < semua.length; i += 12) {
    const bagian = semua.slice(i, i + 12);
    const query = `query(${bagian.map((_, n) => `$q${n}:String`)}){${bagian.map((_, n) => `c${n}:Page(perPage:1){characters(search:$q${n},sort:FAVOURITES_DESC){name{full}image{large}}}`).join(" ")}}`;
    const variables = Object.fromEntries(bagian.map((x, n) => [`q${n}`, x.name]));
    let data = {};
    // sekali coba saja; kalau AniList menolak, langsung pakai cadangan tanpa menunggu lama
    try {
      const res = await fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
      if (res.ok) data = (await res.json()).data ?? {};
    } catch {}
    bagian.forEach((x, n) => {
      const c = data?.[`c${n}`]?.characters?.[0];
      const cocok = c && norm(x.name).split(" ").some((k) => k.length > 2 && norm(c.name.full).includes(k));
      x.selesai(cocok ? c.image.large : "");
    });
  }
}

// cadangan: MyAnimeList lewat Jikan, satu per satu supaya tidak kena batas
let giliran = Promise.resolve();
function jikan(name) {
  const hasil = giliran.then(async () => {
    try {
      const d = await (await fetch(`https://api.jikan.moe/v4/characters?q=${encodeURIComponent(name)}&order_by=favorites&sort=desc&limit=5`)).json();
      const kata = norm(name).split(" ").filter((k) => k.length > 2);
      const c = d.data?.find((x) => kata.some((k) => norm(x.name).split(" ").includes(k)));
      return c?.images?.jpg?.image_url ?? "";
    } catch {
      return "";
    }
  });
  giliran = hasil.then(() => new Promise((r) => setTimeout(r, 1100)));
  return hasil;
}

// karakter yang namanya tidak ketemu lewat pencarian biasa: cari di daftar tokoh serinya
const SERI = {
  "Ryomen Sukuna": ["Jujutsu Kaisen", "sukuna"],
  "Tanjiro Kamado": ["Kimetsu no Yaiba", "tanjir"],
  "Levi Ackerman": ["Shingeki no Kyojin", "levi"],
  Asta: ["Black Clover", "asta"],
  "Jotaro Kujo": ["JoJo no Kimyou na Bouken: Stardust Crusaders", "joutarou|jotaro"],
  "Ainz Ooal Gown": ["Overlord", "ainz|momonga"],
  Kirito: ["Sword Art Online", "kirito|kazuto"],
  "Giorno Giovanna": ["JoJo no Kimyou na Bouken: Ougon no Kaze", "giorno"],
  "Mikey": ["Tokyo Revengers", "manjir"],
  "Draken": ["Tokyo Revengers", "ryuuguuji|ryuguji"],
  "Shuji Hanma": ["Tokyo Revengers", "hanma"],
  "Issei Hyoudou": ["High School DxD", "issei"],
  "Simon the Digger": ["Tengen Toppa Gurren Lagann", "^simon"],
  "Anti-Spiral": ["Tengen Toppa Gurren Lagann", "anti.?spiral"],
  Pain: ["Naruto: Shippuuden", "pain|nagato"],
  Sora: ["No Game No Life", "^sora"],
};

async function dariSeri(name) {
  const [judul, pola] = SERI[name];
  const query = "query($q:String){Media(search:$q,sort:POPULARITY_DESC){characters(sort:[ROLE,RELEVANCE],perPage:25){nodes{name{full alternative}image{large}}}}}";
  for (let coba = 0; coba < 3; coba++) {
    try {
      const res = await fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables: { q: judul } }) });
      if (res.status !== 429) {
        const daftar = (await res.json()).data?.Media?.characters?.nodes ?? [];
        const c = daftar.find((x) => new RegExp(pola, "i").test([x.name.full, ...(x.name.alternative ?? [])].join(" ")));
        return c?.image.large ?? "";
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 20000));
  }
  return "";
}

async function cariFoto(name, simpanan) {
  // foto sendiri di public/foto menang duluan, mis. sung-jin-woo.jpg
  // terima huruf kecil (bill-cipher.jpg) maupun huruf besar di awal kata (Bill-Cipher.jpg)
  const dasar = norm(name).trim().replace(/ +/g, "-");
  const besar = dasar.replace(/(^|-)[a-z]/g, (h) => h.toUpperCase());
  for (const file of [dasar, besar].flatMap((f) => [`${f}.jpg`, `${f}.png`])) {
    try {
      const lokal = `/foto/${file}`;
      if ((await fetch(lokal, { method: "HEAD" })).ok) return lokal;
    } catch {}
  }
  if (simpanan) return simpanan; // hasil pencarian sebelumnya, kalau belum ada foto sendiri
  // SCP dan WoD jarang punya gambar di Wikipedia; daripada salah gambar, pakai huruf awal
  if (KATEGORI.SCP.includes(name) || KATEGORI.WoD.includes(name)) return "";
  if (!BUKAN_ANIME.includes(name)) {
    // untuk anime, Wikipedia sering memberi gambar ngawur, jadi tidak dipakai
    return (SERI[name] ? await dariSeri(name) : await anilist(name)) || jikan(name);
  }
  const cari = JUDUL_WIKI[name]
    ? `titles=${encodeURIComponent(JUDUL_WIKI[name])}&redirects=1&pilicense=any`
    : `generator=search&gsrlimit=1&pilicense=any&gsrsearch=${encodeURIComponent(name + " character")}`;
  try {
    const d = await (await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&pithumbsize=500&${cari}`)).json();
    return Object.values(d.query?.pages ?? {})[0]?.thumbnail?.source ?? "";
  } catch {
    return "";
  }
}

// ikon garis ala Lucide
const PATH = {
  home: "M3 11 12 3l9 8M5 10v11h14V10",
  piala: "M8 3h8v7a4 4 0 0 1-8 0zM8 5H4a4 4 0 0 0 4 5M16 5h4a4 4 0 0 1-4 5M12 14v4M8 21h8",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01",
  dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01",
  bot: "M12 8V4M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13v2M15 13v2",
  swords: "M14 4h6v6L8 22l-6-6zM4 4h4l12 12-4 4L4 8z",
  debat: "M3 4h18v13H8l-5 4zM7 8h10M7 12h7",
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
      if (!cache.has(name)) {
        let lama = "";
        try { lama = localStorage.getItem("foto3:" + name) ?? ""; } catch {}
        cache.set(name, cariFoto(name, lama).then((u) => {
          try { if (u) localStorage.setItem("foto3:" + name, u); } catch {}
          return u;
        }));
      }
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
    let bintik = [], id = 0, penuh = false;
    const gambar = () => {
      c.clearRect(0, 0, kanvas.width, kanvas.height);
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
        g.gain.setValueAtTime(0.6 / k, a.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.25);
        const batas = a.createDynamicsCompressor(); // cegah suara pecah
        o.connect(g).connect(batas).connect(a.destination);
        o.start(); o.stop(a.currentTime + 0.25);
      });
    };
    // "click" dipakai agar menggeser layar tidak ikut memicu efek
    const klik = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (!penuh) { penuh = true; document.documentElement.requestFullscreen?.().catch(() => {}); }
      bunyi();
      if (tenang) return;
      const r = b.getBoundingClientRect();
      const x = e.clientX || r.x + r.width / 2, y = e.clientY || r.y + r.height / 2;
      kanvas.width = innerWidth; kanvas.height = innerHeight;
      for (let i = 0; i < 18; i++) bintik.push({ x, y, umur: 1, vx: (Math.random() - 0.5) * 8, vy: Math.random() * -7, warna: i % 2 ? "#111" : "#e8192c" });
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
      <button type="button" onClick={ganti} aria-label={mute ? "Nyalakan suara" : "Matikan suara"} className="tombol fixed right-4 top-5 z-40 !p-2">
        <Icon n={mute ? "off" : "on"} />
      </button>
    </>
  );
}

const SIDE = { p1: "PLAYER 1", p2: "PLAYER 2" };
const empty = { name: "", version: "" };
const acak = (lain) => { const l = ROSTER.filter((n) => n !== lain); return l[Math.floor(Math.random() * l.length)]; };

function Stats({ label, f }) {
  return (
    <article className="panel p-4">
      <p className="label">{label}</p>
      <h3 className="judul text-3xl">{f.name}</h3>
      <dl className="my-2 space-y-1">
        {[["Versi", f.version], ["Tier", f.tier], ["Serangan", f.attack], ["Kecepatan", f.speed], ["Daya tahan", f.durability], ["Kemampuan", f.abilities?.join(", ")]].map(([k, v]) => (
          <div key={k}><dt className="inline font-bold">{k}: </dt><dd className="inline">{v}</dd></div>
        ))}
      </dl>
      {Object.entries(f.scores ?? {}).map(([k, v]) => (
        <div key={k} className="mt-2 text-sm font-bold">
          <div className="flex justify-between"><span>{k}</span><span>{v}</span></div>
          <div className="h-3 border-2 border-black"><div className="h-full bg-merah" style={{ width: `${Math.min(100, Math.max(0, Number(v) || 0))}%` }} /></div>
        </div>
      ))}
    </article>
  );
}

const panggilRoom = async (body) => {
  const res = await fetch("/api/room", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await res.json().catch(() => ({ error: "Server error. Coba lagi." }));
  if (!res.ok) throw new Error(d.error);
  return d;
};

function Roster({ aktif, onPilih }) {
  const [kat, setKat] = useState("Anime");
  const [cari, setCari] = useState("");
  const q = cari.trim().toLowerCase();
  const daftar = q ? ROSTER.filter((n) => n.toLowerCase().includes(q)) : KATEGORI[kat];
  return (
    <div className="space-y-2">
      <input className="isian" type="search" aria-label="Cari karakter" placeholder={`Cari dari ${ROSTER.length} karakter...`} value={cari} onChange={(e) => { setCari(e.target.value); }} />
      <div className="flex gap-2 overflow-x-auto pb-2">
        {Object.keys(KATEGORI).map((k) => (
          <button type="button" key={k} aria-pressed={!q && kat === k} onClick={() => { setKat(k); setCari(""); }} className={"tombol shrink-0 !py-1 !text-base " + (!q && kat === k ? "merah" : "")}>{k}</button>
        ))}
      </div>
      <div key={q || kat} className="grid snap-x grid-flow-col grid-rows-2 auto-cols-[23%] gap-2 overflow-x-auto pb-2">
        {daftar.map((n) => (
          <button type="button" key={n} onClick={() => onPilih(n)} aria-pressed={aktif === n} className={"tekan snap-start border-[3px] text-[11px] font-bold " + (aktif === n ? "border-merah" : "border-black")}>
            <Face name={n} className="aspect-square w-full" />
            <span className="block truncate px-1">{n}</span>
          </button>
        ))}
      </div>
      {daftar.length > 8 && <p className="text-center text-sm font-bold">◀ geser buat lihat {daftar.length} karakter ▶</p>}
      {!daftar.length && <p className="balon">Ga ada di daftar. Ketik aja namanya di kolom Nama.</p>}
          </div>
  );
}

const VERSI = {
  "Giorno Giovanna": "Gold Experience|Gold Experience Requiem",
  "Mikey": "Toman|Black Impulse|Bonten",
  "Draken": "Toman|Dewasa",
  "Shuji Hanma": "Valhalla|Tenjiku|Kanto Manji",
  "Issei Hyoudou": "Balance Breaker|Cardinal Crimson Promotion|Dragon Deification",
  "Hajun": "Dai Rokuten Maou|Tersegel dalam mimpi",
  "Lucifer Morningstar": "Sandman|Seri Lucifer (Vertigo)|Pencipta semesta sendiri",
  "The Creator (WoD)": "Demon: The Fallen",
  "Lucifer (WoD)": "Sebelum jatuh|Demon: The Fallen",
  "The Triat (WoD)": "Keseimbangan|Menyatu",
  "SCP-3125": "Di luar persepsi|Termanifestasi",
  "SCP-2747": "Versi artikel asli",
  "SCP-001 Swann Entity": "Proposal Swann|Canon alternatif",
  "The Presence": "Vertigo|DC Universe",
  "Michael Demiurgos": "Lucifer|Sandman",
  "Great Evil Beast": "Swamp Thing",
  "The One-Above-All": "Komik|Immortal Hulk",
  "Living Tribunal": "Komik|Secret Wars",
  "Beyonder": "Secret Wars 1984|Pre-Retcon",
  "Azathoth": "Tertidur|Terbangun",
  "Yog-Sothoth": "Mitos Lovecraft|Avatar",
  "Featherine Augustus Aurora": "Umineko|Witch Theatergoing",
  "Zeno": "Present Zeno|Future Zeno",
  "Yhwach": "Segel|Almighty|Menyerap Soul King",
  "Truth (FMA)": "Gerbang Kebenaran|Brotherhood",
  "Simon the Digger": "Gurren Lagann|Arc-Gurren Lagann|Tengen Toppa Gurren Lagann|Super Tengen Toppa",
  "Anti-Spiral": "Granzeboma|Super Granzeboma",
  "Boruto Uzumaki": "Genin|Karma|Two Blue Vortex",
  "Kakashi Hatake": "Part 1|Shippuden|Dua Mangekyou",
  "Might Guy": "Base|Gerbang ke-7|Gerbang ke-8",
  "Pain": "Six Paths|Nagato",
  "Obito Uchiha": "Tobi|Juubi Jinchuuriki",
  "Gohan": "Super Saiyan 2|Ultimate|Beast",
  "Broly": "Z|DBS Super Saiyan|DBS Full Power",
  "Frieza": "Final Form|Golden|Black",
  "Sanji": "East Blue|Raid Suit|Egghead",
  "Portgas D. Ace": "Shirohige Pirates|Muda",
  "Trafalgar Law": "Dressrosa|Wano (Awakening)",
  "Yuji Itadori": "Awal|Shibuya|Shinjuku",
  "Megumi Fushiguro": "Awal|Domain|Mahoraga",
  "Toji Fushiguro": "Hidden Inventory|Shibuya",
  "Zenitsu Agatsuma": "Awal|Infinity Castle",
  "Yoriichi Tsugikuni": "Prime|Usia tua",
  "Mikasa Ackerman": "Season 1|Final Season",
  "Edward Elric": "Brotherhood|2003",
  "Yusuke Urameshi": "Dark Tournament|Raizen (Mazoku)",
  "Hisoka Morow": "Heavens Arena|Post-mortem Nen",
  "Alucard": "Level 1|Level 0|Schrodinger",
  "Guts": "Black Swordsman|Berserker Armor",
  "All Might": "Prime|Lemah|Armored",
  "Izuku Midoriya": "Full Cowl|One For All 100%|Dark Deku",
  "Ayanokouji Kiyotaka": "Tahun 1|Tahun 2",
  "Shinoa Hiiragi": "Anime|Light Novel",
  "Asuna": "Aincrad|Stacia",
  "Accelerator": "Awal|Black Wings|White Wings",
  "Touma Kamijou": "Imagine Breaker|Dragon",
  "Rudeus Greyrat": "Remaja|Dewasa|Magic Armor",
  "Naofumi Iwatani": "Shield Hero|Wrath Shield",
  "Tanya Degurechaff": "Anime|Light Novel",
  "Sora": "Anime|Light Novel",
  "Diablo": "Black Primordial|Setelah evolusi",
  "Veldora Tempest": "Segel|Bebas|True Dragon",
  "Albedo": "Anime|Light Novel",
  "Shalltear Bloodfallen": "Normal|Blood Frenzy",
  "Emilia": "Anime|Light Novel",
  "Megumin": "Anime|Light Novel",
  "Yogiri Takatou": "Tersegel|Segel lepas",
  "Captain America": "MCU|Komik|Worthy (Mjolnir)",
  "Scarlet Witch": "MCU|Komik|House of M",
  "Magneto": "Komik|X-Men Film|Ultimate",
  "Galactus": "Lapar|Kenyang|Lifebringer",
  "Silver Surfer": "Herald|Black|MCU",
  "Loki": "MCU God of Stories|Komik|Varian awal",
  "Venom": "Eddie Brock|Film|King in Black",
  "Carnage": "Cletus Kasady|Absolute Carnage",
  "Black Panther": "MCU|Komik|King of the Dead",
  "Doctor Doom": "Armor|God Emperor Doom",
  "Phoenix": "Jean Grey|Dark Phoenix|White Phoenix",
  "Ghost Rider": "Johnny Blaze|Robbie Reyes|Cosmic",
  "Daredevil": "Netflix|Komik",
  "Punisher": "Netflix|Komik|Cosmic Ghost Rider",
  "Vision": "MCU|Komik",
  "Ultron": "MCU|Komik|Age of Ultron",
  "Sentry": "Sentry|Void",
  "Odin": "MCU|Komik|Odin Force",
  "Darkseid": "Avatar|True Form|Snyderverse",
  "Green Lantern": "Hal Jordan|John Stewart|Parallax",
  "Shazam": "Film|Komik|Trinity War",
  "Aquaman": "DCEU|Komik|New 52",
  "Joker": "Komik|Film|Emperor Joker",
  "Doctor Manhattan": "Watchmen|Doomsday Clock",
  "Black Adam": "Film|Komik",
  "Martian Manhunter": "Komik|Fernus",
  "Cyborg": "DCEU|Komik",
  "Supergirl": "CW|Komik|DCU",
  "Doomsday": "Death of Superman|DCEU",
  "Lex Luthor": "Tanpa armor|Warsuit|Apex Lex",
  "Zatanna": "Komik|Justice League Dark",
  "John Constantine": "Komik|Hellblazer|Arrowverse",
  "The Spectre": "Jim Corrigan|Hal Jordan|Tanpa host",
  "Lobo": "Komik|New 52",
  "Nightwing": "Komik|Titans",
  "Reverse-Flash": "Komik|CW",
  "Invincible": "Season awal|Akhir komik",
  "Omni-Man": "Amazon Show|Komik",
  "Spawn": "Al Simmons|God Spawn|Komik akhir",
  "Hellboy": "Komik|Film|Anung Un Rama",
  "Upin": "Serial TV|Film Keris Siamang",
  "Ipin": "Serial TV|Film Keris Siamang",
  "Aang": "Awal|Avatar State|Dewasa",
  "Korra": "Awal|Avatar State|Raava",
  "Ben Tennyson": "Original|Alien Force|Omniverse|Alien X",
  "Samurai Jack": "Serial lama|Season 5",
  "Rick Sanchez": "C-137|Pickle Rick",
  "SpongeBob": "Normal|Versi Toon Force",
  "Bill Cipher": "Gravity Falls|Weirdmageddon",
  "Finn the Human": "Adventure Time|Dewasa",
  "Steven Universe": "Serial awal|Future|Pink Steven",
  "Optimus Prime": "G1|Film Live Action|Prime",
  "Zuko": "Book 1|Book 3|Dewasa",
  "Toph Beifong": "Muda|Dewasa|Tua",
  "Jake the Dog": "Normal|Membesar",
  "Princess Bubblegum": "Normal|Elemental",
  "Dipper Pines": "Season 1|Season 2",
  "Stanford Pines": "Jurnal|Portal",
  "Danny Phantom": "Awal|Akhir serial|Dark Danny",
  "Raven": "Teen Titans|Komik|Teen Titans Go",
  "Starfire": "Teen Titans|Komik|Teen Titans Go",
  "He-Man": "1983|Revelation",
  "She-Ra": "1985|2018",
  "Tom Cat": "Klasik|Film",
  "Jerry Mouse": "Klasik|Film",
  "Bugs Bunny": "Klasik|Space Jam",
  "Shrek": "Film 1|Shrek Forever After",
  "Kim Possible": "Normal|Battle Suit",
  "SCP-096": "Tenang|Mengamuk",
  "SCP-049": "Tenang|Bermusuhan",
  "SCP-999": "Normal|Canon alternatif",
  "SCP-3812": "Versi artikel asli|Di luar narasi",
  "SCP Scarlet King": "Tersegel|Bangkit",
  "SCP-106": "Terkurung|Lepas|Dimensi saku",
  "SCP-076": "Kain (Able)|SCP-076-2 penuh",
  "SCP-079": "Terisolasi|Terhubung jaringan",
  "SCP-087": "Tangga|SCP-087-1",
  "SCP-939": "Sendirian|Kawanan",
  "SCP-2317": "Tersegel|Bangkit",
  "SCP-3008": "Siang|Malam",
  "SCP-073": "Cain|Versi artikel asli",
  "SCP-105": "Tanpa kamera|Dengan kamera",
  "SCP-343": "Versi artikel asli|Canon alternatif",
  "SCP-1048": "Normal|Replika",
  "Caine (WoD)": "Vampire: The Masquerade|Gehenna",
  "Lilith (WoD)": "Vampire: The Masquerade|Revelations",
  "Saulot (WoD)": "Antediluvian|Di tubuh Tremere",
  "Zapathasura (WoD)": "Terlelap|Week of Nightmares",
  "Samuel Haight (WoD)": "Awal|Skinner puncak",
  "The Wyrm (WoD)": "Keseimbangan|Terkorupsi",
  "Absimiliard (WoD)": "Terlelap|Bangkit",
  "Ennoia (WoD)": "Antediluvian|Menyatu dengan bumi",
  "Augustus Giovanni (WoD)": "Antediluvian|Gehenna",
  "Tzimisce (WoD)": "Antediluvian|Kupala",
  "Lasombra (WoD)": "Antediluvian|Abyss",
  "Set (WoD)": "Antediluvian|Bangkit",
  "Haqim (WoD)": "Antediluvian|Bangkit",
  "Ventrue (WoD)": "Antediluvian|Bangkit",
  "Malkav (WoD)": "Antediluvian|Jaringan kegilaan",
  "The Weaver (WoD)": "Keseimbangan|Gila",
  "The Wild (WoD)": "Keseimbangan|Penuh",
  "Saitama": "Manga|Anime|Webcomic",
  "Goku": "Z|Super Saiyan Blue|Ultra Instinct|GT",
  "Vegeta": "Z|Super Saiyan Blue|Ultra Ego|GT",
  "Naruto Uzumaki": "Part 1|Shippuden|Six Paths|Baryon Mode|Boruto",
  "Sasuke Uchiha": "Part 1|Shippuden|Rinnegan|Boruto",
  "Madara Uchiha": "Hidup|Edo Tensei|Six Paths",
  "Itachi Uchiha": "Akatsuki|Edo Tensei",
  "Monkey D. Luffy": "Pre timeskip|Gear 4|Gear 5",
  "Roronoa Zoro": "Pre timeskip|Wano|Egghead",
  "Ichigo Kurosaki": "Bankai|Mugetsu|TYBW True Bankai",
  "Sousuke Aizen": "Soul Society|Hogyoku|TYBW",
  "Gojo Satoru": "Remaja|Dewasa|Shinjuku",
  "Ryomen Sukuna": "Di tubuh Yuji|Di tubuh Megumi|Heian",
  "Tanjiro Kamado": "Awal cerita|Hashira Training|Infinity Castle|Raja Iblis",
  "Muzan Kibutsuji": "Normal|Infinity Castle",
  "Levi Ackerman": "Anime|Manga",
  "Eren Yeager": "Attack Titan|War Hammer|Founding Titan",
  "Light Yagami": "Dengan Death Note|Tanpa Death Note",
  "Meliodas": "Normal|Assault Mode|Demon King",
  "Asta": "Black Asta|Devil Union",
  "Gon Freecss": "Normal|Gon dewasa",
  "Killua Zoldyck": "Heavens Arena|Godspeed",
  "Jotaro Kujo": "Part 3|Part 4|Part 6",
  "Dio Brando": "Part 1|Part 3 The World|Over Heaven",
  "Sung Jin-Woo": "E Rank|Shadow Monarch|Ragnarok",
  "Rimuru Tempest": "Anime|Light Novel akhir|Web Novel akhir",
  "Anos Voldigoad": "Anime|Light Novel|Web Novel",
  "Ainz Ooal Gown": "Anime|Light Novel|Web Novel",
  "Kirito": "SAO|ALO|Alicization",
  "Subaru Natsuki": "Anime|Web Novel",
  "Kazuma Satou": "Anime|Light Novel",
  "Tatsuya Shiba": "Anime|Light Novel",
  "Superman": "Post Crisis|New 52|Cosmic Armor|Prime One Million|DCEU",
  "Batman": "Komik utama|Hellbat|Batman Who Laughs|DCEU",
  "The Flash": "Barry Allen|Wally West|DCEU",
  "Wonder Woman": "Post Crisis|New 52|DCEU",
  "Thanos": "Komik|Infinity Gauntlet|MCU",
  "Hulk": "Savage Hulk|World War Hulk|World Breaker|Immortal Hulk|MCU",
  "Thor": "Komik|Rune King|King Thor|MCU",
  "Iron Man": "Komik|Hulkbuster|Endgame MCU",
  "Spider-Man": "Peter Parker 616|Symbiote|Superior|MCU",
  "Doctor Strange": "Komik|Sorcerer Supreme|MCU",
  "Wolverine": "Komik|Old Man Logan|Film",
  "Deadpool": "Komik|Film",
  "Kratos": "Saga Yunani|God of War 2018|Ragnarok",
  "Doom Slayer": "Doom 2016|Doom Eternal|The Dark Ages",
  "Dante": "DMC 3|DMC 5|Sin Devil Trigger",
  "Vergil": "DMC 3|Nelo Angelo|DMC 5",
  "Sonic": "Game|Super Sonic|Archie Comics|Film",
  "Mario": "Game utama|Power-up|Film",
  "Link": "Ocarina of Time|Breath of the Wild|Tears of the Kingdom",
  "Sephiroth": "Final Fantasy VII|Safer Sephiroth|Remake",
  "SCP-682": "SCP asli|Extended Canon|SCP-6820",
  "SCP-173": "SCP asli|Tale",
  "Sun Wukong": "Journey to the West|Versi Buddha",
  "Zeus": "Mitologi Yunani|Theogony",
  "Hercules": "Mitologi Yunani|Setelah jadi dewa",
  "Godzilla": "Showa|Heisei|Earth|MonsterVerse"
};

function PilihVersi({ name, value, onPick }) {
  if (!name) return null;
  const list = ["", ...(VERSI[name]?.split("|") ?? [])];
  return (
    <section className="cair space-y-2 p-4">
      <p className="label">VERSI {name}</p>
      <div className="flex gap-2 overflow-x-auto px-1 py-2">
        {list.map((v) => (
          <button type="button" key={v} aria-pressed={value === v} onClick={() => onPick(v)} className="chip tekan">{v || "Versi umum"}</button>
        ))}
      </div>
      {!VERSI[name] && <p className="text-sm">Ketik versinya sendiri di kolom Versi.</p>}
    </section>
  );
}

function Online({ pick, setPick, onHasil }) {
  const [nama, setNama] = useState("");
  const [kode, setKode] = useState(() => new URLSearchParams(location.search).get("room") ?? "");
  const [room, setRoom] = useState(null);
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const masuk = async (aksi) => {
    if (!pick.name) return setPesan("Pilih karakter dulu!");
    setSibuk(true); setPesan("");
    try { setRoom(await panggilRoom({ aksi, kode, nama, pick })); }
    catch (e) { setPesan(e.message); }
    setSibuk(false);
  };

  useEffect(() => {
    if (!room) return;
    let hidup = true, t, mulai = false, n = 0;
    const cek = async () => {
      try {
        const d = await panggilRoom({ aksi: "lihat", ...room });
        if (!hidup) return;
        if (d.hasil) { history.replaceState(null, "", "/"); return onHasil(d.hasil); }
        if (d.salah) { setRoom(null); return setPesan(d.salah); }
        setPesan(d.lawan ? `Lawan: ${d.lawan}. AI lagi jadi wasit...` : "Nunggu lawan...");
        if (d.lawan && room.host && !mulai) { mulai = true; panggilRoom({ aksi: "mulai", ...room }).catch(() => {}); }
      } catch (e) { if (hidup) setPesan(e.message); }
      if (hidup && ++n < 160) t = setTimeout(cek, 2500);
      else if (hidup) { setRoom(null); setPesan("Kelamaan nunggu. Coba lagi."); }
    };
    cek();
    return () => { hidup = false; clearTimeout(t); };
  }, [room]);

  const ajak = async () => {
    const url = `${location.origin}/?room=${room.kode}`;
    try {
      if (navigator.share) await navigator.share({ title: "Death Battle", text: "Lawan gw!", url });
      else { await navigator.clipboard.writeText(url); setPesan("Link disalin!"); }
    } catch {}
  };

  if (room)
    return (
      <section className="panel raster space-y-3 p-5 text-center" aria-live="polite">
        <Face name={pick.name} className="mx-auto size-32 border-4 border-black" />
        <p className="judul text-4xl">ROOM {room.kode}</p>
        <p className="balon">{pesan || "Menyambung..."}</p>
        {room.host && <button className="tombol merah w-full" onClick={ajak}><Icon n="swords" />Ajak teman</button>}
        <button className="tombol w-full" onClick={() => { setRoom(null); setPesan(""); }}>Batal</button>
      </section>
    );

  return (
    <section className="panel space-y-3 p-3">
      <h2 className="judul text-3xl">Lawan Online</h2>
      <input className="isian" placeholder="Nama kamu" maxLength={20} value={nama} onChange={(e) => setNama(e.target.value)} />
      <Roster aktif={pick.name} onPilih={(n) => setPick({ name: n, version: "" })} />
      <PilihVersi name={pick.name} value={pick.version} onPick={(v) => setPick({ ...pick, version: v })} />
      <button className="tombol merah w-full" disabled={sibuk} onClick={() => masuk("cari")}><Icon n="swords" />Cari lawan acak</button>
      <button className="tombol w-full" disabled={sibuk} onClick={() => masuk("buat")}><Icon n="home" />Buat room</button>
      <div className="flex gap-2">
        <input className="isian uppercase" placeholder="Kode room" maxLength={6} value={kode} onChange={(e) => setKode(e.target.value)} />
        <button className="tombol" disabled={sibuk} onClick={() => masuk("gabung")}>Gabung</button>
      </div>
      {pesan && <p role="alert" className="balon text-merah">{pesan}</p>}
    </section>
  );
}

function Protes({ hasil }) {
  const duel = { a: hasil.p1.name, b: hasil.p2.name, versiA: hasil.p1.version, versiB: hasil.p2.version, pemenang: hasil[hasil.winner].name };
  const [nama, setNama] = useState("");
  const [teks, setTeks] = useState("");
  const [daftar, setDaftar] = useState([]);
  const [wasit, setWasit] = useState(null);
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const kirim = async (aksi) => {
    setSibuk(aksi !== "lihat"); setPesan("");
    try {
      const res = await fetch("/api/protes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...duel, aksi, nama, teks }) });
      const d = await res.json().catch(() => ({ error: "Server error." }));
      if (!res.ok) throw new Error(d.error);
      if (d.daftar) setDaftar(d.daftar);
      if (d.jawaban) setWasit(d);
      if (aksi === "komentar") setTeks("");
    } catch (e) { setPesan(e.message); }
    setSibuk(false);
  };
  useEffect(() => { kirim("lihat"); }, []);

  return (
    <section className="panel space-y-3 p-4">
      <h2 className="judul text-3xl">Protes penonton!</h2>
      <input className="isian" placeholder="Nama kamu" maxLength={20} value={nama} onChange={(e) => setNama(e.target.value)} />
      <textarea className="isian" rows={3} maxLength={400} placeholder="Kok bisa dia kalah? Tulis argumenmu..." value={teks} onChange={(e) => setTeks(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="tombol merah" disabled={sibuk} onClick={() => kirim("banding")}><Icon n="swords" />Banding</button>
        <button type="button" className="tombol" disabled={sibuk} onClick={() => kirim("komentar")}>Komentar</button>
      </div>
      {sibuk && <p className="balon">Sebentar...</p>}
      {pesan && <p role="alert" className="balon text-merah">{pesan}</p>}
      {wasit && (
        <div className="raster border-[3px] border-black p-3">
          <p className="label">WASIT AI MENJAWAB</p>
          <p className="whitespace-pre-line">{wasit.jawaban}</p>
          {wasit.sumber.map((s, i) => <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="mr-3 text-sm underline">{s.title}</a>)}
          {wasit.saran && <iframe title="Saran Google Search" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={`<base target="_blank">${wasit.saran}`} className="h-16 w-full" />}
        </div>
      )}
      {daftar.map((k, i) => <p key={i} className="balon !text-left"><b>{k.nama}:</b> {k.teks}</p>)}
    </section>
  );
}

function Hasil({ result, ulang }) {
  const [tab, setTab] = useState("Pemenang");
  const win = result[result.winner];
  const { p1, p2 } = result;
  const buka = (t) => { setTab(t); document.querySelector("main")?.scrollTo(0, 0); };
  const angka = (v) => Math.min(100, Math.max(0, Number(v) || 0));
  // simpan 20 battle terakhir di HP ini, dibuka lewat menu Riwayat
  useEffect(() => {
    try {
      const lama = JSON.parse(localStorage.getItem("riwayat")) || [];
      if (!lama.some((r) => r.hasil.story === result.story)) localStorage.setItem("riwayat", JSON.stringify([{ waktu: Date.now(), hasil: result }, ...lama].slice(0, 20)));
    } catch {}
  }, [result]);
  return (
    <>
      <div className="sticky top-0 z-30 grid grid-cols-4 gap-1 bg-[#f4f1ea] py-2">
        {["Pemenang", "Statistik", "Cerita", "Protes"].map((t) => (
          <button type="button" key={t} aria-pressed={tab === t} onClick={() => buka(t)} className={"tombol !px-0 !text-base " + (tab === t ? "merah" : "")}>{t}</button>
        ))}
      </div>

      {tab === "Pemenang" && (
        <>
          <section className="panel raster p-4 text-center">
            <h2 className="vs text-4xl">THE VERDICT</h2>
            <Face name={win.name} className="winner mx-auto my-3 size-40 border-4 border-black" />
            <p className="judul text-4xl text-merah">{win.name} MENANG!</p>
            <p className="font-bold">Kesulitan: {result.difficulty}</p>
          </section>
          {[["Alasan menang", result.winReasons], ["Alasan lawan kalah", result.loseReasons]].map(([j, l]) => (
            <section key={j} className="panel p-3"><h3 className="judul text-2xl">{j}</h3><ul className="list-disc pl-5">{l?.map((r, i) => <li key={i}>{r}</li>)}</ul></section>
          ))}
          <button type="button" className="tombol merah w-full" onClick={() => buka("Protes")}>Ga setuju? Protes!</button>
        </>
      )}

      {tab === "Statistik" && (
        <section className="panel space-y-3 p-3 text-sm">
          <div className="grid grid-cols-2 gap-3 text-center">
            {[p1, p2].map((f, i) => (
              <div key={i}><Face name={f.name} className="mx-auto size-20 border-[3px] border-black" /><p className="judul text-xl">{f.name}</p></div>
            ))}
          </div>
          {Object.keys(p1.scores ?? {}).map((k) => (
            <div key={k}>
              <p className="label text-center">{k}</p>
              <div className="grid grid-cols-2 gap-1">
                {[p1, p2].map((f, i) => (
                  <div key={i} className={"flex h-5 border-2 border-black " + (i ? "" : "justify-end")}>
                    <div className={i ? "bg-black" : "bg-merah"} style={{ width: `${angka(f.scores?.[k])}%` }} />
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-bold"><span>{p1.scores[k]}</span><span>{p2.scores?.[k]}</span></div>
            </div>
          ))}
          {[["Versi", "version"], ["Tier", "tier"], ["Serangan", "attack"], ["Kecepatan", "speed"], ["Daya tahan", "durability"], ["Kemampuan", "abilities"]].map(([label, k]) => (
            <div key={k} className="border-t-2 border-black pt-1">
              <p className="label text-center">{label}</p>
              <div className="grid grid-cols-2 gap-3 break-words">
                <p>{[].concat(p1[k] ?? "").join(", ")}</p>
                <p>{[].concat(p2[k] ?? "").join(", ")}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === "Cerita" && (
        <section className="panel p-4">
          {String(result.story).split(/\n+/).map((t, i) => <p key={i} className="mb-3 text-lg leading-8">{t}</p>)}
          {result.sources?.map((s, i) => <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="mr-3 text-sm underline">{s.title}</a>)}
        </section>
      )}

      {/* tetap terpasang supaya jawaban wasit tidak hilang saat pindah tab */}
      <div hidden={tab !== "Protes"}><Protes hasil={result} /></div>
      {result.suggestions && <iframe title="Saran Google Search" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={`<base target="_blank">${result.suggestions}`} className="h-16 w-full" />}
      <button type="button" className="tombol w-full" onClick={ulang}><Icon n="redo" />Main lagi</button>
    </>
  );
}

const MENU = [["arena", "home", "Arena"], ["db", "swords", "Start DB"], ["turnamen", "piala", "Turnamen"], ["online", "bot", "Online"], ["room", "debat", "Room DB"]];

// penanda merah bisa ditahan lalu digeser dengan jari
function NavGeser({ aktif, disabled, pilih }) {
  const [seret, setSeret] = useState(null);
  const posisi = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(4, Math.max(0, ((e.clientX - r.left) / r.width) * 5 - 0.5));
  };
  const tampak = seret === null ? aktif : Math.round(seret);
  return (
    <nav className="shrink-0 border-t-4 border-black bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-md p-2">
        <div className="relative grid cursor-grab touch-none select-none grid-cols-5"
          onPointerDown={(e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); setSeret(posisi(e)); }}
          onPointerMove={(e) => { if (seret !== null) setSeret(posisi(e)); }}
          onPointerUp={(e) => { if (seret === null) return; setSeret(null); e.currentTarget.querySelectorAll("button")[Math.round(posisi(e))].click(); }}
          onPointerCancel={() => setSeret(null)}>
          <span aria-hidden="true" className={"absolute inset-y-0 left-0 w-1/5 px-1 " + (seret === null ? "geser" : "")} style={{ transform: `translateX(${(seret ?? aktif) * 100}%)` }}>
            <span className={"cairan block h-full border-[3px] border-black bg-merah transition-transform " + (seret === null ? "" : "scale-110")} />
          </span>
          {MENU.map(([k, ikon, teks], i) => (
            <button type="button" key={k} disabled={disabled} onClick={(e) => { if (e.detail === 0) pilih(k); }}
              className={"judul relative z-10 flex flex-col items-center py-2.5 text-sm transition " + (tampak === i ? "scale-110 text-white" : "text-black")}><Icon n={ikon} />{teks}</button>
          ))}
        </div>
      </div>
    </nav>
  );
}

function Arena() {
  const [pemain, setPemain] = useState({ p1: empty, p2: empty });
  const [aktif, setAktif] = useState("p1");
  const [challenge, setChallenge] = useState(false);
  const [tab, setTab] = useState("arena");
  const [versi, setVersi] = useState(false);
  const [tanya, setTanya] = useState(false);
  const batal = useRef(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const { p1, p2 } = pemain;
  const ubah = (id, v) => setPemain((s) => ({ ...s, [id]: v }));

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setStep((n) => (n + 1) % STEPS.length), 2500);
    return () => clearInterval(t);
  }, [loading]);

  const pilih = (name) => {
    setError("");
    ubah(aktif, { name, version: "" });
    if (aktif === "p2") setChallenge(false);
    else if (!p2.name) setAktif("p2");
  };

  async function fight() {
    setTab("arena"); setResult(null);
    if (!p1.name.trim() || (!challenge && !p2.name.trim())) return setError("Pilih dua petarung dulu, atau pencet Tantang AI!");
    setError(""); setStep(0); setLoading(true);
    const ac = new AbortController();
    batal.current = ac;
    try {
      const res = await fetch("/api/battle", { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p1, p2, challenge }) });
      const data = await res.json().catch(() => ({ error: "Server kelamaan atau error. Coba lagi." }));
      if (!res.ok) throw new Error(data.error);
      setResult(data); document.querySelector("main")?.scrollTo(0, 0);
    } catch (e) {
      if (e.name !== "AbortError") setError(e.message || "Koneksi gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (new URLSearchParams(location.search).has("room")) setTab("online");
    if (new URLSearchParams(location.search).has("debat")) setTab("room");
  }, []);
  useEffect(() => {
    const buka = (e) => { batal.current?.abort(); setResult(e.detail); setTab("arena"); document.querySelector("main")?.scrollTo(0, 0); };
    addEventListener("buka-riwayat", buka);
    return () => removeEventListener("buka-riwayat", buka);
  }, []);

  let isi;
  if (loading)
    isi = (
      <section className="arena jeli" aria-live="polite">
        <div className="relative mb-5 flex justify-between">
          <div className="kiri w-[42%]"><Face name={p1.name.trim()} className="pantul aspect-[3/4] w-full rounded-2xl border-[3px] border-black" /></div>
          <span className="vsbesar">VS</span>
          <div className="kanan w-[42%]"><Face name={challenge ? "" : p2.name.trim()} className="pantul telat aspect-[3/4] w-full rounded-2xl border-[3px] border-black" /></div>
        </div>
        <button type="button" className="tombol pantul w-full" onClick={() => batal.current?.abort()}>Batalkan battle</button>
        <div className="jalur my-3"><i /></div>
        <p className="font-bold">{STEPS[step]}</p>
      </section>
    );
  else if (tab === "turnamen")
    isi = <section className="panel raster p-6 text-center"><h2 className="judul text-4xl">Mode Turnamen</h2><p className="balon mt-4">Segera hadir! TUNGGU YA!</p></section>;
  else if (tab === "online")
    isi = <Online pick={p1} setPick={(v) => ubah("p1", v)} onHasil={(d) => { setResult(d); setTab("arena"); document.querySelector("main")?.scrollTo(0, 0); }} />;
  else if (tab === "room")
    isi = <Debat pick={p1} setPick={(v) => ubah("p1", v)} Roster={Roster} />;
  else if (result)
    isi = <Hasil key={result.story} result={result} ulang={() => setResult(null)} />;
  else
    isi = (
      <>
        <section className="relative grid grid-cols-2 gap-3">
          {["p1", "p2"].map((id) => {
            const ai = id === "p2" && challenge;
            return (
              <div key={id} className={"panel kartu space-y-2 p-2 " + (aktif === id ? "dipilih" : "")}>
                <button type="button" aria-pressed={aktif === id} onClick={() => setAktif(id)} className="tekan block w-full">
                  <span className="label">{SIDE[id]}</span>
                  <Face name={ai ? "" : pemain[id].name.trim()} className="foto raster aspect-square w-full rounded-2xl border-[3px] border-black" />
                </button>
                <input className="isian" aria-label={`Nama ${SIDE[id]}`} placeholder={ai ? "Dipilih AI" : "Nama"} maxLength={80} disabled={ai}
                  value={ai ? "" : pemain[id].name} onFocus={() => setAktif(id)} onChange={(e) => ubah(id, { ...pemain[id], name: e.target.value })} />
                {versi && <input className="isian" aria-label={`Versi ${SIDE[id]}`} placeholder="Versi" maxLength={80} disabled={ai}
                  value={ai ? "" : pemain[id].version} onChange={(e) => ubah(id, { ...pemain[id], version: e.target.value })} />}
              </div>
            );
          })}
          <span className="vsbulat tengah">VS</span>
        </section>
        <div className="grid grid-cols-3 gap-3">
          <button type="button" className="tombol !text-base" onClick={() => pilih(acak(pemain[aktif === "p1" ? "p2" : "p1"].name))}><Icon n="dice" />Acak<span className="sfx">SHUF!</span></button>
          <button type="button" aria-pressed={challenge} className={"tombol !text-base " + (challenge ? "merah" : "")} onClick={() => setChallenge(!challenge)}><Icon n="bot" />Lawan AI<span className="sfx">GRR!</span></button>
          <button type="button" aria-pressed={versi} className={"tombol !text-base " + (versi ? "merah" : "")} onClick={() => setVersi(!versi)}>Versi</button>
        </div>
        {error && <p role="alert" className="balon text-merah">{error}</p>}
        {!(aktif === "p2" && challenge) && <PilihVersi name={pemain[aktif].name} value={pemain[aktif].version} onPick={(v) => ubah(aktif, { ...pemain[aktif], version: v })} />}
        <section className="panel p-2">
          <p className="label">PILIH UNTUK {SIDE[aktif]}</p>
          <Roster aktif={pemain[aktif].name} onPilih={pilih} />
        </section>
      </>
    );

  return (
    <>
      <div className="flex h-dvh flex-col">
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className={"mx-auto w-full space-y-5 p-3 pb-8 " + (tab === "room" ? "max-w-3xl" : "max-w-md") }>
        <header className="pr-16">
          <h1 aria-label="ZaswinDBA" className="logo judul text-5xl leading-none">
            {[..."ZaswinDBA"].map((h, i) => (
              <span key={i} aria-hidden="true" className={i > 5 ? "text-merah" : ""} style={{ "--i": i }}>{h}</span>
            ))}
          </h1>
          <div aria-hidden="true" className="tebasan" />
          <p className="subjudul judul">Death Battle Arena</p>
        </header>
        {isi}
        </div>
      </main>
      <NavGeser aktif={tanya || loading || (result && tab === "arena") ? 1 : { arena: 0, turnamen: 2, online: 3, room: 4 }[tab]} disabled={loading} pilih={(k) => (k !== "db" ? setTab(k) : p1.name.trim() && (challenge || p2.name.trim()) ? setTanya(true) : fight())} />
      {tanya && (
        <div role="dialog" aria-modal="true" aria-label="Mulai battle?" className="latar fixed inset-0 z-50 flex items-end bg-black/45" onClick={() => setTanya(false)}>
          <div className="lembar mx-auto w-full max-w-md space-y-4 px-5 pt-3 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto h-1.5 w-11 rounded-full bg-black/20" />
            <h2 className="judul pop text-3xl">Mulai battle?</h2>
            <div className="flex items-center justify-center gap-4">
              <Face name={p1.name.trim()} className="kiri size-24 rounded-2xl border-[3px] border-black" />
              <span className="vsbulat hantam">VS</span>
              <Face name={challenge ? "" : p2.name.trim()} className="kanan size-24 rounded-2xl border-[3px] border-black" />
            </div>
            <p className="font-bold">{p1.name} melawan {challenge ? "pilihan AI" : p2.name}</p>
            <div className="susul grid grid-cols-2 gap-3">
              <button type="button" className="tombol" onClick={() => setTanya(false)}>Batal</button>
              <button type="button" className="tombol merah kilau" onClick={() => { setTanya(false); fight(); }}>Mulai battle</button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

export default function Home() {
  return (<><Arena /><Efek /></>);
}
