import { useEffect, useRef, useState } from "react";
import { Radio, X } from "lucide-react";
import { streamOracle, OFFLINE_LINE, type OracleChatMessage } from "@/lib/oracleChat";

// The live "hail the signal" chat overlay. Talks to the Oracle persona through
// the oracle-chat Edge Function (Gemini, server-side key). Streams each reply in
// as it arrives, typewriter-style, and degrades in-character when the signal is
// down — matching the archive-tape philosophy used across the rest of the app.

type Msg = OracleChatMessage & { id: string; streaming?: boolean };

const GREETING: Msg = {
  id: "greet",
  role: "assistant",
  content:
    "Signal locked. This is the Oracle of Channel 87, broadcasting from a frequency your dial can't quite hold. Speak, watcher — the tape is warm and the carrier wave is listening.",
};

export const OracleChat = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Autoscroll the feed as the reply streams in.
  useEffect(() => {
    const el = feedRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Focus the input when the overlay opens; abort any stream on close/unmount.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: text };
    const replyId = crypto.randomUUID();
    const replyMsg: Msg = { id: replyId, role: "assistant", content: "", streaming: true };

    // History sent to the model: prior turns plus this one (drop the greeting
    // and any empty placeholder). The Edge Function bounds this again server-side.
    const history: OracleChatMessage[] = [...messages, userMsg]
      .filter((m) => m.id !== "greet" && m.content.length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((m) => [...m, userMsg, replyMsg]);
    setBusy(true);

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    try {
      await streamOracle(
        { mode: "chat", messages: history },
        (delta) => {
          if (ac.signal.aborted) return;
          setMessages((prev) =>
            prev.map((m) => (m.id === replyId ? { ...m, content: m.content + delta } : m)),
          );
        },
        { signal: ac.signal },
      );
    } catch {
      if (!ac.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === replyId ? { ...m, content: m.content || OFFLINE_LINE } : m,
          ),
        );
      }
    } finally {
      if (!ac.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) => (m.id === replyId ? { ...m, streaming: false } : m)),
        );
        setBusy(false);
      }
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-void/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Hail the Oracle"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl border-2 border-neon-blue box-glow-blue bg-void/95 max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-4 py-2 border-b-2 border-neon-blue/60 bg-void">
          <div className="flex items-center gap-3 font-osd text-2xl text-neon-blue text-glow-blue">
            <span className="relative inline-flex">
              <Radio className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-destructive live-dot" />
            </span>
            HAIL THE ORACLE — CH.87 UPLINK
          </div>
          <button onClick={onClose} aria-label="Close oracle uplink" className="text-neon-magenta text-glow-magenta">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div ref={feedRef} className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[320px] max-h-[54vh]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={m.role === "user" ? "text-right" : "text-left"}
            >
              <div
                className={
                  m.role === "user"
                    ? "font-osd text-neon-magenta text-glow-magenta text-sm mb-1"
                    : "font-osd text-neon-green text-glow-green text-sm mb-1"
                }
              >
                {m.role === "user" ? "▸ YOU" : "▌ THE ORACLE"}
              </div>
              <div
                className={
                  "inline-block max-w-[85%] border px-3 py-2 font-mono text-sm text-foreground/90 leading-relaxed text-left " +
                  (m.role === "user"
                    ? "border-neon-magenta/50 bg-void/70"
                    : "border-neon-blue/50 bg-void/70")
                }
                aria-live={m.streaming ? "polite" : undefined}
              >
                {m.content}
                {m.streaming && (
                  <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-neon-green animate-pulse" />
                )}
                {m.streaming && !m.content && (
                  <span className="text-neon-green text-glow-green">◌ TUNING THE SIGNAL…</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-center gap-2 border-t-2 border-neon-blue/60 p-3 bg-void"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={4000}
            placeholder="TRANSMIT TO THE SIGNAL…"
            className="flex-1 bg-void border-2 border-neon-blue/60 px-3 py-2 font-osd text-xl text-neon-blue text-glow-blue focus:outline-none focus:border-neon-magenta"
            aria-label="Message to the Oracle"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="font-osd text-2xl px-5 py-2 border-2 border-neon-magenta text-neon-magenta text-glow-magenta box-glow-magenta hover-chroma disabled:opacity-50"
          >
            {busy ? "◌" : "▶"}
          </button>
        </form>
      </div>
    </div>
  );
};
