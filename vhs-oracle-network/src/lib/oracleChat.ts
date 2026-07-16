// Client-side reader for the AI broadcast signal. Talks to the `/api/oracle-chat`
// Vercel Edge Function (see api/oracle-chat.ts), which proxies Gemini and keeps
// the API key server-side.
//
// The function streams Server-Sent Events in the OpenAI delta shape
// (`data: {choices:[{delta:{content}}]}` … `data: [DONE]`). This reader parses
// that stream and hands each text delta to `onDelta` as it arrives, so the UI
// can type it out live.
//
// In keeping with the rest of the app (see src/lib/callers.ts), this never
// throws for the caller to crash on: if the signal can't be reached at all it
// surfaces a single in-character line via `onDelta` and resolves cleanly. The
// Edge Function itself also degrades in-character, so most failure modes arrive
// as a normal (if ominous) streamed reply.

const ENDPOINT = "/api/oracle-chat";

export type OracleChatMessage = { role: "user" | "assistant"; content: string };

export type DrawnTarotCard = {
  position: string;
  name: string;
  orientation?: string;
};

type OraclePayload =
  | { mode: "chat"; messages: OracleChatMessage[] }
  | { mode: "tarot"; cards: DrawnTarotCard[] };

const OFFLINE_LINE =
  "SIGNAL DEGRADED... no carrier tonight, watcher. The archive tape still turns, " +
  "but the live oracle sleeps. Tune in again when the signal steadies.";

/**
 * Stream a reply from the Oracle. Calls `onDelta` with each text chunk as it
 * arrives. Resolves when the transmission ends. Rejects only on an unexpected
 * mid-stream error (the caller should still catch, but graceful degradation is
 * handled here and in the Edge Function).
 *
 * The endpoint is the same-origin `/api/oracle-chat` route. In production
 * (Vercel) that function always answers — and degrades in-character itself when
 * the Gemini key is missing. During a static-only preview with no `/api` (e.g.
 * `vite preview` without `vercel dev`), the fetch fails and we stream a single
 * in-character offline line instead of throwing.
 */
export async function streamOracle(
  payload: OraclePayload,
  onDelta: (delta: string) => void,
  opts: { signal?: AbortSignal } = {},
): Promise<void> {
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: opts.signal,
    });
  } catch {
    // No server reachable (static preview / offline) — degrade in-character.
    onDelta(OFFLINE_LINE);
    return;
  }

  if (!res.ok || !res.body) {
    throw new Error(`oracle stream failed: ${res.status}`);
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    // SSE frames are separated by a blank line; keep the trailing partial.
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
        // Skip malformed keep-alive chunks.
      }
    }
  }
}

// Re-export the touchstone silence-line so callers (e.g. the chat greeting or
// an error bubble) can stay consistent with the offline voice.
export { OFFLINE_LINE };
