# Channel 87

A retro-horror, VHS-style broadcast from an alternate 1987. This is the umbrella
repo for the Channel 87 experiments — a late-night occult cable channel that
never existed.

## Projects

### `vhs-oracle-network` — the finished broadcast ▶ published

The main event. A single-page "cable channel" with a hand-written GLSL WebGL
hero, a live AI Oracle (Google Gemini) you can hail, streamed tarot readings,
five fictional psychic hosts, a paid-programming carousel, and a live phone
hotline — all wrapped in a CRT chassis with scanlines, chroma fringe, and tape
jitter.

- **Stack:** React 18 + Vite + Tailwind + shadcn, vanilla WebGL, Web Audio API
- **Backend:** Vercel serverless (`api/`) + Neon Postgres (one `callers` table)
- **AI:** Google Gemini, proxied server-side so the key never reaches the client
- Runs fully offline on bundled fixtures when no backend is configured

See [`vhs-oracle-network/README.md`](vhs-oracle-network/README.md) for setup and
deploy steps.

### `Synthwave Signal` — archived ⏸ superseded

The original standalone AI chatbot (TanStack Start on Cloudflare Workers, Lovable
AI Gateway). Its AI, persona, and audio-reactive ideas were folded into
`vhs-oracle-network`, so it's kept here as a reference — not published.

Notably still worth mining: its 3000-particle **audio-reactive WebGL header**
(`useWebGLParticles.ts` driven by an `AnalyserNode`) and the per-character modem
blip synthesis (`useModemAudio.ts`).

## Deploying

Only `vhs-oracle-network` is deployed. Import **that subdirectory** as the
project root in Vercel (it holds `package.json`, `vercel.json`, and `api/`).
