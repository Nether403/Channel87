import { useEffect, useRef } from "react";

/**
 * Neon sigil cursor with a soft trail. Morphs into a crosshair when hovering
 * elements that opt-in via [data-cursor="target"] OR native interactive tags
 * (a, button, [role="button"], input, textarea, select, label).
 *
 * Pure DOM + rAF — no React state per frame to keep it cheap.
 */
export const SigilCursor = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const sigilRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse) return;

    const root = rootRef.current!;
    const sigil = sigilRef.current!;
    const trail = trailRefs.current;
    root.style.display = "block";

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let sx = mx, sy = my;
    const tx = new Array(trail.length).fill(mx);
    const ty = new Array(trail.length).fill(my);
    let targeting = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const el = e.target as HTMLElement | null;
      const interactive =
        !!el?.closest(
          'a, button, [role="button"], input, textarea, select, label, [data-cursor="target"]'
        );
      if (interactive !== targeting) {
        targeting = interactive;
        sigil.dataset.mode = interactive ? "crosshair" : "sigil";
      }
    };

    const onLeave = () => { sigil.style.opacity = "0"; };
    const onEnter = () => { sigil.style.opacity = "1"; };

    const tick = () => {
      sx += (mx - sx) * 0.32;
      sy += (my - sy) * 0.32;
      sigil.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;

      let prevX = sx, prevY = sy;
      for (let i = 0; i < trail.length; i++) {
        const k = 0.28 - i * 0.04;
        tx[i] += (prevX - tx[i]) * Math.max(0.08, k);
        ty[i] += (prevY - ty[i]) * Math.max(0.08, k);
        trail[i].style.transform = `translate3d(${tx[i]}px, ${ty[i]}px, 0) translate(-50%, -50%)`;
        prevX = tx[i];
        prevY = ty[i];
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerenter", onEnter);
    raf = requestAnimationFrame(tick);

    document.documentElement.classList.add("sigil-cursor-active");

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerenter", onEnter);
      document.documentElement.classList.remove("sigil-cursor-active");
    };
  }, []);

  return (
    <div ref={rootRef} className="sigil-cursor-root" aria-hidden style={{ display: "none" }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { if (el) trailRefs.current[i] = el; }}
          className="sigil-trail"
          style={{ opacity: 0.55 - i * 0.08 }}
        />
      ))}

      <div ref={sigilRef} className="sigil-head" data-mode="sigil">
        {/* Sigil mode — uses SVG <animateTransform> for deterministic rotation */}
        <svg className="sigil-svg sigil-mode" viewBox="-30 -30 60 60" overflow="visible">
          <g fill="none" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
            <g>
              <circle cx="0" cy="0" r="20" stroke="hsl(187 100% 60%)" />
              <polygon
                points="0,-19 18,13 -15,-6 15,-6 -18,13"
                stroke="hsl(313 100% 65%)"
              />
              <circle cx="0" cy="0" r="6" stroke="hsl(113 100% 60%)" />
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 0 0"
                to="360 0 0"
                dur="6s"
                repeatCount="indefinite"
              />
            </g>
          </g>
          <circle cx="0" cy="0" r="2.2" fill="hsl(113 100% 65%)" />
        </svg>

        {/* Crosshair mode */}
        <svg className="sigil-svg crosshair-mode" viewBox="-32 -32 64 64" overflow="visible">
          <g fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* corner brackets */}
            <polyline points="-26,-16 -26,-26 -16,-26" stroke="hsl(313 100% 65%)" />
            <polyline points="26,-16 26,-26 16,-26"   stroke="hsl(313 100% 65%)" />
            <polyline points="-26,16 -26,26 -16,26"   stroke="hsl(313 100% 65%)" />
            <polyline points="26,16 26,26 16,26"      stroke="hsl(313 100% 65%)" />
            {/* cross lines */}
            <line x1="-28" y1="0" x2="-8" y2="0" stroke="hsl(187 100% 60%)" />
            <line x1="28"  y1="0" x2="8"  y2="0" stroke="hsl(187 100% 60%)" />
            <line x1="0" y1="-28" x2="0" y2="-8" stroke="hsl(187 100% 60%)" />
            <line x1="0" y1="28"  x2="0" y2="8"  stroke="hsl(187 100% 60%)" />
            <circle cx="0" cy="0" r="2.6" fill="hsl(113 100% 65%)" stroke="none" />
          </g>
        </svg>
      </div>
    </div>
  );
};
