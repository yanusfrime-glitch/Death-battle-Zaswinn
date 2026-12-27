import { Redis } from "@upstash/redis";
import { POST as simulasi } from "../battle/route";

export const maxDuration = 300;
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});
const TTL = 900;
const clean = (v, n = 80) => String(v ?? "").replace(/[\r\n"]/g, " ").trim().slice(0, n);
const gagal = (error, status = 400) => Response.json({ error }, { status });

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  let kode = clean(b.kode, 6).toUpperCase();
  const saya = {
    pid: crypto.randomUUID(),
    nama: clean(b.nama, 20) || "Pemain",
    pick: { name: clean(b.pick?.name), version: clean(b.pick?.version) },
  };
  const masuk = async (k) => {
    const r = await redis.hgetall(`room:${k}`);
    return r?.p1 && !r.p2 && (await redis.hsetnx(`room:${k}`, "p2", saya)) ? r : null;
  };
  const buat = async (acak) => {
    kode = crypto.randomUUID().slice(0, 6).toUpperCase();
    await redis.hset(`room:${kode}`, { p1: saya, hidup: Date.now() });
    await redis.expire(`room:${kode}`, TTL);
    if (acak) await redis.rpush("antrean", kode);
    return Response.json({ kode, pid: saya.pid, host: true });
  };

  if (["buat", "cari", "gabung"].includes(b.aksi)) {
    if (!saya.pick.name) return gagal("Pilih karakter dulu.");
    if (b.aksi === "buat") return buat(false);
    if (b.aksi === "gabung")
      return (await masuk(kode)) ? Response.json({ kode, pid: saya.pid }) : gagal("Room tidak ada atau sudah penuh.");
    for (let i = 0; i < 10; i++) {
      const k = await redis.lpop("antrean");
      if (!k) break;
      const hidup = await redis.hget(`room:${k}`, "hidup");
      // room yang ditinggal pembuatnya dilewati
      if (Date.now() - Number(hidup) < 10000 && (await masuk(k))) return Response.json({ kode: k, pid: saya.pid });
    }
    return buat(true);
  }

  const key = `room:${kode}`;
  const r = await redis.hgetall(key);
  if (!r?.p1) return gagal("Room sudah tidak ada.", 404);
  const host = r.p1.pid === b.pid;
  if (!host && r.p2?.pid !== b.pid) return gagal("Kamu bukan pemain di room ini.", 403);

  if (b.aksi === "mulai") {
    if (!host || !r.p2 || !(await redis.hsetnx(key, "jalan", 1))) return Response.json({});
    const headers = { "content-type": "application/json", "x-real-ip": req.headers.get("x-real-ip") || "anon" };
    // tanpa Google Search: hasil dibagi ke dua pemain
    const body = JSON.stringify({ p1: r.p1.pick, p2: r.p2.pick, tanpaCari: true });
    const res = await simulasi(new Request(req.url, { method: "POST", headers, body }));
    const data = await res.json();
    await redis.hset(key, res.ok ? { hasil: data } : { salah: data.error });
    return Response.json({});
  }

  if (host) await redis.hset(key, { hidup: Date.now() });
  return Response.json({ lawan: (host ? r.p2 : r.p1)?.nama ?? "", hasil: r.hasil ?? null, salah: r.salah ?? "" });
}
