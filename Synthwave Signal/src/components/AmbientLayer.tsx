import { useEffect, useRef, useState } from "react";

export function AmbientLayer() {
  const grainRef = useRef<HTMLCanvasElement>(null);
  const [pulses, setPulses] = useState<
    Array<{ id: number; x: number; y: number; color: string }>
  >([]);

  useEffect(() => {
    const canvas = grainRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const w = 160;
    const h = 160;
    canvas.width = w;
    canvas.height = h;

    const render = () => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = 40;
      }
      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const colors = ["#00FFFF", "#FF00FF", "#39FF14", "#7B00FF"];
    const spawn = () => {
      const nid = Date.now() + Math.random();
      const edge = Math.floor(Math.random() * 4);
      const w = window.innerWidth;
      const h = window.innerHeight;
      let x = Math.random() * w;
      let y = Math.random() * h;
      if (edge === 0) y = -100;
      if (edge === 1) y = h + 100;
      if (edge === 2) x = -100;
      if (edge === 3) x = w + 100;
      const color = colors[Math.floor(Math.random() * colors.length)];
      setPulses((p) => [...p, { id: nid, x, y, color }]);
      window.setTimeout(
        () => setPulses((p) => p.filter((v) => v.id !== nid)),
        4200,
      );
    };
    const id = window.setInterval(spawn, 9000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <div className="sw-grid-bg" aria-hidden />
      <canvas
        ref={grainRef}
        className="sw-grain"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          imageRendering: "pixelated",
        }}
        aria-hidden
      />
      <div
        className="sw-scanlines sw-scan-roll"
        style={{ position: "fixed", inset: 0, zIndex: 40, pointerEvents: "none" }}
        aria-hidden
      />
      <div
        className="sw-vignette"
        style={{ position: "fixed", inset: 0, zIndex: 42, pointerEvents: "none" }}
        aria-hidden
      />
      {pulses.map((p) => (
        <div
          key={p.id}
          className="sw-edge-pulse"
          style={{ left: p.x - 150, top: p.y - 150, background: p.color }}
          aria-hidden
        />
      ))}
    </>
  );
}
