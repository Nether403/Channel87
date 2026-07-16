import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { setChannelMuted } from "@/lib/channelSound";

type Channel = "static" | "dial" | "synth";

export const AudioController = () => {
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const [vol, setVol] = useState<Record<Channel, number>>({ static: 0.15, dial: 0, synth: 0.25 });

  const ctxRef = useRef<AudioContext | null>(null);
  const gainsRef = useRef<Record<Channel, GainNode | null>>({ static: null, dial: null, synth: null });
  const nodesRef = useRef<{ stop: () => void }[]>([]);

  const ensure = () => {
    if (ctxRef.current) return ctxRef.current;
    const Ctor = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext | undefined;
    if (!Ctor) return null;
    const ctx = new Ctor();
    ctxRef.current = ctx;

    // Static (white noise)
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const sg = ctx.createGain();
    sg.gain.value = 0;
    src.connect(sg).connect(ctx.destination);
    src.start();
    gainsRef.current.static = sg;

    // Dial tone (350 + 440 Hz)
    const o1 = ctx.createOscillator(); o1.frequency.value = 350; o1.type = "sine";
    const o2 = ctx.createOscillator(); o2.frequency.value = 440; o2.type = "sine";
    const dg = ctx.createGain(); dg.gain.value = 0;
    o1.connect(dg); o2.connect(dg); dg.connect(ctx.destination);
    o1.start(); o2.start();
    gainsRef.current.dial = dg;

    // Ethereal synth pad
    const pad = ctx.createOscillator(); pad.type = "sawtooth"; pad.frequency.value = 110;
    const pad2 = ctx.createOscillator(); pad2.type = "triangle"; pad2.frequency.value = 165;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.18;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 8;
    lfo.connect(lfoGain).connect(pad.frequency);
    const filt = ctx.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 600;
    const pg = ctx.createGain(); pg.gain.value = 0;
    pad.connect(filt); pad2.connect(filt); filt.connect(pg).connect(ctx.destination);
    pad.start(); pad2.start(); lfo.start();
    gainsRef.current.synth = pg;

    nodesRef.current = [
      { stop: () => src.stop() },
      { stop: () => { o1.stop(); o2.stop(); } },
      { stop: () => { pad.stop(); pad2.stop(); lfo.stop(); } },
    ];
    return ctx;
  };

  const apply = () => {
    const g = gainsRef.current;
    (Object.keys(vol) as Channel[]).forEach((k) => {
      if (g[k]) g[k]!.gain.value = muted ? 0 : vol[k];
    });
  };

  useEffect(() => { apply(); setChannelMuted(muted); }, [vol, muted]);

  const toggle = async () => {
    const ctx = ensure();
    if (ctx && ctx.state === "suspended") await ctx.resume();
    setMuted((m) => !m);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 font-osd">
      {open && (
        <div className="mb-2 p-3 bg-void/90 border border-neon-blue/60 box-glow-blue text-neon-blue text-xl space-y-2 w-56">
          <div className="text-glow-blue">▌ AUDIO MIX</div>
          {(["static", "dial", "synth"] as Channel[]).map((k) => (
            <div key={k}>
              <div className="flex justify-between"><span className="uppercase">{k}</span><span>{Math.round(vol[k]*100)}</span></div>
              <input
                type="range" min={0} max={1} step={0.01}
                value={vol[k]}
                onChange={(e) => setVol((v) => ({ ...v, [k]: parseFloat(e.target.value) }))}
                className="w-full accent-neon-magenta"
                aria-label={`${k} volume`}
              />
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => setOpen((o) => !o)}
          className="px-3 py-2 bg-void/80 border border-neon-magenta/60 text-neon-magenta text-glow-magenta text-xl"
          aria-label="Toggle audio mixer"
        >
          MIX
        </button>
        <button
          onClick={toggle}
          className="px-3 py-2 bg-void/80 border border-neon-blue/60 text-neon-blue text-glow-blue"
          aria-label={muted ? "Unmute broadcast" : "Mute broadcast"}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
