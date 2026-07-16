import { useEffect, useRef, useState } from "react";
import { TAROT_CARDS_FIXTURE } from "@/lib/offlineFixtures";
import { streamOracle } from "@/lib/oracleChat";

type Card = {
  id: string;
  name: string;
  arcana: string;
  upright_meaning: string;
  reversed_meaning: string;
};

const POSITIONS = ["PAST", "PRESENT", "FUTURE"];

export const TarotSection = () => {
  // The deck is curated content — it ships in the bundle, no DB round-trip.
  const cards: Card[] = TAROT_CARDS_FIXTURE;
  const [drawn, setDrawn] = useState<Card[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([false, false, false]);
  const [loading, setLoading] = useState(false);
  // Streamed AI interpretation of the current spread. Empty until a draw
  // completes; falls back to the cards' own static meanings if the signal
  // can't be reached (handled inside streamOracle / the Edge Function).
  const [reading, setReading] = useState("");
  const [interpreting, setInterpreting] = useState(false);
  const readAbort = useRef<AbortController | null>(null);

  // Stream the Oracle's interpretation of a freshly drawn spread. Kicks off once
  // the last card has flipped so the reading reads as a live transmission over
  // the reveal. Degrades in-character (streamOracle / the Edge Function handle a
  // missing backend), and on hard failure we fall back to the cards' own static
  // meanings so the section is never left blank.
  const interpret = (spread: Card[]) => {
    readAbort.current?.abort();
    const ac = new AbortController();
    readAbort.current = ac;
    setReading("");
    setInterpreting(true);
    streamOracle(
      {
        mode: "tarot",
        cards: spread.map((c, i) => ({ position: POSITIONS[i], name: c.name })),
      },
      (delta) => {
        if (ac.signal.aborted) return;
        setReading((r) => r + delta);
      },
      { signal: ac.signal },
    )
      .catch(() => {
        if (ac.signal.aborted) return;
        // Weave the static meanings into one line so the panel still speaks.
        setReading(
          spread
            .map((c, i) => `${POSITIONS[i]} — ${c.name}: ${c.upright_meaning}`)
            .join("  "),
        );
      })
      .finally(() => {
        if (!ac.signal.aborted) setInterpreting(false);
      });
  };

  const draw = () => {
    if (cards.length < 3) return;
    setLoading(true);
    const shuffled = [...cards].sort(() => Math.random() - 0.5).slice(0, 3);
    setDrawn(shuffled);
    setRevealed([false, false, false]);
    setReading("");
    shuffled.forEach((_, i) => {
      setTimeout(() => setRevealed((r) => r.map((v, j) => (j === i ? true : v))), 600 + i * 700);
    });
    // Begin the reading just after the third card flips (600 + 2*700 = 2000ms).
    setTimeout(() => interpret(shuffled), 2100);
    // Re-enable the button once the cards are down; the reading streams after.
    setTimeout(() => setLoading(false), 200);
  };

  // Abort any in-flight reading if the section unmounts.
  useEffect(() => () => readAbort.current?.abort(), []);

  return (
    <section id="tarot" className="py-16 px-4 border-t border-neon-magenta/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="font-osd text-neon-green text-glow-green text-2xl">▌ SEGMENT 02</div>
          <h2 className="font-display text-3xl sm:text-5xl text-chroma mt-2">LATE NIGHT TAROT</h2>
          <p className="font-mono text-muted-foreground mt-3 max-w-xl mx-auto">
            Draw three cards from the static. Past, Present, Future — as the signal sees it.
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <button
            onClick={draw}
            disabled={loading || cards.length < 3}
            className="font-osd text-2xl px-8 py-2 border-2 border-neon-magenta text-neon-magenta text-glow-magenta box-glow-magenta hover-chroma disabled:opacity-50"
          >
            {loading ? "◌ DEALING…" : "◆ DRAW SPREAD"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {POSITIONS.map((pos, i) => {
            const card = drawn[i];
            const isRev = revealed[i];
            return (
              <div key={pos} className="text-center">
                <div className="font-osd text-neon-blue text-glow-blue text-xl mb-2">{pos}</div>
                <div className="flip-card aspect-[2/3] max-w-[260px] mx-auto" data-cursor="target">
                  <div className={`flip-inner ${isRev ? "revealed" : ""}`}>
                    {/* back */}
                    <div className="flip-face bg-void border-2 border-neon-blue/60 box-glow-blue flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-2/3 opacity-80" fill="none" stroke="hsl(var(--neon-blue))" strokeWidth="1">
                        <circle cx="50" cy="50" r="42" />
                        <polygon points="50,12 62,82 12,38 88,38 38,82" />
                        <circle cx="50" cy="50" r="20" />
                      </svg>
                    </div>
                    {/* front */}
                    <div className="flip-face flip-back bg-void border-2 border-neon-magenta/70 box-glow-magenta p-4 flex flex-col">
                      {card ? (
                        <>
                          <div className="font-display text-neon-magenta text-glow-magenta text-lg leading-tight">{card.name}</div>
                          <div className="font-osd text-neon-green text-sm mt-1">{card.arcana} ARCANA</div>
                          <div className="flex-1 flex items-center my-2">
                            <svg viewBox="0 0 100 100" className="w-20 mx-auto opacity-90" fill="none" stroke="hsl(var(--neon-green))" strokeWidth="1.2">
                              <polygon points="50,15 60,80 15,40 85,40 40,80" />
                              <circle cx="50" cy="50" r="36" />
                            </svg>
                          </div>
                          <div className="font-mono text-xs text-foreground/90 leading-relaxed">
                            {card.upright_meaning}
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {(interpreting || reading) && (
          <div className="mt-10 max-w-3xl mx-auto">
            <div className="font-osd text-neon-blue text-glow-blue text-xl mb-2 text-center">
              ▌ THE ORACLE READS THE SIGNAL
            </div>
            <div
              className="border-2 border-neon-blue/50 box-glow-blue bg-void/70 p-5 font-mono text-sm text-foreground/90 leading-relaxed min-h-[6rem]"
              aria-live="polite"
            >
              {reading}
              {interpreting && (
                <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-neon-green animate-pulse" />
              )}
              {interpreting && !reading && (
                <span className="text-neon-green text-glow-green">◌ TUNING THE READING…</span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
