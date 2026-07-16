import { useEffect, useState } from "react";
import { fetchCallers, type Caller } from "@/lib/callers";

export const HotlineTicker = ({ onOpen }: { onOpen: () => void }) => {
  const [callers, setCallers] = useState<Caller[]>([]);

  useEffect(() => {
    let cancelled = false;
    // One fetch is enough for the marquee — it refreshes on the next page load.
    // The overlay does the live polling once opened.
    fetchCallers(15).then((res) => {
      if (cancelled) return;
      setCallers(res.callers);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <button
      onClick={onOpen}
      className="w-full overflow-hidden bg-void/90 border-y-2 border-neon-magenta/60 py-2 text-left flex items-center cursor-sigil hover:bg-neon-magenta/5"
      aria-label="Open hotline"
    >
      <span className="shrink-0 px-3 font-osd text-destructive flex items-center gap-2 text-xl">
        <span className="w-3 h-3 rounded-full bg-destructive live-dot" />
        HOTLINE
      </span>
      <span className="overflow-hidden whitespace-nowrap">
        <span className="marquee-track font-osd text-neon-green text-glow-green text-xl">
          {callers.length === 0
            ? "— LINES OPEN — DIAL 1-900-CH-87 — TRANSMIT YOUR MESSAGE — "
            : callers.map((c) => `▶ ${c.display_name}${c.city ? ` (${c.city})` : ""}: "${c.message}"  ◇  `).join("")}
        </span>
      </span>
    </button>
  );
};
