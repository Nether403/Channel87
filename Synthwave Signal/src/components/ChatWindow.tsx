import { useCallback, useEffect, useRef, useState } from "react";
import { Header } from "./Header";
import { InputBar } from "./InputBar";
import { MessageBubble, type ChatMessage } from "./MessageBubble";
import { SignalIndicator } from "./SignalIndicator";
import { CassetteToggle } from "./CassetteToggle";
import { useModemAudio } from "../hooks/useModemAudio";
import { corruptDelta, maybeSignalLoss, rollProfile } from "../lib/degrade";
import { pickStation, type Station } from "../lib/stations";

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `[1987.${pad(d.getMonth() + 1)}.${pad(d.getDate())} // ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}]`;
}

function transmissionId(): string {
  const hex = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, "0");
  return `#${hex}-1987`;
}

const GREETING: ChatMessage = {
  id: "greet",
  role: "assistant",
  content:
    "Signal locked. This is SYNTHWAVE-7, broadcasting from a frequency your maps don't chart. Speak, operator — the tape is rolling and the modem is warm.",
  transmissionId: "#0001-1987",
  timestamp: "[1987.03.14 // 23:41:07]",
  source: "live",
  stationId: "PIRATE.7",
};

async function streamChat(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  station: Station,
  onDelta: (delta: string) => void,
) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, station }),
  });
  if (!res.ok || !res.body) throw new Error(`stream failed: ${res.status}`);

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const parts = buf.split("\n\n");
    buf = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const json = JSON.parse(data) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
      } catch {
        // skip malformed keep-alive chunks
      }
    }
  }
}

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [thinking, setThinking] = useState(false);
  const [sendTick, setSendTick] = useState(0);
  const [flash, setFlash] = useState(0);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  const { blip, ensure, getAnalyser } = useModemAudio();

  const onSend = useCallback(
    async (text: string) => {
      // Kick off audio context (user gesture) and wire analyser once
      ensure();
      if (!analyser) {
        const a = getAnalyser();
        if (a) setAnalyser(a);
      }

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        transmissionId: transmissionId(),
        timestamp: nowStamp(),
      };
      const prevStationId = [...messages]
        .reverse()
        .find((m) => m.role === "assistant" && m.stationId)?.stationId;
      const station = pickStation(prevStationId);

      const assistantId = crypto.randomUUID();
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        transmissionId: transmissionId(),
        timestamp: nowStamp(),
        source: "live",
        streaming: true,
        stationId: station.id,
      };

      setMessages((m) => [...m, userMsg, assistantMsg]);
      setThinking(true);
      setSendTick((t) => t + 1);
      setFlash((f) => f + 1);
      window.dispatchEvent(new CustomEvent("sw-pulse", { detail: { kind: "send", strength: 1 } }));


      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const profile = rollProfile();
      const degraded = profile.charRate > 0 || profile.breakRate > 0;

      try {
        let firstDelta = true;
        await streamChat(history, station, (delta) => {
          const corrupted = corruptDelta(delta, profile);
          const injection = maybeSignalLoss(profile);
          const finalDelta = injection ? corrupted + injection : corrupted;
          if (firstDelta) {
            firstDelta = false;
            window.dispatchEvent(
              new CustomEvent("sw-pulse", { detail: { kind: "typing", strength: 0.85 } }),
            );
          }
          // Blip per character for audio-reactive particles
          for (const ch of finalDelta) blip(ch);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content + finalDelta }
                : m,
            ),
          );
        });

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  streaming: false,
                  source: degraded ? "error" : m.source,
                }
              : m,
          ),
        );
      } catch (err) {
        console.error(err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    m.content ||
                    "SIGNAL LOST. The transmitter cut out mid-broadcast. Rewind the tape and try me again.",
                  source: "error",
                  streaming: false,
                }
              : m,
          ),
        );
      } finally {
        setThinking(false);
      }
    },
    [messages, blip, ensure, getAnalyser, analyser],
  );

  useEffect(() => {
    const el = feedRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking]);

  return (
    <div className="sw-crt sw-flicker mx-auto w-full max-w-4xl">
      <div className="sw-crt-inner">
        <Header sendTick={sendTick} analyser={analyser} />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#05000d] px-5 py-2">
          <div
            className="sw-neon-cyan text-[10px] tracking-[0.35em]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            ▷ CH.07 // LATE-NIGHT UPLINK
          </div>
          <div className="flex items-center gap-3">
            <CassetteToggle />
            <SignalIndicator thinking={thinking} />
          </div>
        </div>

        <div
          ref={feedRef}
          className="sw-scroll relative max-h-[54vh] min-h-[380px] space-y-4 overflow-y-auto px-5 py-5"
        >
          {messages.map((m) => (
            <MessageBubble key={m.id} msg={m} />
          ))}
          {thinking && messages[messages.length - 1]?.content === "" ? (
            <div
              className="sw-neon-magenta text-xs tracking-[0.25em]"
              style={{
                fontFamily: "var(--font-display)",
                animation: "sw-blink 1s steps(1) infinite",
              }}
            >
              ◈ DECRYPTING SIGNAL...
            </div>
          ) : null}
        </div>

        <InputBar onSend={onSend} disabled={thinking} />
      </div>

      {flash > 0 ? <div key={flash} className="sw-flash" aria-hidden /> : null}
    </div>
  );
}
