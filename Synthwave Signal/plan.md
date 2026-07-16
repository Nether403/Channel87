# Synthwave-Chat — Build Plan

An immersive retro-futurist AI chatbot styled as a 1987 VHS broadcast. I'll implement your spec closely, with two pragmatic adjustments:

- **AI provider:** use ** AI** (Gemini via the built-in gateway) instead of BYO OpenAI keys. It's zero-setup, streams responses, and I'll apply the SYNTHWAVE-7 system prompt exactly. A mock atmospheric fallback stays wired in for offline/error cases.
- **Stack fit:** the project is TanStack Start (not CRA). Components will be `.tsx` under `src/components`, routes under `src/routes`, and the chat call will go through a TanStack server function so the AI key stays server-side. File names/structure will mirror your spec as closely as this allows.

---

## What gets built

### 1. Ambient VHS layer (foundation)
- Global scan lines (2px repeating gradient, ~30% opacity)
- SVG turbulence noise filter + animated grain canvas
- Screen flicker (random 0.97–1.0 opacity every 3–8s)
- Vignette radial overlay
- Perspective synthwave grid background (CSS transform, animated translateZ loop)
- Page-load VHS static burst (~0.5s canvas static → reveal)
- Random edge glow pulses every 10–15s

### 2. CRT chat window
- Dark plastic bezel, rounded corners, inset inner-screen glow
- Subtle CRT curvature via `perspective` + `border-radius`
- Neon-styled custom scrollbar
- Full-width broadcast panels (not bubbles):
  - AI: `#0A0014` bg, cyan border, header block with `TRANSMISSION_ID`, `SIGNAL SOURCE`, divider, typewriter body (~40ms/char)
  - User: lighter surface, acid-green terminal text, `UPLINK RECEIVED:` prefix
  - Timestamp `[1987.03.14 // 23:41:07]` on every message
- `SignalIndicator` in corner (animated bars while thinking)
- `RECEIVING TRANSMISSION...` blinking row while awaiting AI
- Chromatic aberration text-shadow on headings/key text

### 3. Terminal input bar
- `C:\SYNTHWAVE> _` prompt with blinking cursor
- Neon border, brighter glow on focus
- `▶ TRANSMIT` send button
- Enter to send; on send: screen flash + WebGL particle burst

### 4. WebGL particle header
- Raw WebGL (no Three.js dep) with a vertex + fragment shader pair
- ~2–4k GPU particles, idle: slow morphing drift, color-cycling across cyan/magenta/acid-green/deep-purple
- On send: particles snap into a waveform aligned to a simulated audio envelope, then decay back to idle over 2–3s
- Chromatic aberration in the fragment shader, intensifying on send
- Additive blending for phosphor bloom feel
- CSS-layered scanlines scrolling over the canvas
- Secondary 2D canvas below: thin neon waveform line

### 5. Audio
- Web Audio API oscillator drone (detuned saw + lowpass) with a VHS-cassette toggle button, default muted
- On send: short noise/whoosh envelope feeding an AnalyserNode to drive the waveform amplitude

### 6. AI chat
- TanStack server function `sendChatMessage` calls  AI Gateway (`google/gemini-3-flash-preview`) with the SYNTHWAVE-7 system prompt
- Full message history sent each call
- Streaming text → typewriter reveal in UI
- Mock atmospheric responses if the gateway errors (rate-limit/credits/offline) with a clear inline notice
- Rate-limit (429) and credits (402) errors surfaced as in-broadcast warnings

---

## Files

```
src/
  routes/
    index.tsx                        — mounts <App/>, sets synthwave head/meta
    api/chat.ts                      — (not needed; using server fn)
  components/
    App.tsx
    Header.tsx                       — WebGL canvas host
    ChatWindow.tsx                   — CRT frame + feed
    MessageBubble.tsx                — broadcast panel
    InputBar.tsx                     — terminal prompt
    SignalIndicator.tsx
    AmbientLayer.tsx                 — scanlines, grain, vignette, grid, flicker
    StaticBoot.tsx                   — 0.5s power-on static
    CassetteToggle.tsx               — audio drone toggle
    Waveform2D.tsx                   — secondary neon line
  hooks/
    useWebGLParticles.ts
    useAudioVisualize.ts
    useChatbot.ts
    useVHSEffects.ts
    useTypewriter.ts
  shaders/
    particles.vert.ts                — inlined GLSL string
    particles.frag.ts
  lib/
    chat.functions.ts                — createServerFn →  AI
    mock-responses.ts
  styles.css                         — extend with synthwave tokens + VHS classes
```

Fonts (VT323 + Press Start 2P + Source Code Pro) loaded via `<link>` in `__root.tsx` head (Tailwind v4 requires this, not @import).

## Color tokens (added to styles.css)
```
--sw-bg:#000008  --sw-surface:#0A0014
--sw-cyan:#00FFFF --sw-magenta:#FF00FF
--sw-acid:#39FF14 --sw-purple:#7B00FF
--sw-text:#E0E0FF --sw-scan:rgba(0,0,0,0.35)
--sw-bloom:rgba(0,255,255,0.15)
```

## Order of implementation
1. Tokens + fonts + AmbientLayer (scanlines/grain/vignette/grid/flicker) + StaticBoot
2. CRT ChatWindow shell + MessageBubble + timestamps + typewriter
3. InputBar + send flash
4. WebGL particle header (idle → send-burst waveform) + shaders
5.  AI server function + streaming into typewriter + mock fallback
6. Web Audio drone + cassette toggle + secondary 2D waveform
7. Signal indicator polish, edge glow pulses, chromatic aberration pass

## Technical notes
- WebGL feature-detected; if unavailable, header falls back to a canvas-2D waveform so the app stays functional.
- All animations use `requestAnimationFrame`, `transform`/`opacity`, and offscreen canvases for grain to hold 60fps.
- `_API_KEY` provisioned automatically; never exposed to the client.
- Head metadata set to real synthwave title/description (not the template defaults).

Once you approve, I'll build straight through in that order.
