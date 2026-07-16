import { useEffect, useRef, useState } from "react";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Fragment shader: pentacles + sigils + scanlines + chromatic aberration + barrel + interference
const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2  u_res;

const float PI = 3.14159265359;

mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
  vec2 u=f*f*(3.0-2.0*f);
  return mix(a,b,u.x)+ (c-a)*u.y*(1.0-u.x)+ (d-b)*u.x*u.y;
}

// Pentagram star distance
float pentagram(vec2 p, float r){
  p = abs(p);
  float a = atan(p.x, p.y);
  float n = 5.0;
  float seg = 2.0*PI/n;
  a = mod(a, seg) - seg*0.5;
  float d = length(p) * cos(a);
  return d - r;
}

float circle(vec2 p, float r){ return length(p) - r; }

// One sigil = pentacle inside ring
float sigil(vec2 p, float t){
  p = rot(t*0.4) * p;
  float ring = abs(circle(p, 0.32)) - 0.008;
  float star = abs(pentagram(p, 0.22)) - 0.008;
  return min(ring, star);
}

// Barrel distortion
vec2 barrel(vec2 uv){
  vec2 c = uv - 0.5;
  float r2 = dot(c,c);
  c *= 1.0 + 0.18 * r2 + 0.05 * r2 * r2;
  return c + 0.5;
}

vec3 sample_scene(vec2 uv){
  vec2 p = (uv - 0.5);
  p.x *= u_res.x / u_res.y;

  vec3 col = vec3(0.02, 0.0, 0.05);

  // Big morphing central sigil
  float t = u_time;
  float morph = 0.04 * sin(t*0.7);
  vec2 cp = p + vec2(0.0, 0.0);
  cp += morph * vec2(sin(t*1.3 + p.y*4.0), cos(t*1.1 + p.x*4.0));
  float d1 = sigil(cp, t);
  float glow1 = exp(-abs(d1) * 60.0);
  col += glow1 * vec3(1.0, 0.15, 0.85) * 1.4; // magenta

  // Secondary drifting pentacles
  for(float i = 0.0; i < 3.0; i++){
    float phase = i * 2.094 + t * (0.3 + i*0.13);
    vec2 off = 0.55 * vec2(cos(phase), sin(phase*1.3));
    float d = sigil((p - off) * 2.2, t * (1.0 + i*0.4));
    float g = exp(-abs(d) * 55.0);
    vec3 c = mix(vec3(0.0,0.9,1.0), vec3(0.2,1.0,0.1), 0.5 + 0.5*sin(i*2.0));
    col += g * c * 0.9;
  }

  // Particle tarot cards (rotating tiny rectangles)
  for(float i = 0.0; i < 14.0; i++){
    float a = i * 0.448 + t * 0.25;
    float rad = 0.35 + 0.4 * fract(i*0.137 + t*0.05);
    vec2 cp2 = vec2(cos(a), sin(a)) * rad;
    vec2 q = (p - cp2);
    q = rot(t * (0.6 + i*0.08) + i) * q;
    vec2 sz = vec2(0.018, 0.028);
    vec2 d2 = abs(q) - sz;
    float card = max(d2.x, d2.y);
    float gc = exp(-max(card,0.0) * 120.0);
    col += gc * vec3(0.0, 0.95, 1.0) * 0.7;
  }

  // Subtle hex grid
  vec2 g = p * 4.0;
  float grid = smoothstep(0.48, 0.5, max(abs(fract(g.x)-0.5), abs(fract(g.y)-0.5)));
  col += grid * vec3(0.0, 0.2, 0.35) * 0.15;

  return col;
}

void main(){
  vec2 uv = barrel(v_uv);

  // Rolling interference band
  float band = smoothstep(0.02, 0.0, abs(fract(uv.y * 1.0 + u_time*0.12) - 0.5) - 0.04);

  // Chromatic aberration offsets
  float ca = 0.004 + 0.006 * band;
  vec3 col;
  col.r = sample_scene(uv + vec2( ca, 0.0)).r;
  col.g = sample_scene(uv).g;
  col.b = sample_scene(uv - vec2( ca, 0.0)).b;

  // Scanlines
  float sl = 0.85 + 0.15 * sin(uv.y * u_res.y * 1.5);
  col *= sl;

  // Vignette
  vec2 vc = uv - 0.5;
  col *= 1.0 - dot(vc,vc) * 1.1;

  // Static noise
  float n = noise(uv * 800.0 + u_time * 50.0);
  col += (n - 0.5) * 0.06;

  // Tracking error band
  col += band * vec3(0.4, 0.1, 0.5) * 0.5;

  // Out-of-range darken
  if(uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) col = vec3(0.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

export const WebGLHero = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  // Also fall back to the static frame on small screens so phones don't pay
  // the cost of a fragment-shader rAF loop on first paint. Re-evaluated on
  // resize so rotating to landscape on a tablet revives the shader.
  const [smallScreen, setSmallScreen] = useState<boolean>(() =>
    typeof window !== "undefined" && window.matchMedia?.("(max-width: 640px)").matches,
  );
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = (e: MediaQueryListEvent) => setSmallScreen(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);
  const useStaticFrame = reduced || smallScreen;

  useEffect(() => {
    if (useStaticFrame) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false }) as WebGLRenderingContext | null;
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("shader", gl.getShaderInfoLog(sh));
      }
      return sh;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes = gl.getUniformLocation(prog, "u_res");

    let raf = 0;
    let visible = true;
    const start = performance.now();
    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      const t = (performance.now() - start) / 1000;
      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(tick);
    };

    const start_loop = () => { if (!raf) tick(); };
    const stop_loop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

    // Pause render loop when canvas leaves the viewport so we don't peg the GPU
    // while the user reads further down the page.
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start_loop(); else stop_loop();
    }, { threshold: 0.01 });
    io.observe(canvas);

    // Also pause when the tab is hidden.
    const onVis = () => {
      if (document.hidden) stop_loop();
      else if (visible) start_loop();
    };
    document.addEventListener("visibilitychange", onVis);

    start_loop();

    return () => {
      stop_loop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, [useStaticFrame]);

  if (useStaticFrame) {
    return (
      <div className="w-full h-full bg-void flex items-center justify-center" aria-hidden>
        <svg viewBox="0 0 200 200" className="w-2/3 max-w-md flicker" fill="none" stroke="hsl(var(--neon-magenta))" strokeWidth="1.5">
          <circle cx="100" cy="100" r="80" />
          <polygon points="100,30 120,150 25,75 175,75 80,150" />
        </svg>
      </div>
    );
  }

  return <canvas ref={canvasRef} className="w-full h-full block" aria-label="Animated occult broadcast signal" />;
};
