import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Animated synthwave: distant sun, horizon grid, drifting haze, subtle scanlines.
// Kept low-contrast so the banner reads as a slightly lighter panel vs the page.
const FRAG = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2  u_res;
uniform float u_pulse; // 0..1, spikes on chat send/typing

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float grid(vec2 p, float w) {
  vec2 g = abs(fract(p) - 0.5);
  float l = min(g.x, g.y);
  return smoothstep(w, 0.0, l);
}

void main() {
  vec2 uv = v_uv;
  float pulse = clamp(u_pulse, 0.0, 1.0);

  // --- VHS horizontal wobble on the scanlines / sampling coords ---
  float wobbleAmp = 1.0 + pulse * 4.5;
  float wobble = sin(uv.y * 220.0 + u_time * 6.0) * 0.0025 * wobbleAmp
               + sin(uv.y * 37.0  - u_time * 1.7) * 0.004  * wobbleAmp;
  // Occasional tape-tear band — much more likely during a pulse
  float tearBand = smoothstep(0.02, 0.0, abs(fract(uv.y * 1.3 - u_time * 0.11) - 0.5));
  float tearNoise = hash(vec2(floor(u_time * 8.0), 3.0)) - 0.5;
  wobble += tearBand * tearNoise * (0.03 + pulse * 0.09);
  // Extra transient tear-lines synced to pulse
  float pulseTear = smoothstep(0.015, 0.0, abs(fract(uv.y * 5.0 + u_time * 3.0) - 0.5));
  wobble += pulseTear * (hash(vec2(floor(u_time * 40.0), 7.0)) - 0.5) * pulse * 0.05;
  uv.x += wobble;

  vec2 p = uv * 2.0 - 1.0;
  p.x *= u_res.x / u_res.y;

  // Base panel colour — lifted vs page (#000008)
  vec3 base = vec3(0.045, 0.038, 0.130);
  base += mix(vec3(0.0), vec3(0.06, 0.0, 0.10), uv.y);

  // Distant "sun" disc with banded slits
  vec2 sunP = p - vec2(0.0, 0.15);
  float r = length(sunP);
  float sun = smoothstep(0.62, 0.58, r);
  float bands = smoothstep(0.02, 0.0, abs(sin(sunP.y * 22.0 - u_time * 0.6)) - 0.55);
  float bandMask = smoothstep(0.6, -0.1, sunP.y);
  sun *= 1.0 - bands * bandMask * 0.9;
  vec3 sunCol = mix(vec3(1.0, 0.15, 0.55), vec3(1.0, 0.75, 0.25), 1.0 - smoothstep(0.0, 0.6, r));
  vec3 col = base + sun * sunCol * (0.55 + pulse * 0.25);

  // Horizon glow
  float horizon = smoothstep(0.02, 0.0, abs(p.y + 0.18));
  col += horizon * vec3(1.0, 0.25, 0.7) * (0.35 + pulse * 0.35);

  // Perspective grid below horizon
  if (p.y < -0.18) {
    float z = 1.0 / max(0.001, -(p.y + 0.18));
    vec2 gp = vec2(p.x * z * 0.6, z * 0.5 + u_time * 0.9);
    float g = grid(gp, 0.08);
    float fade = smoothstep(3.2, 0.2, z);
    col += g * fade * vec3(0.0, 0.9, 1.0) * (0.35 + pulse * 0.25);
    col += g * fade * vec3(0.6, 0.0, 1.0) * 0.15;
  }

  // Drifting magenta/cyan haze
  float h = sin(uv.x * 6.0 + u_time * 0.7) * 0.5 + 0.5;
  col += mix(vec3(0.0, 0.4, 0.6), vec3(0.6, 0.0, 0.6), h) * 0.04;

  // --- Wobbly scanlines (jitter amplified by pulse) ---
  float scanJ = 1.6 + pulse * 4.0;
  float scanY = gl_FragCoord.y + sin(u_time * 2.3 + gl_FragCoord.x * 0.03) * scanJ;
  float sl = 0.90 + (0.10 + pulse * 0.08) * sin(scanY * 3.14159);
  col *= sl;

  // Rolling darker scan bar — faster during pulse
  float rollSpeed = 0.18 + pulse * 1.2;
  float roll = fract(uv.y - u_time * rollSpeed);
  float bar = smoothstep(0.06, 0.0, abs(roll - 0.5)) * (0.18 + pulse * 0.25);
  col *= 1.0 - bar;

  // --- Film-grain noise ---
  float n = hash(gl_FragCoord.xy + fract(u_time * 60.0) * 137.0);
  col += (n - 0.5) * (0.08 + pulse * 0.12);

  // --- VHS flicker: broad + high-freq strobes, hit hard on pulse ---
  float flick = 0.96
              + 0.04 * sin(u_time * 47.0)
              + 0.03 * sin(u_time * 6.3)
              + (hash(vec2(floor(u_time * 24.0), 1.0)) - 0.5) * 0.05;
  flick += (hash(vec2(floor(u_time * 90.0), 11.0)) - 0.5) * pulse * 0.35;
  col *= flick;

  // Vignette
  float vig = smoothstep(1.4, 0.2, length(p));
  col *= 0.55 + 0.65 * vig;

  gl_FragColor = vec4(col, 1.0);
}
`;



function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("banner shader", gl.getShaderInfoLog(s));
  }
  return s;
}

export function TitleBanner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: false });
    if (!gl) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uPulse = gl.getUniformLocation(prog, "u_pulse");

    // Pulse state — spikes on chat send/typing, decays exponentially.
    let pulse = 0;
    let target = 0;
    const onPulse = (e: Event) => {
      const detail = (e as CustomEvent).detail as { strength?: number } | undefined;
      const s = Math.max(0, Math.min(1, detail?.strength ?? 1));
      target = Math.max(target, s);
      pulse = Math.max(pulse, s);
      rootRef.current?.classList.add("sw-tb-pulse");
      window.setTimeout(() => rootRef.current?.classList.remove("sw-tb-pulse"), 650);
    };
    window.addEventListener("sw-pulse", onPulse as EventListener);

    let raf = 0;
    const start = performance.now();
    let last = start;
    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;
      // Decay both target and pulse toward zero (~600ms half-life).
      const decay = Math.exp(-dt * 3.2);
      target *= decay;
      pulse = pulse * decay + target * (1 - decay) * 0.15;
      gl.uniform1f(uTime, t);
      gl.uniform1f(uPulse, pulse);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("sw-pulse", onPulse as EventListener);
    };
  }, []);


  return (
    <div
      ref={rootRef}
      className="relative mx-auto mb-8 w-full max-w-3xl overflow-hidden rounded-xl border border-cyan-400/25"
      style={{
        boxShadow:
          "0 0 40px rgba(0,255,255,0.08), inset 0 0 30px rgba(255,0,255,0.06)",
      }}
    >

      <canvas ref={canvasRef} className="block h-40 w-full md:h-48" />

      {/* Scanline overlay */}
      <div className="sw-scanlines pointer-events-none absolute inset-0" aria-hidden />

      {/* SVG turbulence film grain */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full mix-blend-overlay opacity-40"
        aria-hidden
      >
        <filter id="tb-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch">
            <animate attributeName="seed" from="1" to="99" dur="1.2s" repeatCount="indefinite" />
          </feTurbulence>
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#tb-grain)" />
      </svg>

      {/* Rolling flicker bar */}
      <div
        className="pointer-events-none absolute inset-x-0 h-8 mix-blend-screen opacity-30 sw-tb-roll"
        aria-hidden
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(255,255,255,0.18), transparent)",
        }}
      />

      {/* Global flicker layer */}
      <div
        className="pointer-events-none absolute inset-0 sw-tb-flicker"
        aria-hidden
        style={{ background: "rgba(255,255,255,0.02)" }}
      />

      {/* Edge falloff to blend with page */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,8,0.55) 100%)",
        }}
      />


      {/* Text overlay with chromatic aberration */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <div
          className="sw-neon-magenta text-[10px] tracking-[0.5em] opacity-90"
          style={{ fontFamily: "var(--font-display)" }}
        >
          ◈ INTERCEPTED BROADCAST // ALT.NET 1987
        </div>
        <h1
          className="mt-3 text-2xl tracking-[0.35em] md:text-4xl"
          style={{
            fontFamily: "var(--font-display)",
            color: "#E6FBFF",
            textShadow:
              "-2px 0 rgba(255,0,120,0.85), 2px 0 rgba(0,220,255,0.85), 0 0 18px rgba(0,255,255,0.55), 0 0 40px rgba(255,0,255,0.35)",
          }}
        >
          LATE-NIGHT TERMINAL
        </h1>
        <div
          className="sw-neon-acid mt-3 text-[9px] tracking-[0.45em] opacity-80"
          style={{ fontFamily: "var(--font-display)" }}
        >
          ◉ CH.07 · 88.7 FM · SIGNAL NOMINAL
        </div>
      </div>
    </div>
  );
}
