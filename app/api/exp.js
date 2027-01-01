import { createHash } from "crypto";

// +20 EXP tiap battle selesai, 100 EXP = 1 poin peringkat, maksimal 10 battle per hari
export async function beriExp(redis, saya) {
  if (!/^[\w-]{20,60}$/.test(String(saya ?? ""))) return;
  const id = createHash("sha256").update(saya).digest("hex").slice(0, 24);
  if (!(await redis.hget("rank:nama", id))) return; // cuma yang sudah ikut papan
  const wib = new Date(Date.now() + 7 * 3600e3).toISOString();
  const hari = wib.slice(0, 10), bulan = wib.slice(0, 7);
  const kunci = `rank:misi:${id}:${hari}`;
  const n = await redis.incr(kunci);
  if (n === 1) await redis.expire(kunci, 172800);
  if (n > 10) return;
  const exp = await redis.hincrby(`rank:exp:${bulan}`, id, 20);
  await redis.expire(`rank:exp:${bulan}`, 100 * 86400);
  if (exp % 100 === 0) {
    await redis.zincrby(`rank:poin:${bulan}`, 1, id);
    await redis.expire(`rank:poin:${bulan}`, 100 * 86400);
  }
}
