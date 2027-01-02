// perantara foto untuk poster, hanya dari sumber gambar yang dikenal
const BOLEH = ["s4.anilist.co", "upload.wikimedia.org", "cdn.myanimelist.net", "static.wikia.nocookie.net"];

export async function GET(req) {
  let u;
  try { u = new URL(new URL(req.url).searchParams.get("u")); } catch { return new Response("alamat salah", { status: 400 }); }
  if (u.protocol !== "https:" || !BOLEH.includes(u.hostname)) return new Response("sumber tidak diizinkan", { status: 403 });
  const res = await fetch(u, { redirect: "error", headers: { "User-Agent": "ZaswinDBA/1.0 (https://zaswindba.vercel.app)" } }).catch(() => null);
  const jenis = res?.headers.get("content-type") ?? "";
  if (!res?.ok || !jenis.startsWith("image/") || jenis.includes("svg")) return new Response("gagal", { status: 502 });
  return new Response(res.body, { headers: { "Content-Type": jenis, "Cache-Control": "public, max-age=86400" } });
}
