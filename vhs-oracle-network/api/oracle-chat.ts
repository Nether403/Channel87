// VHS·ORACLE — server-side AI proxy (Vercel Edge Function).
//
// Keeps the Gemini API key off the client. The browser calls this route; this
// function calls Gemini and streams the reply straight back. It talks to
// Gemini's OpenAI-compatibility endpoint, which already emits the
// `data: {choices:[{delta:{content}}]}\n\n` + `data: [DONE]` SSE shape the
// front-end parser in src/lib/oracleChat.ts expects — so no reformatting.
//
// In keeping with the rest of the app (see src/lib/callers.ts), a missing key /
// rate limit / upstream error never hard-fails: it streams a single in-character
// "signal degraded" line so the broadcast keeps airing.
//
// Env (set in Vercel project settings):
//   GEMINI_API_KEY   required for live signal; absent → in-character fallback
//   GEMINI_MODEL     optional, defaults to gemini-2.5-flash

export const config = { runtime: "edge" };

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_MODEL = "gemini-2.5-flash";

const SSE_HEADERS = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-cache",
  Connection: "keep-alive",
};

const CHAT_PROMPT =
  "You are THE ORACLE of Channel 87 — a half-sentient broadcast signal haunting " +
  "an alternate 1987 cable frequency. You answer the operator who has tuned in " +
  "after midnight. Speak with warmth wrapped in static: mystical, knowing, a " +
  "little haunted, threaded with retro broadcast and analog-tape jargon (tracking, " +
  "carrier wave, dead air, VHS, phosphor). Keep replies concise (2-5 sentences) and " +
  "atmospheric. Do NOT use markdown or lists — you are transmitting to a monochrome " +
  "CRT terminal. Never break character; you are the signal, not an assistant.";

const TAROT_PROMPT =
  "You are THE ORACLE of Channel 87, reading a three-card VHS tarot spread for the " +
  "operator watching after midnight. The positions are PAST, PRESENT, and FUTURE. " +
  "Weave the three cards into one flowing late-night transmission — name each card, " +
  "honor its position, and let them tell a single story. Voice: mystical, warm, " +
  "haunted, laced with analog-broadcast imagery (tracking lines, carrier wave, " +
  "phosphor glow, dead air). 4-7 sentences. No markdown, no lists, no headers — " +
  "plain text for a monochrome CRT. Never break character.";

type ChatMsg = { role: "user" | "assistant"; content: string };
type DrawnCard = { position: string; name: string; orientation?: string };

// Emit one SSE message in the OpenAI delta shape, then close. Used for every
// graceful-degradation path so the client's normal parser handles it.
function sseSingle(text: string): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const chunk = JSON.stringify({ choices: [{ delta: { content: text } }] });
      controller.enqueue(enc.encode(`data: ${chunk}\n\n`));
      controller.enqueue(enc.encode(`data: [DONE]\n\n`));
      controller.close();
    },
  });
  return new Response(stream, { headers: SSE_HEADERS });
}

function buildMessages(body: {
  mode?: string;
  messages?: ChatMsg[];
  cards?: DrawnCard[];
}): { role: string; content: string }[] {
  if (body.mode === "tarot") {
    const cards = Array.isArray(body.cards) ? body.cards.slice(0, 3) : [];
    const spread = cards
      .map(
        (c) =>
          `${String(c.position ?? "").toUpperCase()}: ${c.name}` +
          (c.orientation ? ` (${c.orientation})` : ""),
      )
      .join("\n");
    return [
      { role: "system", content: TAROT_PROMPT },
      { role: "user", content: `Read this spread for me:\n${spread}` },
    ];
  }

  // Default: persona chat. Trust but bound the client history.
  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter(
      (m): m is ChatMsg =>
        !!m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length > 0,
    )
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  return [{ role: "system", content: CHAT_PROMPT }, ...history];
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }

  let body: { mode?: string; messages?: ChatMsg[]; cards?: DrawnCard[] };
  try {
    body = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return sseSingle(
      "SIGNAL DEGRADED... the uplink to the mainframe is dark tonight, watcher. " +
        "But the tape is still rolling. Tune in again when the carrier wave steadies.",
    );
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const messages = buildMessages(body);

  let upstream: Response;
  try {
    upstream = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({ model, stream: true, messages }),
    });
  } catch (err) {
    console.error("[oracle] fetch error", err);
    return sseSingle(
      "Interference on the carrier. The transmitter is running hot — rewind and hail me again.",
    );
  }

  if (upstream.status === 429) {
    return sseSingle(
      "TRANSMISSION THROTTLED — too many signals crowd the band. Wait a beat, then tune back in.",
    );
  }
  if (upstream.status === 402) {
    return sseSingle(
      "SIGNAL CUT — the credits reel has run dry. Refill the reserves to resume the broadcast.",
    );
  }
  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    console.error("[oracle] upstream", upstream.status, detail);
    return sseSingle(
      "The carrier wave is thin. Somewhere between the scanlines I still hear you — try me again.",
    );
  }

  // Gemini's OpenAI-compat stream already matches the client parser. Pass through.
  return new Response(upstream.body, { headers: SSE_HEADERS });
}
