// Shared AudioContext + master gain for channel-change SFX.
// AudioController owns the master mute; it sets `muted` here.

type W = typeof window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = true; // default until AudioController initializes
let lastPlay = 0;

const ensure = (): { ctx: AudioContext; master: GainNode } | null => {
  if (ctx && master) return { ctx, master };
  const w = window as W;
  const Ctor = (w.AudioContext || w.webkitAudioContext) as typeof AudioContext | undefined;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
  return { ctx, master };
};

export const getSharedAudio = () => ensure();

export const setChannelMuted = (m: boolean) => {
  muted = m;
};

export const playChannelChange = async () => {
  if (muted) return;
  const now = performance.now();
  if (now - lastPlay < 120) return; // throttle
  lastPlay = now;

  const a = ensure();
  if (!a) return;
  const { ctx: c, master: out } = a;
  if (c.state === "suspended") {
    try { await c.resume(); } catch { return; }
  }

  const t = c.currentTime;

  // Blip — descending square chirp
  const osc = c.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(1400, t);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.09);
  const og = c.createGain();
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(0.25, t + 0.005);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(og).connect(out);
  osc.start(t);
  osc.stop(t + 0.13);

  // Static pop — short noise burst through bandpass
  const dur = 0.18;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
  const noise = c.createBufferSource();
  noise.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2200;
  bp.Q.value = 0.8;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  noise.connect(bp).connect(ng).connect(out);
  noise.start(t);
  noise.stop(t + dur + 0.02);
};
