import { useEffect, useState } from "react";

const PHRASE = "OPENCHANNEL87";

export const EasterEgg = () => {
  const [active, setActive] = useState(false);
  const [buf, setBuf] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.length === 1) {
        const next = (buf + e.key.toUpperCase()).slice(-PHRASE.length);
        setBuf(next);
        if (next === PHRASE) setActive(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buf]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-void/95 flex items-center justify-center p-6" role="dialog" aria-label="Hidden broadcast">
      <div className="absolute inset-0 static-burst" aria-hidden />
      <div className="relative max-w-2xl text-center border-2 border-neon-green box-glow-blue bg-void/90 p-8">
        <div className="font-osd text-neon-green text-glow-green text-2xl mb-3 flicker">▌ HIDDEN TRANSMISSION RECEIVED ▌</div>
        <h3 className="font-display text-3xl sm:text-4xl text-chroma">CHANNEL 87.5</h3>
        <p className="font-mono text-foreground/90 mt-4 leading-relaxed">
          You weren't supposed to find this frequency. The host has not been seen since the 1987
          equinox broadcast. If you can read this, please water the antenna and feed the cat.
        </p>
        <p className="font-osd text-neon-magenta text-glow-magenta text-xl mt-6">— END OF SIGNAL —</p>
        <button
          onClick={() => setActive(false)}
          className="mt-6 font-osd text-xl px-6 py-1 border-2 border-neon-blue text-neon-blue text-glow-blue hover-chroma"
        >
          ▶ RETUNE
        </button>
      </div>
    </div>
  );
};
