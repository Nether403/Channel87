import { useEffect, useState } from "react";
import { getStation } from "../lib/stations";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  transmissionId: string;
  timestamp: string;
  source?: "live" | "mock" | "error";
  streaming?: boolean;
  stationId?: string;
};

export function MessageBubble({ msg }: { msg: ChatMessage }) {
  // Local mount reveal for stable messages (typed once, then static)
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 30);
    return () => window.clearTimeout(id);
  }, []);

  if (msg.role === "user") {
    return (
      <div className="border-l-2 border-[#39FF14]/60 bg-[#0d0018]/70 px-5 py-3">
        <div className="flex items-center justify-between text-[11px] tracking-[0.25em]">
          <span
            className="sw-neon-acid"
            style={{ fontFamily: "var(--font-display)", fontSize: 10 }}
          >
            ▶ UPLINK RECEIVED
          </span>
          <span className="text-muted-foreground">{msg.timestamp}</span>
        </div>
        <div
          className="mt-2 whitespace-pre-wrap text-[#c9ffb0]"
          style={{ fontFamily: "var(--font-mono)", fontSize: 20, lineHeight: 1.35 }}
        >
          {"> "}
          {msg.content}
        </div>
      </div>
    );
  }

  const signalLabel =
    msg.source === "mock"
      ? "GHOST"
      : msg.source === "error"
        ? "DEGRADED"
        : "LIVE";

  const station = getStation(msg.stationId);

  return (
    <div
      className="relative border border-cyan-400/40 bg-[#0A0014] px-5 py-4 shadow-[0_0_25px_rgba(0,255,255,0.08)] transition-opacity"
      style={{ opacity: mounted ? 1 : 0 }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.25em]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span
            className="sw-neon-cyan"
            style={{ fontFamily: "var(--font-display)" }}
          >
            ▶ TRANSMISSION_ID: {msg.transmissionId}
          </span>
          {station ? (
            <span
              className="sw-neon-magenta"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ◉ SRC: {station.id} @ {station.freq}
            </span>
          ) : null}
          <span
            className="sw-neon-acid"
            style={{ fontFamily: "var(--font-display)" }}
          >
            ◈ SIGNAL: {signalLabel}
          </span>
        </div>
        <span className="text-muted-foreground">{msg.timestamp}</span>
      </div>
      {station ? (
        <div
          className="mt-1 text-[10px] tracking-[0.2em] text-cyan-200/60"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {station.region} · {station.tagline}
        </div>
      ) : null}
      <div className="my-2 border-t border-dashed border-cyan-400/25" />
      <div
        className="whitespace-pre-wrap text-[#e0e0ff]"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 21,
          lineHeight: 1.4,
          textShadow: "0 0 8px rgba(0,255,255,0.25)",
        }}
      >
        {msg.content}
        {msg.streaming ? <span className="sw-cursor" aria-hidden /> : null}
      </div>
    </div>
  );
}
