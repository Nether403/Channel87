# VHS·ORACLE — Channel 87

![VHS·ORACLE Channel 87 hero](docs/hero.jpg)

> Late-night occult television from an alternate 1987.
> A portfolio piece by [@nether03](https://101dev.xyz).

A single-page broadcast pretending to be a forgotten cable channel: WebGL hero,
a tarot spread, five fictional psychic hosts, a paid-programming carousel, a
live phone hotline, a live AI Oracle you can hail, and a CRT chassis with
scanlines, chroma fringe, and tape jitter.

Designed as a controlled demo of frontend craft — shaders, audio, motion,
streaming AI — wrapped in a tight 80s/early-90s broadcast aesthetic.

## Architecture

Static-first. The site is a plain Vite SPA that ships all curated content
(tarot deck, hosts, schedule, commercials) as bundled fixtures — no database
round-trips, no backend required to run or demo it. Only two things touch a
server, and both are small serverless functions under `api/`:

- **`/api/oracle-chat`** — proxies Google Gemini for the AI Oracle, keeping the
  API key server-side.
- **`/api/callers`** — the hotline feed, the one piece backed by a live
  database (Neon Postgres, one `callers` table). `GET` lists recent call-ins;
  `POST` submits one. The browser polls `GET` every few seconds + inserts
  optimistically, recreating the "live" feel without a realtime service.

If either function or its env is missing, the app degrades in-character —
fixtures for the hotline, a "signal degraded" transmission for the Oracle — so
nothing ever hard-fails.

## Stack

- **React 18** + **Vite 5** (SWC) + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix primitives)
- **react-router-dom v7**
- **Vercel** serverless (edge) functions in `api/` + SPA rewrites (`vercel.json`)
- **Neon** serverless Postgres (`@neondatabase/serverless` over HTTP) for the
  single `callers` table — server-side only
- **Google Gemini** for the AI Oracle (chat overlay + streamed tarot readings)
- **Web Audio API** for the dial-tone / static / button beeps
- A custom **WebGL** fragment-shader hero (CRT raster + RGB shift +
  pentacle SDF), paused via `IntersectionObserver` when offscreen

## Run locally

```bash
npm install
npm run dev          # vite on port 5000 (static; serverless api/ not served)
npm run build
npm run preview
npm run lint
npm test
```

For the `api/` functions locally, run `vercel dev` instead (needs the Vercel
CLI). Without a backend the SPA still runs fully — the hotline shows bundled
archive-tape callers and the Oracle returns in-character fallback lines.

## Deploy (Vercel + Neon)

1. Import the repo into Vercel (Vite is auto-detected; `vercel.json` handles SPA
   deep-link rewrites and routes `api/` as functions).
2. Add the Vercel–Neon integration (or set `DATABASE_URL` manually). Run the DDL
   in `db/schema.sql` against your Neon database once to create the `callers`
   table.
3. Set env vars in the Vercel project (see `.env.example`):
   - `DATABASE_URL` — Neon connection string (server-side only)
   - `GEMINI_API_KEY` — Google Gemini key (server-side only)
   - `GEMINI_MODEL` — optional, defaults to `gemini-2.5-flash`

Neon's free tier scales to zero when idle and auto-resumes on the next query —
no manual reactivation, so the hotline keeps working on a portfolio piece that
sits untouched for weeks.

## Project layout

```
api/                 Vercel serverless functions (server-side only)
  oracle-chat.ts     Gemini proxy (SSE streaming)
  callers.ts         hotline feed — GET list / POST insert, backed by Neon
db/
  schema.sql         Neon DDL for the single `callers` table
src/
  components/        broadcast UI: WebGLHero, TarotSection, HostsSection,
                     ScheduleSection, CommercialsSection, HotlineOverlay,
                     OracleChat, CRTFrame, AudioController, StaticBurst …
  pages/             Index, HostBio (per-host route), NotFound
  hooks/             use-toast, use-mobile
  lib/               callers (feed client), oracleChat (SSE reader),
                     offlineFixtures, channelSound, utils
public/              favicon.svg, og-image.png, robots.txt, hosts/ portraits
```

## Easter eggs

- Type **`OPENCHANNEL87`** anywhere on the page to unlock the hidden segment.
- Pick up the hotline (red REC button, top-right) for live call-ins.
- Hail the Oracle (✦ ORACLE in the nav) to chat with the signal.

## Credits

Built by **Martin van Dijk** — [101dev.xyz](https://101dev.xyz) ·
[github.com/Nether03](https://github.com/Nether03) ·
[linkedin.com/in/mvd101](https://linkedin.com/in/mvd101) ·
`martin@twpf.online` · `martin@101dev.xyz`

No real psychics were harmed in this transmission.

## License

MIT © 2026 Martin van Dijk (`@nether03`). Use it, fork it, broadcast it —
just don't claim you saw it on the real Channel 87.
