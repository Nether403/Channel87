import { useEffect, useRef, useState } from "react";

export function CassetteToggle() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ master: GainNode } | null>(null);

  const start = () => {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AC();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    filter.Q.value = 6;
    filter.connect(master);

    const mk = (freq: number, detune: number) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = detune;
      o.connect(filter);
      o.start();
      return o;
    };
    mk(55, -8);
    mk(55, 6);
    mk(82.4, -4);
    mk(110, 3);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 200;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    master.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.5);
    nodesRef.current = { master };
  };

  const stop = () => {
    const n = nodesRef.current;
    const ctx = ctxRef.current;
    if (!n || !ctx) return;
    n.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
    window.setTimeout(() => {
      ctx.close();
      ctxRef.current = null;
      nodesRef.current = null;
    }, 700);
  };

  useEffect(() => {
    return () => {
      if (ctxRef.current) ctxRef.current.close();
    };
  }, []);

  const toggle = () => {
    if (on) stop();
    else start();
    setOn(!on);
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 rounded border px-3 py-1.5 text-[10px] tracking-[0.3em] transition"
      style={{
        fontFamily: "var(--font-display)",
        background: "#0a0014",
        color: on ? "var(--sw-magenta)" : "var(--sw-purple)",
        borderColor: "rgba(123,0,255,0.5)",
        boxShadow: on
          ? "0 0 12px rgba(255,0,255,0.5)"
          : "0 0 8px rgba(123,0,255,0.3)",
      }}
      aria-label="Toggle ambient drone"
    >
      <span aria-hidden style={{ fontSize: 14 }}>
        {on ? "◉◉" : "▭▭"}
      </span>
      <span>{on ? "TAPE PLAY" : "TAPE STOP"}</span>
    </button>
  );
}
