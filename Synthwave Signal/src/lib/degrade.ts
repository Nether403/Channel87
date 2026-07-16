// Signal degradation utilities — corrupts streamed characters and
// occasionally injects a "signal loss / retransmitting" break.

const GLYPHS = ["▓", "█", "▒", "░", "▚", "▞", "╳", "⌇", "¤", "◊"];

function glyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export type DegradeProfile = {
  // per-character corruption probability
  charRate: number;
  // per-delta probability of a signal-loss injection
  breakRate: number;
};

// ~1 in 5 messages become degraded; ~1 in 25 become heavily degraded.
export function rollProfile(): DegradeProfile {
  const r = Math.random();
  if (r < 0.04) return { charRate: 0.08, breakRate: 0.06 };
  if (r < 0.2) return { charRate: 0.025, breakRate: 0.02 };
  return { charRate: 0, breakRate: 0 };
}

// Skip whitespace/punctuation so words stay recognizable.
function corruptible(ch: string): boolean {
  return /[A-Za-z0-9]/.test(ch);
}

export function corruptDelta(delta: string, p: DegradeProfile): string {
  if (p.charRate <= 0) return delta;
  let out = "";
  for (const ch of delta) {
    if (corruptible(ch) && Math.random() < p.charRate) {
      out += glyph();
    } else {
      out += ch;
    }
  }
  return out;
}

export function maybeSignalLoss(p: DegradeProfile): string | null {
  if (p.breakRate <= 0) return null;
  if (Math.random() >= p.breakRate) return null;
  const variants = [
    "\n[SIGNAL LOSS — RETRANSMITTING]\n",
    "\n[▓▓▓ CARRIER DROPPED — RESYNC ▓▓▓]\n",
    "\n[TAPE SKIP // BAND 7 REALIGN]\n",
  ];
  return variants[Math.floor(Math.random() * variants.length)];
}
