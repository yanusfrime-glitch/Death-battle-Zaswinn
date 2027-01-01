import { Redis } from "@upstash/redis";
import { createHash, timingSafeEqual } from "crypto";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});
const PESAN = "menu:pesan", UMUM = "menu:umum";
const bersih = (v, n) => String(v ?? "").trim().slice(0, n);
const gagal = (error, status = 400) => Response.json({ error }, { status });
const hash = (v) => createHash("sha256").update(String(v)).digest();
const hitung = async (k, detik) => { const n = await redis.incr(k); if (n === 1) await redis.expire(k, detik); return n; };

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const ip = req.headers.get("x-real-ip") || "anon";
  const saya = bersih(b.saya, 60); // token acak per perangkat
  if (saya.length < 10) return gagal("Muat ulang halaman.");
  try {
    let admin = false;
    if (b.sandi) {
      const salah = `menu:salah:${ip}`;
      if (Number(await redis.get(salah)) >= 5) return gagal("Kebanyakan salah. Coba 15 menit lagi.", 429);
      const benar = process.env.ADMIN_PASSWORD;
      admin = !!benar && timingSafeEqual(hash(b.sandi), hash(benar));
      if (!admin) { await hitung(salah, 900); return gagal("Password admin salah.", 403); }
    }

    if (b.aksi === "kirim") {
      const teks = bersih(b.teks, 500);
      if (teks.length < (b.jenis === "Karakter" ? 2 : 5)) return gagal("Pesan terlalu pendek.");
      if ((await hitung(`menu:kirim:${ip}`, 600)) > 5) return gagal("Pelan-pelan, tunggu 10 menit.", 429);
      const id = `${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
      await redis.hset(PESAN, { [id]: {
        id, teks, nama: bersih(b.nama, 20) || "Anonim", privat: !!b.privat, pemilik: saya, balasan: "",
        jenis: ["Ide", "Protes", "Bug", "Karakter"].includes(b.jenis) ? b.jenis : "Ide",
      } });
      // simpan maksimal 200 pesan terbaru
      const ids = (await redis.hkeys(PESAN)).sort();
      if (ids.length > 200) await redis.hdel(PESAN, ...ids.slice(0, ids.length - 200));
    } else if (b.aksi === "setuju" || b.aksi === "balas" || b.aksi === "hapus" || b.aksi === "status" || b.aksi === "catatan") {
      const p = await redis.hget(PESAN, bersih(b.id, 40));
      if (!p) return gagal("Pesan sudah tidak ada.", 404);
      if (b.aksi === "setuju") {
        if (p.privat) return gagal("Pesan pribadi.");
        const k = `menu:setuju:${p.id}`;
        if (!(await redis.sadd(k, ip))) await redis.srem(k, ip);
      } else if (!admin) return gagal("Khusus admin.", 403);
      else if (b.aksi === "status") await redis.hset(PESAN, { [p.id]: { ...p, status: ["tunggu", "masuk", "belum"].includes(b.status) ? b.status : "tunggu" } });
      else if (b.aksi === "catatan") await redis.hset(PESAN, { [p.id]: { ...p, catatan: bersih(b.teks, 140) } });
      else if (b.aksi === "balas") await redis.hset(PESAN, { [p.id]: { ...p, balasan: bersih(b.teks, 500), waktuBalas: Date.now() } });
      else await redis.hdel(PESAN, p.id);
    } else if (b.aksi === "hapusUmum") {
      if (!admin) return gagal("Khusus admin.", 403);
      const sisa = (await redis.lrange(UMUM, 0, 19)).filter((u) => u.waktu !== Number(b.waktu));
      await redis.del(UMUM);
      if (sisa.length) await redis.rpush(UMUM, ...sisa);
    } else if (b.aksi === "umumkan") {
      if (!admin) return gagal("Khusus admin.", 403);
      const teks = bersih(b.teks, 500);
      if (teks) { await redis.lpush(UMUM, { teks, waktu: Date.now() }); await redis.ltrim(UMUM, 0, 19); }
    }

    // selalu balas dengan data terbaru; token pemilik tidak pernah dikirim
    const semua = Object.values((await redis.hgetall(PESAN)) ?? {})
      .filter((p) => admin || !p.privat || p.pemilik === saya)
      .sort((a, z) => z.id.localeCompare(a.id)).slice(0, 50);
    const pesan = await Promise.all(semua.map(async ({ pemilik, ...p }) => ({
      ...p, punyaku: pemilik === saya, setuju: p.privat ? 0 : await redis.scard(`menu:setuju:${p.id}`),
    })));
    return Response.json({ pesan, umum: await redis.lrange(UMUM, 0, 19), admin });
  } catch (e) {
    console.error(e);
    return gagal("Server lagi sibuk. Coba lagi.", 502);
  }
}
