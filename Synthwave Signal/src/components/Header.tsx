import { useEffect, useRef } from "react";
import { useWebGLParticles } from "../hooks/useWebGLParticles";

export function Header({
  sendTick,
  analyser,
}: {
  sendTick: number;
  analyser: AnalyserNode | null;
}) {
  const glCanvas = useRef<HTMLCanvasElement>(null);
  const wave2d = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const { pulse, attachAnalyser } = useWebGLParticles(glCanvas);

  useEffect(() => {
    attachAnalyser(analyser);
  }, [analyser, attachAnalyser]);

  // Smoothly decaying pulse (0..1) drives glow intensity + scanline distortion
  const pulseRef = useRef(0);
  const rafRef = useRef(0);

  const applyPulse = (p: number) => {
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--sw-hdr-pulse", p.toFixed(3));
  };

  const randomizeScan = (strength: number) => {
    const sc = scanRef.current;
    if (!sc) return;

    // Snapshot the CURRENT scanline pattern into the afterimage layer before
    // we overwrite it, so the outgoing transmission leaves a ghost trail.
    const after = afterRef.current;
    if (after) {
      const cs = getComputedStyle(sc);
      const carry = [
        "--sw-scan-space",
        "--sw-scan-thick",
        "--sw-scan-tilt",
        "--sw-scan-shift",
        "--sw-scan-hue-a",
        "--sw-scan-hue-b",
      ] as const;
      for (const k of carry) {
        const v = cs.getPropertyValue(k).trim();
        if (v) after.style.setProperty(k, v);
      }
      // Freeze the pulse the afterimage was born with so it decays on its own
      after.style.setProperty(
        "--sw-after-pulse",
        (pulseRef.current || strength).toFixed(3),
      );
      after.classList.remove("sw-hdr-after-fade");
      void after.offsetWidth;
      after.classList.add("sw-hdr-after-fade");
    }

    // Vary scanline pattern per transmission: spacing, thickness, tilt, hue mix
    const spacing = 2 + Math.floor(Math.random() * 5); // 2..6 px
    const thickness = 1 + Math.random() * 1.6;         // 1..2.6 px
    const tilt = (Math.random() - 0.5) * 0.6;          // -0.3..0.3 deg
    const shiftX = (Math.random() - 0.5) * 8 * strength;
    const hueA = Math.random() < 0.5
      ? `rgba(0,255,255,${0.05 + strength * 0.12})`
      : `rgba(255,0,220,${0.05 + strength * 0.12})`;
    const hueB = `rgba(255,255,255,${0.02 + strength * 0.05})`;
    sc.style.setProperty("--sw-scan-space", `${spacing}px`);
    sc.style.setProperty("--sw-scan-thick", `${thickness}px`);
    sc.style.setProperty("--sw-scan-tilt", `${tilt}deg`);
    sc.style.setProperty("--sw-scan-shift", `${shiftX}px`);
    sc.style.setProperty("--sw-scan-hue-a", hueA);
    sc.style.setProperty("--sw-scan-hue-b", hueB);
  };

  const startDecayLoop = () => {
    if (rafRef.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Exponential decay toward 0 with ~650ms half-life
      pulseRef.current *= Math.exp(-dt * 1.6);
      applyPulse(pulseRef.current);
      if (pulseRef.current > 0.01) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        applyPulse(0);
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const jolt = (strength: number) => {
    const s = Math.max(0, Math.min(1, strength));
    pulseRef.current = Math.max(pulseRef.current, s);
    randomizeScan(s);
    startDecayLoop();
    const el = rootRef.current;
    if (el) {
      el.classList.remove("sw-hdr-jolt");
      void el.offsetWidth;
      el.classList.add("sw-hdr-jolt");
    }
    const sc = scanRef.current;
    if (sc) {
      sc.classList.remove("sw-hdr-scan-jolt");
      void sc.offsetWidth;
      sc.classList.add("sw-hdr-scan-jolt");
    }
  };

  useEffect(() => {
    if (sendTick === 0) return;
    pulse();
    jolt(1);
  }, [sendTick, pulse]);

  useEffect(() => {
    const onPulse = (e: Event) => {
      const detail = (e as CustomEvent).detail as { strength?: number; kind?: string } | undefined;
      jolt(detail?.strength ?? 0.7);
    };
    window.addEventListener("sw-pulse", onPulse as EventListener);
    return () => {
      window.removeEventListener("sw-pulse", onPulse as EventListener);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Secondary 2D waveform — audio-reactive when analyser is present.
  useEffect(() => {
    const c = wave2d.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let amp = 0.18;
    let timeBuf: Uint8Array<ArrayBuffer> | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      const w = c.width;
      const h = c.height;
      ctx.clearRect(0, 0, w, h);

      const a = analyser;
      if (a) {
        if (!timeBuf || timeBuf.length !== a.fftSize) {
          timeBuf = new Uint8Array(new ArrayBuffer(a.fftSize));
        }
        a.getByteTimeDomainData(timeBuf);
        // draw actual waveform
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#00FFFF";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#00FFFF";
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const i = Math.floor((x / w) * timeBuf.length);
          const v = (timeBuf[i] - 128) / 128; // -1..1
          const y = h / 2 + v * h * 0.45;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = "rgba(255,0,255,0.55)";
        ctx.shadowColor = "#FF00FF";
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const i = Math.floor((x / w) * timeBuf.length);
          const v = (timeBuf[i] - 128) / 128;
          const y = h / 2 + v * h * 0.4 + 4;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        // idle sine wobble
        amp += (0.18 - amp) * 0.05;
        const t = performance.now() / 1000;
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#00FFFF";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#00FFFF";
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const y =
            h / 2 +
            Math.sin(nx * 30 + t * 4) * amp * h * 0.35 +
            Math.sin(nx * 12 - t * 2) * amp * h * 0.15;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      raf = requestAnimationFrame(render);
    };
    render();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [analyser]);

  return (
    <div ref={rootRef} className="sw-hdr relative w-full">
      <div className="relative h-56 w-full overflow-hidden rounded-t-[22px]">
        <canvas ref={glCanvas} className="absolute inset-0 h-full w-full" />
        <div
          ref={scanRef}
          className="sw-scanlines sw-hdr-scan pointer-events-none absolute inset-0"
          aria-hidden
        />
        {/* Afterimage trail — snapshot of previous transmission's scanline pattern */}
        <div
          ref={afterRef}
          className="sw-hdr-scan-after pointer-events-none absolute inset-0"
          aria-hidden
        />
        {/* Reactive chromatic glow layer */}
        <div
          ref={glowRef}
          className="sw-hdr-glow pointer-events-none absolute inset-0 mix-blend-screen"
          aria-hidden
        />
        {/* Rolling VHS bar */}
        <div
          className="sw-hdr-roll pointer-events-none absolute inset-x-0 h-10 mix-blend-screen opacity-40"
          aria-hidden
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(255,0,220,0.22), rgba(0,240,255,0.18), transparent)",
          }}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-6 py-4">
          <div>
            <div
              className="sw-neon-magenta text-[10px] tracking-[0.4em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              CH.07 // 1987
            </div>
            <div
              className="sw-neon-cyan mt-2 text-2xl tracking-[0.25em] md:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              SYNTHWAVE-7
            </div>
          </div>
          <div className="text-right">
            <div
              className="sw-neon-acid text-[10px] tracking-[0.3em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ◉ LIVE FEED
            </div>
            <div className="mt-1 text-[9px] uppercase tracking-[0.35em] text-muted-foreground">
              intercepted broadcast
            </div>
          </div>
        </div>
      </div>
      <canvas
        ref={wave2d}
        className="h-14 w-full border-y border-cyan-500/20 bg-[#02000a]"
      />
    </div>
  );
}
