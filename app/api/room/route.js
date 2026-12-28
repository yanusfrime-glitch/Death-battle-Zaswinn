import { Redis } from "@upstash/redis";

export const maxDuration = 120;

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

const TTL = 60 * 60 * 2;
const clean = (v, max = 80) => String(v ?? "").replace(/[\r\n"]/g, " ").trim().slice(0, max);
const fail = (error, status = 400) => Response.json({ error }, { status });
const roomKey = (kode) => `deathbattle:room:${clean(kode, 6).toUpperCase()}`;

function normalizePick(p) {
  return {
    name: clean(p?.name ?? p?.char, 80),
    version: clean(p?.version ?? p?.versi, 80),
  };
}

async function readRoom(kode) {
  const room = await redis.hgetall(roomKey(kode));
  if (!room?.p1) return null;
  return room;
}

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const aksi = clean(b.aksi, 20).toLowerCase();

  try {
    const nama = clean(b.nama, 20) || "Anonim";
    const pick = normalizePick(b.pick);
    const kodeInput = clean(b.kode, 6).toUpperCase();

    if (["buat", "cari"].includes(aksi)) {
      if (!pick.name) return fail("Pilih karakter dulu.");

      // Matchmaking: one shared queue entry, protected by Redis NX.
      if (aksi === "cari") {
        const queueKey = "deathbattle:queue";
        const candidate = await redis.get(queueKey);
        if (candidate?.kode && candidate.token !== b.token) {
          const lock = await redis.set("deathbattle:queue:lock", 1, { nx: true, ex: 8 });
          if (lock) {
            try {
              const latest = await redis.get(queueKey);
              if (latest?.kode && latest.token !== b.token) {
                const key = roomKey(latest.kode);
                const room = await redis.hgetall(key);
                if (room?.p1 && !room.p2) {
                  const token = crypto.randomUUID();
                  const player2 = { nama, pick, token };
                  const added = await redis.hsetnx(key, "p2", player2);
                  if (added) {
                    await redis.hset(key, { status: "ready" });
                    await redis.del(queueKey);
                    return Response.json({ kode: latest.kode, token, host: false, pick });
                  }
                }
              }
            } finally {
              await redis.del("deathbattle:queue:lock");
            }
          }
        }

        const kode = crypto.randomUUID().slice(0, 6).toUpperCase();
        const token = crypto.randomUUID();
        const room = { kode, token, host: true, pick };
        await redis.hset(roomKey(kode), {
          p1: { nama, pick, token },
          status: "waiting",
          queueToken: token,
        });
        await redis.expire(roomKey(kode), 90);
        await redis.set(queueKey, { kode, token, nama, pick, created: Date.now() }, { ex: 90 });
        return Response.json(room);
      }

      const kode = crypto.randomUUID().slice(0, 6).toUpperCase();
      const token = crypto.randomUUID();
      const room = { kode, token, host: true, pick };
      await redis.hset(roomKey(kode), {
        p1: { nama, pick, token },
        status: "waiting",
      });
      await redis.expire(roomKey(kode), TTL);
      return Response.json(room);
    }

    if (aksi === "gabung") {
      if (!kodeInput || !pick.name) return fail("Masukkan kode room dan pilih karakter.");
      const key = roomKey(kodeInput);
      const room = await redis.hgetall(key);
      if (!room?.p1) return fail("Room tidak ditemukan atau sudah kedaluwarsa.", 404);
      if (room.p2) return fail("Room sudah penuh.");
      const token = crypto.randomUUID();
      const player2 = { nama, pick, token };
      const added = await redis.hsetnx(key, "p2", player2);
      if (!added) return fail("Room sudah penuh.");
      await redis.hset(key, { status: "ready" });
      return Response.json({ kode: kodeInput, token, host: false, pick });
    }

    if (aksi === "lihat") {
      const kode = clean(b.kode, 6).toUpperCase();
      const token = clean(b.token, 100);
      if (!kode || !token) return fail("Data room tidak lengkap.");
      const room = await readRoom(kode);
      if (!room) return fail("Room tidak ditemukan atau sudah kedaluwarsa.", 404);

      const me = [room.p1, room.p2].find((p) => p?.token === token);
      if (!me) return fail("Kamu bukan pemain di room ini.", 403);
      const other = room.p1?.token === token ? room.p2 : room.p1;
      return Response.json({
        kode,
        token,
        host: room.p1?.token === token,
        pick: me.pick,
        lawan: other?.nama || null,
        hasil: room.hasil || null,
        salah: room.status === "closed" ? "Room sudah dibatalkan." : null,
      });
    }

    if (aksi === "mulai") {
      const kode = clean(b.kode, 6).toUpperCase();
      const token = clean(b.token, 100);
      const room = await readRoom(kode);
      if (!room?.p1 || !room?.p2) return fail("Lawan belum masuk room.");
      if (room.p1.token !== token) return fail("Hanya host yang bisa memulai battle.", 403);
      if (room.hasil) return Response.json({ ok: true, hasil: room.hasil });

      const lock = await redis.set(`${roomKey(kode)}:battle-lock`, 1, { nx: true, ex: 120 });
      if (!lock) return Response.json({ ok: true, status: "battle sedang diproses" });
      try {
        const origin = new URL(req.url).origin;
        const response = await fetch(`${origin}/api/battle`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p1: room.p1.pick, p2: room.p2.pick, challenge: false }),
        });
        const hasil = await response.json().catch(() => null);
        if (!response.ok || !hasil?.winner) return fail(hasil?.error || "Battle gagal diproses.", 502);
        await redis.hset(roomKey(kode), { hasil, status: "finished" });
        await redis.expire(roomKey(kode), TTL);
        return Response.json({ ok: true, hasil });
      } finally {
        await redis.del(`${roomKey(kode)}:battle-lock`);
      }
    }

    if (aksi === "batal" || aksi === "cancel") {
      const kode = clean(b.kode, 6).toUpperCase();
      const token = clean(b.token, 100);
      const room = await readRoom(kode);
      if (!room) return Response.json({ ok: true });
      if (![room.p1?.token, room.p2?.token].includes(token)) return fail("Kamu bukan pemain di room ini.", 403);
      await redis.hset(roomKey(kode), { status: "closed" });
      await redis.expire(roomKey(kode), 60);
      if (room.queueToken) await redis.del("deathbattle:queue");
      return Response.json({ ok: true });
    }

    return fail("Aksi tidak dikenal.");
  } catch (e) {
    console.error("Death Battle room API:", e);
    return fail("Server room sedang bermasalah. Cek konfigurasi Upstash Redis.", 500);
  }
}
