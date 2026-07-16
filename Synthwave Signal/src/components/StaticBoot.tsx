import { useEffect, useRef, useState } from "react";

const BOOT_LINES: Array<{ text: string; delay: number }> = [
  { text: "SYNTHWAVE/BIOS v2.87.14  (c) 1987 NULLCORP", delay: 0 },
  { text: "POST........................ OK", delay: 180 },
  { text: "MEMORY 000640K + 003072K EXT.. OK", delay: 320 },
  { text: "CRT PHOSPHOR WARM-UP.......... OK", delay: 460 },
  { text: "TAPE DECK / AZIMUTH ALIGN..... OK", delay: 600 },
  { text: "TUNING BAND 7 ................ ▓▓░░", delay: 780 },
  { text: "CARRIER DETECT ............... ACQUIRED", delay: 1020 },
  { text: "DECRYPTING NIGHT-SIDE UPLINK.. ██▓░", delay: 1220 },
  { text: "LOCK ACQUIRED @ 88.3 MHz ..... STABLE", delay: 1440 },
  { text: "", delay: 1560 },
  { text: "> SYNTHWAVE-7 ONLINE.", delay: 1660 },
  { text: "> STAND BY FOR TRANSMISSION_", delay: 1780 },
];

const TOTAL_MS = 2100;
const FADE_MS = 320;

export function StaticBoot() {
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Faint static wash behind the boot text
    const canvas = canvasRef.current;
    let raf = 0;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = 320;
        canvas.height = 200;
        const render = () => {
          const img = ctx.createImageData(canvas.width, canvas.height);
          const d = img.data;
          for (let i = 0; i < d.length; i += 4) {
            const v = (Math.random() * 255) | 0;
            d[i] = v;
            d[i + 1] = v;
            d[i + 2] = v;
            d[i + 3] = 255;
          }
          ctx.putImageData(img, 0, 0);
          raf = requestAnimationFrame(render);
        };
        render();
      }
    }

    const timers: number[] = [];
    BOOT_LINES.forEach((line, i) => {
      timers.push(
        window.setTimeout(() => setVisibleCount(i + 1), line.delay),
      );
    });
    timers.push(window.setTimeout(() => setFading(true), TOTAL_MS));
    timers.push(
      window.setTimeout(() => setGone(true), TOTAL_MS + FADE_MS),
    );

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  if (gone) return null;

  return (
    <div
      className="sw-boot"
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#000008",
        transition: `opacity ${FADE_MS}ms ease-out`,
        opacity: fading ? 0 : 1,
        pointerEvents: "none",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100vw",
          height: "100vh",
          imageRendering: "pixelated",
          opacity: 0.18,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "6vh 6vw",
          fontFamily: "var(--font-mono)",
          fontSize: 18,
          lineHeight: 1.45,
          color: "#a6f4c5",
          textShadow: "0 0 6px rgba(57,255,20,0.55)",
          overflow: "hidden",
        }}
      >
        {BOOT_LINES.slice(0, visibleCount).map((line, i) => {
          const isLast = i === visibleCount - 1;
          return (
            <div key={i} style={{ whiteSpace: "pre" }}>
              {line.text || "\u00A0"}
              {isLast && line.text ? (
                <span
                  aria-hidden
                  style={{
                    display: "inline-block",
                    width: "0.6ch",
                    height: "1em",
                    marginLeft: 2,
                    verticalAlign: "-2px",
                    background: "#a6f4c5",
                    boxShadow: "0 0 6px rgba(57,255,20,0.7)",
                    animation: "sw-blink 0.9s steps(1) infinite",
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* scanlines over boot */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0, rgba(0,0,0,0) 2px, rgba(0,0,0,0.35) 3px)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
