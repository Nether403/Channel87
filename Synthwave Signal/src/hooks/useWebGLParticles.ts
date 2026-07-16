import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_seed;
uniform float u_time;
uniform float u_send;
varying vec3 v_color;

void main() {
  float t = u_time * 0.5;
  float s1 = a_seed.x;
  float s2 = a_seed.y;

  float ix = (s1 * 2.0 - 1.0);
  float iy = sin(t + s1 * 6.283) * 0.35 + (s2 - 0.5) * 0.4;

  float wx = (s1 * 2.0 - 1.0);
  float amp = 0.55 * sin(s1 * 40.0 + t * 6.0);
  float wy = amp;

  float mixK = smoothstep(0.0, 1.0, u_send);
  float x = mix(ix, wx, mixK);
  float y = mix(iy, wy, mixK);

  x += (fract(sin(s2 * 91.0 + t) * 43758.5453) - 0.5) * 0.01 * (1.0 - mixK);

  gl_Position = vec4(x, y * 0.6, 0.0, 1.0);
  gl_PointSize = mix(2.0, 4.5, mixK) + 1.5;

  float phase = fract(s2 + t * 0.15);
  vec3 cyan = vec3(0.0, 1.0, 1.0);
  vec3 mag  = vec3(1.0, 0.0, 1.0);
  vec3 acid = vec3(0.22, 1.0, 0.08);
  vec3 pur  = vec3(0.48, 0.0, 1.0);
  vec3 c;
  if (phase < 0.25)      c = mix(cyan, mag, phase / 0.25);
  else if (phase < 0.5)  c = mix(mag, acid, (phase - 0.25) / 0.25);
  else if (phase < 0.75) c = mix(acid, pur, (phase - 0.5) / 0.25);
  else                   c = mix(pur, cyan, (phase - 0.75) / 0.25);
  v_color = c;
}
`;

const FRAG = `
precision mediump float;
varying vec3 v_color;
uniform float u_send;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float glow = smoothstep(0.5, 0.0, d);
  float core = smoothstep(0.25, 0.0, d);
  float split = 0.15 + u_send * 0.35;
  vec3 col;
  col.r = v_color.r * glow * (1.0 + split);
  col.g = v_color.g * glow;
  col.b = v_color.b * glow * (1.0 + split);
  col += core * 0.6;
  gl_FragColor = vec4(col, glow);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("shader compile", gl.getShaderInfoLog(s));
  }
  return s;
}

export function useWebGLParticles(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const sendRef = useRef(0);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth * dpr;
      const h = canvas.clientHeight * dpr;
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

    const N = 3000;
    const seeds = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      seeds[i * 2] = Math.random();
      seeds[i * 2 + 1] = Math.random();
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_seed");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uSend = gl.getUniformLocation(prog, "u_send");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    let audioBuf: Uint8Array<ArrayBuffer> | null = null;
    let raf = 0;
    const start = performance.now();
    const render = () => {
      const t = (performance.now() - start) / 1000;

      const analyser = analyserRef.current;
      if (analyser) {
        if (!audioBuf || audioBuf.length !== analyser.frequencyBinCount) {
          audioBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
        analyser.getByteFrequencyData(audioBuf);
        let sum = 0;
        for (let i = 0; i < audioBuf.length; i++) sum += audioBuf[i];
        const avg = sum / audioBuf.length / 255;
        const target = Math.min(1, avg * 3.5);
        // Rise fast, fall smooth
        if (target > sendRef.current) sendRef.current = target;
        else sendRef.current = sendRef.current * 0.94 + target * 0.06;
      } else {
        sendRef.current = Math.max(0, sendRef.current - 0.008);
      }

      gl.clearColor(0.0, 0.0, 0.03, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uSend, sendRef.current);
      gl.drawArrays(gl.POINTS, 0, N);
      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [canvasRef]);

  return {
    pulse: () => {
      sendRef.current = Math.max(sendRef.current, 1);
    },
    attachAnalyser: (a: AnalyserNode | null) => {
      analyserRef.current = a;
    },
  };
}
