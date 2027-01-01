import { Redis } from "@upstash/redis";
import { createHash, timingSafeEqual } from "crypto";
import { misiHariIni } from "../exp";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});
const hash = (v) => createHash("sha256").update(String(v)).digest();
const kode = (v) => hash(v).toString("hex").slice(0, 24);
const gagal = (error, status = 400) => Response.json({ error }, { status });
const hitung = async (k, detik) => { const n = await redis.incr(k); if (n === 1) await redis.expire(k, detik); return n; };
const NAMA = "rank:nama", PAKAI = "rank:pakai", BLOKIR = "rank:blokir";

export async function POST(req) {
  const b = await req.json().catch(() => null);
  const saya = String(b?.saya ?? "");
  if (!/^[\w-]{20,60}$/.test(saya)) return gagal("Muat ulang halaman.");
  try {
    // IP dan token cuma disimpan dalam bentuk hash
    const ip = kode((process.env.ADMIN_PASSWORD || "") + (req.headers.get("x-real-ip") || "anon"));
    const id = kode(saya);
    const [laju, namaLama] = await Promise.all([hitung(`rank:laju:${ip}`, 60), redis.hget(NAMA, id)]);
    if (laju > 30) return gagal("Pelan-pelan dulu.", 429);

    const wib = new Date(Date.now() + 7 * 3600e3).toISOString();
    const hari = wib.slice(0, 10), bulan = wib.slice(0, 7);
    const POIN = `rank:poin:${bulan}`;

    let admin = false;
    if (b.sandi) {
      const salah = `menu:salah:${req.headers.get("x-real-ip") || "anon"}`;
      if (Number(await redis.get(salah)) >= 5) return gagal("Kebanyakan salah. Coba 15 menit lagi.", 429);
      const benar = process.env.ADMIN_PASSWORD;
      admin = !!benar && timingSafeEqual(hash(b.sandi), hash(benar));
      if (!admin) { await hitung(salah, 900); return gagal("Password admin salah.", 403); }
    }

    let nama = namaLama;
    if (b.aksi === "ikut" && !nama) {
      const baru = String(b.nama ?? "").trim().replace(/\s+/g, " ");
      if (!/^[A-Za-z0-9 _.-]{2,20}$/.test(baru)) return gagal("Nama 2-20 huruf atau angka.");
      const polos = baru.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!polos || /admin|zaswin/.test(polos)) return gagal("Nama itu nggak bisa dipakai.");
      if (await redis.sismember(BLOKIR, id)) return gagal("Perangkat ini diblokir admin.", 403);
      if ((await hitung(`rank:daftar:${ip}:${hari}`, 86400)) > 5) return gagal("Kebanyakan daftar hari ini.", 429);
      if (!(await redis.hsetnx(PAKAI, polos, id))) return gagal("Nama sudah dipakai.");
      await redis.hset(NAMA, { [id]: baru });
      nama = baru;
    } else if (b.aksi === "keluar" || (admin && b.aksi === "hapus")) {
      const target = b.aksi === "hapus" ? String(b.id ?? "") : id;
      const lama = await redis.hget(NAMA, target);
      if (lama) {
        await redis.hdel(PAKAI, String(lama).toLowerCase().replace(/[^a-z0-9]/g, ""));
        await redis.hdel(NAMA, target);
        await redis.zrem(POIN, target);
        await redis.hdel(`rank:exp:${bulan}`, target);
        if (b.aksi === "hapus") await redis.sadd(BLOKIR, target);
      }
      if (target === id) nama = null;
    }

    // poin dihitung server: maksimal 1 per hari, tanggal dari server
    if (nama && (await redis.set(`rank:hadir:${id}:${hari}`, 1, { nx: true, ex: 172800 }))) {
      await redis.zincrby(POIN, 1, id);
      await redis.expire(POIN, 100 * 86400);
    }

    // permintaan yang bersamaan digabung jadi satu perjalanan ke database
    const [mentah, urut, skor, exp] = await Promise.all([
      redis.zrange(POIN, 0, 9, { rev: true, withScores: true }),
      nama ? redis.zrevrank(POIN, id) : null,
      nama ? redis.zscore(POIN, id) : null,
      nama ? redis.hget(`rank:exp:${bulan}`, id) : null,
    ]);
    const daftar = [];
    for (let i = 0; i < mentah.length; i += 2) daftar.push([String(mentah[i]), Number(mentah[i + 1])]);
    const namanya = await Promise.all(daftar.map(([pid]) => redis.hget(NAMA, pid)));
    const top = daftar.flatMap(([pid, poin], i) => (namanya[i] ? [{ nama: String(namanya[i]), poin, aku: pid === id, ...(admin && { id: pid }) }] : []));
    const saku = nama ? { nama: String(nama), poin: Number(skor) || 0, urut: urut == null ? null : urut + 1, exp: (Number(exp) || 0) % 100 } : null;
    return Response.json({ misi: misiHariIni(), top, saya: saku, admin });
  } catch (e) {
    console.error(e);
    return gagal("Server lagi sibuk. Coba lagi.", 502);
  }
}
