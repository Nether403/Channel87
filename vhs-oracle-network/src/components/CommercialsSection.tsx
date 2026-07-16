import { useEffect, useState } from "react";
import { COMMERCIALS_FIXTURE } from "@/lib/offlineFixtures";

type Ad = { id: string; product: string; tagline: string; price: string | null; hotline: string | null };

export const CommercialsSection = () => {
  // Curated content ships in the bundle — no round-trip, no DB.
  const [ads] = useState<Ad[]>(COMMERCIALS_FIXTURE);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (ads.length === 0) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % ads.length), 4500);
    return () => clearInterval(id);
  }, [ads.length]);

  const ad = ads[idx];

  return (
    <section id="commercials" className="py-16 px-4 border-t border-neon-magenta/30">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="font-osd text-neon-green text-glow-green text-2xl">▌ COMMERCIAL BREAK</div>
          <h2 className="font-display text-3xl sm:text-5xl text-chroma mt-2">★ NOW AVAILABLE ★</h2>
        </div>

        {ad && (
          <div className="border-2 border-neon-green/60 box-glow-blue bg-void/80 p-6 sm:p-10 text-center relative overflow-hidden">
            <div className="absolute top-2 left-2 font-osd text-neon-magenta text-glow-magenta text-base">PAID PROGRAMMING</div>
            <div className="absolute top-2 right-2 font-osd text-destructive text-base flicker">★ AS SEEN ON CH·87 ★</div>

            <div className="font-display text-3xl sm:text-5xl text-neon-green text-glow-green flicker mt-6">{ad.product}</div>
            <div className="font-osd text-2xl sm:text-3xl text-neon-magenta text-glow-magenta mt-4 px-4">"{ad.tagline}"</div>
            <div className="flex flex-wrap justify-center gap-6 mt-6 font-osd text-2xl">
              {ad.price && <div className="text-neon-blue text-glow-blue">ONLY {ad.price}</div>}
              {ad.hotline && <div className="text-neon-magenta text-glow-magenta">CALL {ad.hotline}</div>}
            </div>

            <div className="flex justify-center gap-1 mt-6">
              {ads.map((_, i) => (
                <button
                  key={i} onClick={() => setIdx(i)}
                  aria-label={`Show commercial ${i + 1}`}
                  className={`w-3 h-3 ${i === idx ? "bg-neon-magenta box-glow-magenta" : "bg-muted"}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
