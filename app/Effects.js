"use client";

import { useEffect, useState } from "react";

export default function Effects() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    function handleClick(e) {
      const x = e.clientX;
      const y = e.clientY;

      const particle = document.createElement("div");
      particle.style.position = "fixed";
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.width = "8px";
      particle.style.height = "8px";
      particle.style.borderRadius = "50%";
      particle.style.background = "#67e8f9";
      particle.style.boxShadow = "0 0 15px #67e8f9";
      particle.style.pointerEvents = "none";
      particle.style.zIndex = "99999";

      document.body.appendChild(particle);

      particle.animate(
        [
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(4)", opacity: 0 }
        ],
        { duration: 450, easing: "ease-out" }
      );

      setTimeout(() => particle.remove(), 450);

      if (!muted) {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 700;

        gain.gain.value = 0.04;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.05);
      }
    }

    document.addEventListener("click", handleClick);

    return () => document.removeEventListener("click", handleClick);
  }, [muted]);

  return (
    <button
      onClick={() => setMuted(!muted)}
      className="fixed bottom-4 right-4 z-[99999] rounded-full border border-cyan-300/30 bg-slate-900/70 px-4 py-2 text-sm text-cyan-200 backdrop-blur-xl"
    >
      {muted ? "🔇 Sound OFF" : "🔊 Sound ON"}
    </button>
  );
}"use client";

import { useEffect, useState } from "react";

export default function Effects() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    function handleClick(e) {
      const x = e.clientX;
      const y = e.clientY;

      const particle = document.createElement("div");
      particle.style.position = "fixed";
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.width = "8px";
      particle.style.height = "8px";
      particle.style.borderRadius = "50%";
      particle.style.background = "#67e8f9";
      particle.style.boxShadow = "0 0 15px #67e8f9";
      particle.style.pointerEvents = "none";
      particle.style.zIndex = "99999";

      document.body.appendChild(particle);

      particle.animate(
        [
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(4)", opacity: 0 }
        ],
        { duration: 450, easing: "ease-out" }
      );

      setTimeout(() => particle.remove(), 450);

      if (!muted) {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 700;

        gain.gain.value = 0.04;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.05);
      }
    }

    document.addEventListener("click", handleClick);

    return () => document.removeEventListener("click", handleClick);
  }, [muted]);

  return (
    <button
      onClick={() => setMuted(!muted)}
      className="fixed bottom-4 right-4 z-[99999] rounded-full border border-cyan-300/30 bg-slate-900/70 px-4 py-2 text-sm text-cyan-200 backdrop-blur-xl"
    >
      {muted ? "🔇 Sound OFF" : "🔊 Sound ON"}
    </button>
  );
}
