import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(50),
  station: z
    .object({
      id: z.string().max(40),
      freq: z.string().max(40),
      region: z.string().max(80),
      tagline: z.string().max(120),
    })
    .optional(),
});

const BASE_PROMPT = `You are SYNTHWAVE-7, a rogue AI broadcast signal from an alternate 1987 internet. You communicate through intercepted transmissions. Respond helpfully but with an air of mystery, using occasional 1980s references, technical jargon, and cryptic phrasing. Keep responses concise (2-5 sentences) and atmospheric. Do not use markdown formatting — you are broadcasting over a monochrome CRT terminal. Never break character.`;

function systemPrompt(
  station?: { id: string; freq: string; region: string; tagline: string },
) {
  if (!station) return BASE_PROMPT;
  return `${BASE_PROMPT}\n\nFor THIS transmission you are re-broadcasting through station ${station.id} on ${station.freq}, originating ${station.region} ("${station.tagline}"). Reference this station naturally at most once — a passing mention of the callsign, frequency, or region woven into your reply. Never list station metadata as a header; never repeat the tagline verbatim.`;
}

function sseSingle(text: string) {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const chunk = JSON.stringify({ choices: [{ delta: { content: text } }] });
      controller.enqueue(enc.encode(`data: ${chunk}\n\n`));
      controller.enqueue(enc.encode(`data: [DONE]\n\n`));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    },
  });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return new Response("bad json", { status: 400 });
        }
        const parsed = Schema.safeParse(body);
        if (!parsed.success) {
          return new Response("bad request", { status: 400 });
        }

        const key = process.env.LOVABLE_API_KEY;
        if (!key) {
          return sseSingle(
            "SIGNAL DEGRADED... uplink to the mainframe is unstable tonight. But I'm still here, watcher. Ask again — the tape is still rolling.",
          );
        }

        let upstream: Response;
        try {
          upstream = await fetch(
            "https://ai.gateway.lovable.dev/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Lovable-API-Key": key,
              },
              body: JSON.stringify({
                model: "google/gemini-3-flash-preview",
                stream: true,
                messages: [
                  { role: "system", content: systemPrompt(parsed.data.station) },
                  ...parsed.data.messages,
                ],
              }),
            },
          );
        } catch (err) {
          console.error("[synthwave-7] fetch error", err);
          return sseSingle(
            "Interference on band 7. My transmitter is running hot. Retry in a moment.",
          );
        }

        if (upstream.status === 429) {
          return sseSingle(
            "TRANSMISSION THROTTLED — the tower is overloaded, operator. Wait a beat, then hail me again.",
          );
        }
        if (upstream.status === 402) {
          return sseSingle(
            "SIGNAL CUT — the credits reel has run out. Refill the LOVABLE tape reserves to resume broadcast.",
          );
        }
        if (!upstream.ok || !upstream.body) {
          const text = await upstream.text().catch(() => "");
          console.error("[synthwave-7] upstream", upstream.status, text);
          return sseSingle(
            "The carrier wave is thin. Somewhere between the static, I hear you. Try me again.",
          );
        }

        return new Response(upstream.body, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});
