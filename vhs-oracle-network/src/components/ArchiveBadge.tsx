// Tiny visual indicator shown when the hotline has fallen back to its bundled
// fixture data because the live caller feed (Neon via /api/callers) is
// unreachable. Kept intentionally small and on-brand — does not steal focus.
const ARCHIVE_BADGE_LABEL = "▶ ARCHIVE TAPE · LIVE SIGNAL UNAVAILABLE";
export const ArchiveBadge = ({ className = "" }: { className?: string }) => (
  <div
    role="status"
    aria-label="Archive tape — live signal unavailable"
    className={`inline-flex items-center gap-2 font-osd text-base text-neon-magenta text-glow-magenta border border-neon-magenta/50 bg-void/60 px-2 py-0.5 ${className}`}
  >
    <span aria-hidden className="w-2 h-2 rounded-full bg-neon-magenta live-dot" />
    {ARCHIVE_BADGE_LABEL}
  </div>
);
