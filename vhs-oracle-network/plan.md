
# VHS Oracle — Channel 87

An immersive retro-futurist occult TV station from an alternate 1987 broadcast signal. Neon-drenched, CRT-warped, and slightly haunted.

## 1. Visual Foundation
- CRT frame: rounded screen edges, vignette, persistent scanlines, subtle screen curvature
- Palette: electric blue `#00e5ff`, hot magenta `#ff2bd6`, acid green `#39ff14`, deep purple, void black — all as HSL design tokens
- Typography: VT323, Major Mono Display, IBM Plex Mono (Google Fonts) for terminal/OSD feel
- Reusable utilities: phosphor glow, SVG grain noise overlay, chromatic aberration text, VHS tracking-line keyframes
- Global ambient audio controller (static, dial tone, ethereal synth) with mute + per-channel volume

## 2. WebGL Hero Broadcast Header
- Full-width vanilla WebGL canvas: morphing neon pentacles, drifting geometric sigils, particle tarot cards
- Custom fragment shaders: scanlines, chromatic aberration, barrel distortion, rolling interference bands
- Overlay: "VHS ORACLE — CHANNEL 87", flickering LIVE dot, timecode ticker, tracking-error glitch
- "TUNE IN" CTA triggers a static-burst transition into the main feed
- Reduced-motion fallback: CSS-animated SVG sigils

## 3. Core Sections
- **Tarot Reading** — 3-card spread (Past / Present / Future) with flip animation, particle burst on reveal, mystical interpretations from DB
- **Hosts** — Rotating cast (Madame Static, The Analog Prophet, Brother Cathode…) with portraits, taglines, bio pages, looping VHS segments
- **Broadcast Schedule** — TV-guide grid with time slots, hosts, cryptic show descriptions
- **Weird Commercials** — Rotating faux ads (1-900-BEYOND, Ecto-Vac 3000, Crystal Pyramid Water) with jingle captions
- **Hotline Overlay** — Pop-up phone with pulsing LIVE ring, caller ticker, dial-tone visualizer; users can submit "calls"
- **Glitch Transitions** — Route-change wrapper: tracking error → static burst → RGB split

## 4. Data Layer ( Cloud)
Tables: `tarot_cards`, `hosts`, `schedule`, `commercials`, `callers`, `readings`. Seeded with curated occult-TV content. Tarot reads + hotline submissions persist; caller ticker updates in realtime.

## 5. Atmosphere & Micro-Interactions
- Custom neon-sigil cursor with hover-reactive crosshair on interactive elements
- Hover states: chromatic text split, flickering underline, channel-change blip
- Easter egg: typing `OPEN CHANNEL 87` reveals a hidden alternate broadcast overlay
- Responsive: CRT frame scales, schedule collapses to vertical ticker, WebGL downsamples on mobile
- Accessibility: reduced-motion mode, ARIA labels, captions for audio

## 6. Style Guide Page
On-site documentation: palette swatches, type scale, glow tokens, glitch keyframes, component examples, wireframes for each view, and technical notes (shader structure, schema diagram, audio architecture).

**Stack:** React + Vite + Tailwind, vanilla WebGL (no extra deps),  Cloud for postgres + realtime.
