import { createHash } from "crypto";
import { KATEGORI } from "../roster";

// misi harian: adu dua karakter dari satu kategori, ganti tiap hari (WIB)
export const misiHariIni = () => {
  const k = Object.keys(KATEGORI);
  return k[Math.floor((Date.now() + 7 * 3600e3) / 86400e3) % k.length];
};

// +20 EXP kalau sesuai misi, +15 kalau tidak, 100 EXP = 1 poin peringkat, maksimal 10 battle per hari
export async function beriExp(redis, saya, petarung = []) {
  if (!/^[\w-]{20,60}$/.test(String(saya ?? ""))) return;
  const id = createHash("sha256").update(saya).digest("hex").slice(0, 24);
  if (!(await redis.hget("rank:nama", id))) return; // cuma yang sudah ikut papan
  const wib = new Date(Date.now() + 7 * 3600e3).toISOString();
  const hari = wib.slice(0, 10), bulan = wib.slice(0, 7);
  const kunci = `rank:misi:${id}:${hari}`;
  const n = await redis.incr(kunci);
  if (n === 1) await redis.expire(kunci, 172800);
  if (n > 10) return;
  const daftar = KATEGORI[misiHariIni()].map((x) => x.toLowerCase());
  const tambah = petarung.length === 2 && petarung.every((x) => daftar.includes(String(x).toLowerCase())) ? 20 : 15;
  const exp = await redis.hincrby(`rank:exp:${bulan}`, id, tambah);
  await redis.expire(`rank:exp:${bulan}`, 100 * 86400);
  if (Math.floor(exp / 100) > Math.floor((exp - tambah) / 100)) {
    await redis.zincrby(`rank:poin:${bulan}`, 1, id);
    await redis.expire(`rank:poin:${bulan}`, 100 * 86400);
  }
}
