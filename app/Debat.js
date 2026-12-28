import { useEffect, useRef, useState } from "react";

const panggil = async (body) => {
  const res = await fetch("/api/debat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const d = await res.json().catch(() => ({ error: "Server error. Coba lagi." }));
  if (!res.ok) throw new Error(d.error || "Permintaan gagal.");
  return d;
};

export default function Debat({ pick, setPick, Roster }) {
  const [nama, setNama] = useState("");
  const [kode, setKode] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("debat") ?? ""
      : ""
  );
  const [sesi, setSesi] = useState(() => {
    try {
      return typeof window !== "undefined" ? JSON.parse(localStorage.getItem("debat")) : null;
    } catch {
      return null;
    }
  });
  const [room, setRoom] = useState(null);
  const [teks, setTeks] = useState("");
  const [info, setInfo] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const juriMulaiRef = useRef("");

  const simpan = (s) => {
    setSesi(s);
    setRoom(null);
    setPesan("");
    setInfo("");
    setTeks("");
    juriMulaiRef.current = "";
    try {
      if (typeof window !== "undefined") {
        s ? localStorage.setItem("debat", JSON.stringify(s)) : localStorage.removeItem("debat");
      }
    } catch {}
  };

  const jalankan = async (fn) => {
    if (sibuk) return;
    setSibuk(true);
    setPesan("");
    try {
      await fn();
    } catch (e) {
      setPesan(e?.message || "Terjadi kesalahan. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  };

  const masuk = (aksi) =>
    jalankan(async () => {
      if (!nama.trim()) throw new Error("Isi namamu dulu.");
      if (!pick?.name?.trim()) throw new Error("Pilih atau masukkan karakter dulu.");
      const hasil = await panggil({
        aksi,
        kode: kode.trim().toUpperCase(),
        nama: nama.trim(),
        char: pick.name.trim(),
        versi: pick.version?.trim() || "",
      });
      simpan({ kode: hasil.kode, token: hasil.token, host: hasil.host });
    });

  useEffect(() => {
    if (!sesi?.kode || !sesi?.token) return;
    let hidup = true;
    let timer;

    const cek = async () => {
      try {
        const d = await panggil({ aksi: "lihat", ...sesi });
        if (hidup) {
          setRoom(d);
          setPesan((old) => (old.startsWith("Room Debat bermasalah:") ? "" : old));
        }
      } catch (e) {
        if (hidup) setPesan(e.message || "Gagal memperbarui room.");
      }
      if (hidup) timer = setTimeout(cek, 2500);
    };

    cek();
    return () => {
      hidup = false;
      clearTimeout(timer);
    };
  }, [sesi]);

  const perluJuri = !!(room && room.pesan.length >= room.total && !room.putusan);
  const putuskan = () =>
    jalankan(async () => {
      const hasil = await panggil({ aksi: "putuskan", ...sesi });
      if (hasil.putusan) {
        setRoom((lama) => (lama ? { ...lama, putusan: hasil.putusan, status: "finished" } : lama));
      }
    });

  useEffect(() => {
    if (!perluJuri || !sesi?.kode || juriMulaiRef.current === sesi.kode) return;
    juriMulaiRef.current = sesi.kode;
    putuskan();
    // Sengaja hanya memicu sekali ketika semua argumen sudah masuk.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perluJuri, sesi?.kode]);

  if (!sesi) {
    return (
      <section className="panel space-y-3 p-4">
        <h2 className="judul text-3xl">Room Debat</h2>
        <input
          className="isian"
          placeholder="Namamu"
          maxLength={20}
          value={nama}
          onChange={(e) => setNama(e.target.value)}
        />
        <input
          className="isian"
          placeholder="Karaktermu"
          maxLength={80}
          value={pick.name}
          onChange={(e) => setPick({ name: e.target.value, version: "" })}
        />
        <input
          className="isian"
          placeholder="Versi (boleh kosong)"
          maxLength={80}
          value={pick.version || ""}
          onChange={(e) => setPick({ ...pick, version: e.target.value })}
        />
        <Roster aktif={pick.name} onPilih={(n) => setPick({ name: n, version: "" })} />
        <button
          type="button"
          className="tombol merah w-full"
          disabled={sibuk}
          onClick={() => masuk("buat")}
        >
          {sibuk ? "Membuat room..." : "Buat room"}
        </button>
        <input
          className="isian"
          placeholder="Kode room (6 karakter)"
          maxLength={6}
          value={kode}
          onChange={(e) => setKode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
        />
        <button
          type="button"
          className="tombol w-full"
          disabled={sibuk}
          onClick={() => masuk("gabung")}
        >
          {sibuk ? "Gabung..." : "Gabung room"}
        </button>
        {pesan && <p role="alert" className="balon">{pesan}</p>}
      </section>
    );
  }

  const lihatInfo = (p) =>
    jalankan(async () => {
      setInfo("Mencari info karakter...");
      try {
        const hasil = await panggil({ aksi: "info", char: p.char, versi: p.versi });
        setInfo(`${p.char}: ${hasil.info}`);
      } catch (e) {
        setInfo("");
        throw e;
      }
    });

  const giliranku =
    !!room?.p2 &&
    room.pesan.length < room.total &&
    room.giliran === room.saya &&
    room.status === "debating";

  const salinLink = async () => {
    try {
      const link = `${window.location.origin}/?debat=${sesi.kode}`;
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard tidak tersedia di browser ini.");
      await navigator.clipboard.writeText(link);
      setPesan("Link undangan berhasil disalin!");
    } catch (e) {
      setPesan(e.message || "Gagal menyalin link. Salin kode room secara manual.");
    }
  };

  return (
    <section className="space-y-3">
      <div className="panel p-3 text-center">
        <p className="judul text-2xl">Room {sesi.kode}</p>
        <p className="text-sm opacity-80">
          {!room?.p2 ? "Menunggu lawan bergabung..." : room.status === "finished" ? "Debat selesai" : "Debat berlangsung"}
        </p>
        <button type="button" className="tombol w-full" onClick={salinLink}>
          Salin link undangan
        </button>
        {room && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {["p1", "p2"].map((s) =>
              room[s] ? (
                <button
                  type="button"
                  key={s}
                  className="tombol !text-base"
                  disabled={sibuk}
                  onClick={() => lihatInfo(room[s])}
                >
                  {room[s].nama}: {room[s].char} ⓘ
                </button>
              ) : (
                <p key={s} className="font-bold">Menunggu lawan...</p>
              )
            )}
          </div>
        )}
      </div>

      {info && <p className="panel p-3" onClick={() => setInfo("")}>{info}</p>}

      {room?.pesan.map((m, i) => (
        <div
          key={`${m.waktu || i}-${i}`}
          className={"panel max-w-[85%] rounded-2xl p-3 " + (m.dari === room.saya ? "ml-auto" : "")}
        >
          <p className="judul">{room[m.dari]?.nama || m.dari} · argumen {i + 1}</p>
          <p className="break-words whitespace-pre-wrap">{m.teks}</p>
        </div>
      ))}

      {giliranku && (
        <div className="space-y-2">
          <textarea
            className="isian"
            rows={3}
            maxLength={600}
            placeholder="Giliranmu: tulis argumen dan feat (maks. 600 karakter)"
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
          />
          <button
            type="button"
            className="tombol merah w-full"
            disabled={sibuk || !teks.trim()}
            onClick={() =>
              jalankan(async () => {
                await panggil({ aksi: "kirim", teks: teks.trim(), ...sesi });
                setTeks("");
                setRoom(await panggil({ aksi: "lihat", ...sesi }));
              })
            }
          >
            {sibuk ? "Mengirim..." : "Kirim argumen"}
          </button>
        </div>
      )}

      {room?.p2 && !giliranku && room.pesan.length < room.total && (
        <p className="balon text-center">
          {room.status === "waiting" ? "Menunggu lawan..." : "Giliran lawan. Room diperbarui otomatis."}
        </p>
      )}

      {perluJuri && (
        <button type="button" className="tombol w-full" disabled={sibuk} onClick={putuskan}>
          {sibuk ? "Juri AI sedang menilai..." : "Minta putusan juri"}
        </button>
      )}

      {room?.putusan && (
        <div className="panel dipilih p-4">
          <p className="judul text-3xl">{room[room.putusan.pemenang]?.nama || room.putusan.pemenang} MENANG!</p>
          <p className="my-2">{room.putusan.alasan}</p>
          {[].concat(room.putusan.cek ?? []).map((c, i) => (
            <p key={i} className="text-sm">• {c}</p>
          ))}
          {room.putusan.difficulty && <p className="mt-2 text-sm">Tingkat debat: {room.putusan.difficulty}</p>}
        </div>
      )}

      {pesan && <p role="alert" className="balon">{pesan}</p>}

      <button
        type="button"
        className="tombol w-full"
        disabled={sibuk}
        onClick={() => simpan(null)}
      >
        Keluar room
      </button>
    </section>
  );
}
