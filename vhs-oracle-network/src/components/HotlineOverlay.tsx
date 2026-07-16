import { useEffect, useRef, useState } from "react";
import { Phone, X } from "lucide-react";
import { fetchCallers, submitCaller, type Caller } from "@/lib/callers";
import { ArchiveBadge } from "@/components/ArchiveBadge";

// How often the open overlay re-polls for new call-ins. Neon has no realtime,
// so we poll — at portfolio traffic this is indistinguishable from live.
const POLL_MS = 6000;

export const HotlineOverlay = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [callers, setCallers] = useState<Caller[]>([]);
  // "archive" means the live feed is unreachable and we're showing bundled
  // fixtures. The form locks only when a fetch/submit tells us the API is down.
  const [isArchiveState, setIsArchiveState] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Poll the feed while the overlay is open. Stops when closed/unmounted.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const load = () =>
      fetchCallers(20).then((res) => {
        if (cancelled) return;
        setCallers(res.callers);
        // Sticky archive: once we know the API is unreachable, don't silently
        // flip back to "live" without a successful live refetch.
        setIsArchiveState((prev) =>
          res.source === "live" ? false : prev || res.source === "archive",
        );
      });

    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !msg.trim()) return;
    setBusy(true);
    setSubmitError(null);
    const result = await submitCaller({
      display_name: name.slice(0, 60),
      city: city.slice(0, 60) || null,
      message: msg.slice(0, 280),
    });
    if (result.caller) {
      // Optimistically show the new call-in at the top of the feed immediately.
      setCallers((prev) => [result.caller as Caller, ...prev].slice(0, 20));
      setName(""); setCity(""); setMsg("");
    } else {
      // Submit failed — the live line is down; lock the form for this session.
      setIsArchiveState(true);
      setSubmitError("LINE DROPPED — TRY AGAIN WHEN THE SIGNAL RETURNS");
    }
    setBusy(false);
  };

  if (!open) return null;

  const isArchive = isArchiveState;

  return (
    <div
      className="fixed inset-0 z-[80] bg-void/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog" aria-modal="true" aria-label="Hotline call-in"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl border-2 border-neon-magenta box-glow-magenta bg-void/95 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-4 py-2 border-b-2 border-neon-magenta/60 bg-void">
          <div className="flex items-center gap-3 font-osd text-2xl text-neon-magenta text-glow-magenta">
            <span className="relative inline-flex">
              <Phone className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-destructive live-dot" />
            </span>
            HOTLINE 1-900-CH-87 — LIVE CALL-IN
          </div>
          <button onClick={onClose} aria-label="Close hotline" className="text-neon-blue text-glow-blue">
            <X className="w-6 h-6" />
          </button>
        </div>

        {isArchive && (
          <div className="px-4 pt-3">
            <ArchiveBadge className="w-full justify-center" />
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 p-4 sm:p-6">
          <form onSubmit={submit} className="space-y-3">
            <div className="font-osd text-neon-blue text-glow-blue text-xl">▌ PLACE YOUR CALL</div>
            <input
              value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required
              placeholder="CALLER NAME"
              disabled={isArchive}
              className="w-full bg-void border-2 border-neon-blue/60 px-3 py-2 font-osd text-xl text-neon-blue text-glow-blue focus:outline-none focus:border-neon-magenta disabled:opacity-50"
              aria-label="Caller name"
            />
            <input
              value={city} onChange={(e) => setCity(e.target.value)} maxLength={60}
              placeholder="CITY (OPTIONAL)"
              disabled={isArchive}
              className="w-full bg-void border-2 border-neon-blue/60 px-3 py-2 font-osd text-xl text-neon-blue text-glow-blue focus:outline-none focus:border-neon-magenta disabled:opacity-50"
              aria-label="City"
            />
            <textarea
              value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={280} required rows={4}
              placeholder={isArchive ? "LINES ARE DOWN — REPLAYING ARCHIVE TAPE" : "WHAT DID THE STATIC TELL YOU?"}
              disabled={isArchive}
              className="w-full bg-void border-2 border-neon-blue/60 px-3 py-2 font-osd text-xl text-neon-blue text-glow-blue focus:outline-none focus:border-neon-magenta resize-none disabled:opacity-50"
              aria-label="Message"
            />
            <button
              type="submit" disabled={busy || isArchive}
              className="w-full font-osd text-2xl py-2 border-2 border-neon-magenta text-neon-magenta text-glow-magenta box-glow-magenta hover-chroma disabled:opacity-50"
            >
              {isArchive ? "▌ LINES ARE DOWN" : "▶ TRANSMIT"}
            </button>
            {submitError && (
              <div className="font-osd text-destructive text-base flicker">{submitError}</div>
            )}
          </form>

          <div>
            <div className="font-osd text-neon-magenta text-glow-magenta text-xl mb-2">▌ ON THE LINE NOW</div>
            <div className="border border-neon-green/40 bg-void/70 p-3 max-h-[360px] overflow-y-auto space-y-3">
              {callers.length === 0 && (
                <div className="font-osd text-muted-foreground text-lg">— DEAD AIR —</div>
              )}
              {callers.map((c) => (
                <div key={c.id} className="border-l-2 border-neon-green pl-2">
                  <div className="font-osd text-neon-green text-glow-green text-lg">
                    ▶ {c.display_name}{c.city ? ` · ${c.city}` : ""}
                  </div>
                  <div className="font-mono text-sm text-foreground/90">"{c.message}"</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
