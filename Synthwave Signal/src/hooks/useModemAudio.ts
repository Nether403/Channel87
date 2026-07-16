import { useCallback, useEffect, useRef } from "react";

/**
 * "Modem" audio: short blip per streamed character routed through an
 * AnalyserNode. Exposes getAnalyser() for the WebGL particles to consume,
 * so the header literally reacts to the broadcast's voice.
 */
export function useModemAudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const busRef = useRef<GainNode | null>(null);

  const ensure = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AC();

    // Analyser fed by a bus; bus also goes to a muted node so audio plays.
    const bus = ctx.createGain();
    bus.gain.value = 1.0;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.6;

    // Output through a modest master gain so it isn't harsh.
    const master = ctx.createGain();
    master.gain.value = 0.35;

    bus.connect(analyser);
    bus.connect(master);
    master.connect(ctx.destination);

    ctxRef.current = ctx;
    analyserRef.current = analyser;
    busRef.current = bus;
    return ctx;
  }, []);

  const blip = useCallback(
    (ch: string) => {
      const ctx = ensure();
      const bus = busRef.current;
      if (!bus) return;
      // Resume if browser suspended the context
      if (ctx.state === "suspended") void ctx.resume();

      const now = ctx.currentTime;
      const code = ch.charCodeAt(0);
      // Rest characters shouldn't ping
      if (ch === " " || ch === "\n" || ch === "\t") {
        // faint hiss burst instead
        const noise = ctx.createBufferSource();
        const buf = ctx.createBuffer(1, 512, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
        noise.buffer = buf;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        noise.connect(g);
        g.connect(bus);
        noise.start(now);
        noise.stop(now + 0.06);
        return;
      }

      const freq = 280 + (code % 40) * 26; // roughly 280–1300 Hz
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.06);
    },
    [ensure],
  );

  const getAnalyser = useCallback(() => analyserRef.current, []);

  useEffect(
    () => () => {
      if (ctxRef.current) void ctxRef.current.close();
      ctxRef.current = null;
      analyserRef.current = null;
      busRef.current = null;
    },
    [],
  );

  return { blip, getAnalyser, ensure };
}
