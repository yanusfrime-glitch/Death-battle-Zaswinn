"use client";
import { useEffect, useState } from "react";

const baca = () => { try { return localStorage.getItem("tema") || "auto"; } catch { return "auto"; } };
const pasang = () => {
  const mode = baca(), jam = new Date().getHours();
  document.documentElement.classList.toggle("gelap", mode === "gelap" || (mode === "auto" && (jam >= 21 || jam < 5)));
};

// otomatis gelap jam 21.00 sampai 05.00 (jam HP)
export default function Tema() {
  useEffect(() => {
    pasang();
    const t = setInterval(pasang, 30000);
    document.addEventListener("visibilitychange", pasang);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", pasang); };
  }, []);
  return null;
}

export function PilihTema() {
  const [mode, setMode] = useState("auto");
  useEffect(() => { setMode(baca()); }, []);
  return (
    <div className="rounded-2xl border-[3px] border-black bg-white p-3">
      <p className="font-bold">🌙 Tema</p>
      <div className="mt-2 flex gap-2">
        {[["auto", "Otomatis"], ["terang", "Terang"], ["gelap", "Gelap"]].map(([k, label]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => { try { localStorage.setItem("tema", k); } catch {} setMode(k); pasang(); }}
            className={"flex-1 rounded-full border-2 border-black py-1 text-xs font-bold " + (mode === k ? "bg-red-600 text-white" : "bg-white")}>{label}</button>
        ))}
      </div>
    </div>
  );
}
