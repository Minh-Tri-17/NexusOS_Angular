import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  NgZone,
  PLATFORM_ID,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

type LabVec = readonly [number, number, number];

interface ToneSet {
  readonly cap: number;
  readonly capDir: number;
  readonly skyTop: LabVec;
  readonly skyMid: LabVec;
  readonly skyLow: LabVec;
  readonly glow: LabVec;
  readonly far: LabVec;
  readonly mid: LabVec;
  readonly nearLit: LabVec;
  readonly near: LabVec;
  readonly deep: LabVec;
  readonly ground: LabVec;
}

type ToneColorKey = Exclude<keyof ToneSet, 'cap' | 'capDir'>;

const TONE_KEYS: readonly ToneColorKey[] = [
  'skyTop',
  'skyMid',
  'skyLow',
  'glow',
  'far',
  'mid',
  'nearLit',
  'near',
  'deep',
  'ground',
];

// Precomputed OKLab tones from light (#f5f7fc / #3b6fd8) and dark (#121214 / #4f83d1) blue-slate palettes
const LIGHT_TONES: ToneSet = {
  cap: 0.95604,
  capDir: 1,
  skyTop: [0.9065, -0.00028, -0.00291],
  skyMid: [0.98491, -0.00027, -0.00285],
  skyLow: [0.96995, -0.00027, -0.00286],
  glow: [0.97903, -0.00018, -0.00698],
  far: [0.87173, -0.0023, -0.02363],
  mid: [0.77972, -0.00832, -0.06175],
  nearLit: [0.70363, -0.01676, -0.13008],
  near: [0.57131, -0.02038, -0.15551],
  deep: [0.47223, -0.01876, -0.14459],
  ground: [0.97604, -0.00018, -0.00699],
};

const DARK_TONES: ToneSet = {
  cap: 0.26309,
  capDir: -1,
  skyTop: [0.20472, -0.00033, -0.01043],
  skyMid: [0.25995, -0.00253, -0.02416],
  skyLow: [0.68077, -0.0145, -0.07171],
  glow: [0.79975, -0.0087, -0.0423],
  far: [0.46116, -0.00665, -0.03746],
  mid: [0.32324, -0.00485, -0.02914],
  nearLit: [0.42421, -0.01139, -0.05501],
  near: [0.25199, -0.0003, -0.00988],
  deep: [0.19212, 0.0011, -0.00384],
  ground: [0.18309, 0.00111, -0.00388],
};

// Precomputed OKLab tones from Mono Espresso Light (#f7f5f3 / #4d201d) and Dark (#121110 / #d4b08a) palettes
const MONO_LIGHT_TONES: ToneSet = {
  cap: 0.95113,
  capDir: 1,
  skyTop: [0.90138, 0.00104, 0.00032],
  skyMid: [0.97989, 0.00102, 0.00031],
  skyLow: [0.97064, 0.00065, 0.00159],
  glow: [0.9801, 0.00129, 0.00316],
  far: [0.86988, 0.00806, 0.00394],
  mid: [0.78059, 0.02189, 0.01134],
  nearLit: [0.55915, 0.04923, 0.02464],
  near: [0.43126, 0.05722, 0.02728],
  deep: [0.32992, 0.0513, 0.02609],
  ground: [0.97113, 0.00129, 0.00317],
};

const MONO_DARK_TONES: ToneSet = {
  cap: 0.25841,
  capDir: -1,
  skyTop: [0.20736, 0.00346, 0.00513],
  skyMid: [0.28577, 0.0059, 0.01114],
  skyLow: [0.67956, 0.01519, 0.03595],
  glow: [0.80018, 0.00991, 0.02611],
  far: [0.45904, 0.00713, 0.01708],
  mid: [0.31749, 0.00522, 0.01248],
  nearLit: [0.41923, 0.01149, 0.02692],
  near: [0.24919, 0.00183, 0.00444],
  deep: [0.1875, 0.00098, 0.00239],
  ground: [0.17841, 0.00099, 0.00242],
};

const SHADER_PARAMS = {
  seed: 17,
  dir: 1,
  horizon: 0.43,
  slope: 12,
  hillY: 0.13,
  blur: 0.58,
  brush: 0.65,
  drift: 0.045,
  calm: 0.34,
  calmX: 0.5,
  calmY: 0.52,
} as const;

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform float u_time;
  uniform vec2 u_res;
  uniform float u_seed;
  uniform float u_dir;
  uniform vec2 u_sun;
  uniform vec2 u_mouse;

  uniform float u_horizon;
  uniform float u_slope;
  uniform float u_hillY;
  uniform float u_blur;
  uniform float u_brush;
  uniform float u_drift;
  uniform float u_calm;
  uniform float u_calmX;
  uniform float u_calmY;

  uniform float u_cap;
  uniform float u_capDir;

  uniform vec3 u_skyTop;
  uniform vec3 u_skyMid;
  uniform vec3 u_skyLow;
  uniform vec3 u_glow;
  uniform vec3 u_far;
  uniform vec3 u_mid;
  uniform vec3 u_nearLit;
  uniform vec3 u_near;
  uniform vec3 u_deep;
  uniform vec3 u_ground;

  const float FX_TAU = 6.28318530718;

  float fx_hash(vec2 p) {
    p = mod(floor(p), 1024.0);
    vec3 q = fract(vec3(p.x, p.y, p.x + p.y) * vec3(0.1031, 0.11369, 0.13787) + fract(u_seed * 0.00731));
    q += dot(q, q.yzx + 31.32);
    return fract((q.x + q.y) * q.z);
  }

  vec2 fx_grad(vec2 i) {
    float a = fx_hash(i) * FX_TAU;
    return vec2(cos(a), sin(a));
  }

  float fx_noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = dot(fx_grad(i), f);
    float b = dot(fx_grad(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
    float c = dot(fx_grad(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
    float d = dot(fx_grad(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fx_fbm(vec2 p) {
    float s = fx_noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 11.3;
    s += 0.5 * fx_noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.7;
    s += 0.25 * fx_noise(p);
    return s / 1.2;
  }

  float fx_ign(vec2 px) {
    return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
  }

  vec3 fx_srgb(vec3 c) {
    c = clamp(c, 0.0, 1.0);
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }

  vec3 fx_rgb(vec3 lab) {
    vec3 lms = vec3(
      lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
      lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
      lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z
    );
    lms = lms * lms * lms;
    vec3 c = vec3(
      dot(lms, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
      dot(lms, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
      dot(lms, vec3(-0.0041960863, -0.7034186147, 1.7076147010))
    );
    return fx_srgb(c);
  }

  vec3 fx_dither(vec3 c) {
    float n = fx_hash(gl_FragCoord.xy + vec2(3.0, 7.0)) + fx_ign(gl_FragCoord.xy) - 1.0;
    return c + n / 255.0;
  }

  vec2 fx_uv() {
    return vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y);
  }

  float dabs(float n, float k, float soft) {
    float q = n * k;
    return (floor(q) + smoothstep(0.5 - soft, 0.5 + soft, fract(q))) / k;
  }

  float strokes(vec2 p, vec2 d, float len, float wid, vec2 off, float soft) {
    vec2 r = vec2(dot(p, d), dot(p, vec2(-d.y, d.x))) + off;
    float n = fx_noise(vec2(r.x * len, r.y * wid)) + 0.5 * fx_noise(vec2(r.x * len * 2.3, r.y * wid * 2.2) + 5.3);
    return dabs(n, 2.5, soft);
  }

  void main() {
    vec2 uv = fx_uv();
    float asp = u_res.x / max(u_res.y, 1.0);
    vec2 m = (u_mouse - 0.5) * 0.08;
    vec2 p = vec2((uv.x - 0.5) * asp, uv.y);
    float t = u_time * u_drift + u_seed * 0.0137;
    vec2 so = vec2(u_seed * 0.0213, u_seed * 0.0119);
    float bl = 0.25 + 0.75 * u_blur;
    float soft = 0.1 + 0.32 * u_blur;
    float hz = u_horizon + m.y * 0.06;

    vec2 cd = (uv - vec2(u_calmX, u_calmY)) * vec2(asp * 0.45, 1.0);
    float cr = (0.2 + 0.32 * u_calm) * (1.0 + 0.4 * fx_fbm(p * vec2(1.4, 4.5) + so + vec2(t, 0.0)));
    float calm = (1.0 - smoothstep(cr * 0.45, cr, length(cd))) * min(1.0, u_calm * 2.5);
    float bk = u_brush * (1.0 - 0.82 * calm);

    float sy = clamp(uv.y / max(hz, 0.05), 0.0, 1.0);
    vec3 col = mix(u_skyTop, u_skyMid, smoothstep(0.0, 0.75, sy));
    col = mix(col, u_skyLow, pow(smoothstep(0.3, 1.0, sy), 1.5));
    vec2 sun = u_sun + vec2(0.18 * sin(t * 2.1) + m.x * 1.4, m.y * 0.4);
    vec2 ds = (p - sun) * vec2(0.45, 1.0);
    float glow = exp(-dot(ds, ds) * 5.0);
    col = mix(col, u_glow, glow * 0.65);

    float sk = strokes(p + vec2(m.x * 0.3, 0.0), normalize(vec2(1.0, 0.1 * sin(p.x * 1.3 + so.x))), 1.2, 7.5, so + vec2(t * 0.5, 0.0), soft);
    col = mix(col, u_glow, clamp(sk, 0.0, 1.0) * 0.22 * bk * (0.3 + 0.7 * sy));
    col.x -= clamp(-sk, 0.0, 1.0) * 0.035 * bk;

    vec2 pFar = p + vec2(m.x * 0.22, m.y * 0.05);
    float farY = hz + 0.035 * fx_fbm(vec2(pFar.x * 1.8 + 3.1, 1.7) + so) + 0.01 * fx_noise(vec2(pFar.x * 7.0, 4.0) + so);
    float wf = 0.003 + 0.01 * bl;
    vec3 farCol = mix(u_far, u_skyLow, 0.3 * glow);
    col = mix(col, farCol, smoothstep(farY - wf, farY + wf, uv.y));

    vec2 pMid = p + vec2(m.x * 0.45, m.y * 0.12);
    float hm = hz + 0.075 + u_dir * 0.1 * pMid.x + 0.035 * fx_fbm(vec2(pMid.x * 1.4 + 9.1, 2.3) + so);
    float wm = 0.005 + 0.025 * bl;
    vec3 midCol = mix(u_mid, u_near, smoothstep(hm, hm + 0.35, uv.y) * 0.5);
    float ms = strokes(pMid, normalize(vec2(1.0, u_dir * 0.1)), 2.2, 15.0, so + 3.0 + vec2(t * 0.14, 0.0), soft);
    midCol = mix(midCol, u_far, clamp(ms, 0.0, 1.0) * 0.35 * bk);
    col = mix(col, midCol, smoothstep(hm - wm, hm + wm, uv.y));

    vec2 pNear = p + vec2(m.x * 0.85, m.y * 0.22);
    float ta = tan(radians(u_slope));
    float hy = hz + u_hillY - u_dir * ta * pNear.x + 0.065 * fx_fbm(vec2(pNear.x * 1.1 + 7.3, 4.2) + so);
    float wn = 0.008 + 0.05 * bl;
    float near = smoothstep(hy - wn, hy + wn * 0.6, uv.y);
    float into = clamp((uv.y - hy) / 0.45, 0.0, 1.0);
    float sx = (pNear.x - sun.x) * 0.6;
    float lit = 0.6 + 0.4 * exp(-sx * sx);
    vec3 nearCol = mix(u_nearLit, u_near, smoothstep(0.0, 0.5, into / lit));
    nearCol = mix(nearCol, u_deep, smoothstep(0.4, 1.0, into));
    vec2 dv = normalize(vec2(1.0, -u_dir * ta));
    float b = 0.7 * strokes(pNear, dv, 2.4, 15.0, so + 7.0 + vec2(t * 0.18, 0.0), soft)
            + 0.45 * strokes(pNear, normalize(dv + vec2(0.0, 0.3 * u_dir)), 5.0, 28.0, so + 11.0, soft);
    nearCol = mix(nearCol, u_nearLit, clamp(b, 0.0, 1.0) * 0.6 * bk * (1.0 - 0.6 * into));
    nearCol = mix(nearCol, u_deep, clamp(-b, 0.0, 1.0) * 0.5 * bk);
    col = mix(col, nearCol, near);

    vec2 v = (uv - vec2(0.5, 0.42)) * vec2(1.0, 1.2);
    col.x -= 0.05 * smoothstep(0.4, 1.0, length(v));

    float held = u_capDir > 0.0 ? max(col.x, u_cap) : min(col.x, u_cap);
    float lift = abs(held - col.x);
    col.x = mix(col.x, held, calm);
    col.yz = mix(col.yz, u_ground.yz, calm * min(0.85, 0.45 + 2.5 * lift));

    gl_FragColor = vec4(fx_dither(fx_rgb(col)), 1.0);
  }
`;

@Component({
  selector: 'app-painterly-bg',
  templateUrl: './painterly-bg.html',
  styleUrl: './painterly-bg.scss',
  encapsulation: ViewEncapsulation.None,
})
export class PainterlyBg {
  //#region //@ DI & IO

  readonly isDark = input(false);
  readonly isMono = input(false);
  protected readonly ready = signal(false);

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  //#endregion

  //#region //@ STATE

  private targetDark = 0;
  private currentDark = 0;
  private targetMono = 0;
  private currentMono = 0;
  private wakeRenderer: (() => void) | null = null;

  //#endregion

  constructor() {
    effect(() => {
      this.targetDark = this.isDark() ? 1 : 0;
      this.targetMono = this.isMono() ? 1 : 0;
      this.wakeRenderer?.();
    });

    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => {
        this.ngZone.runOutsideAngular(() => this.initShader());
      });
    }
  }

  //#region //@ WEBGL

  private initShader(): void {
    const view = this.document.defaultView;
    if (!view) return;

    const canvas = this.canvasRef().nativeElement;
    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false,
      }) ?? (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) return;

    const vert = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const scalarLocs = {
      time: gl.getUniformLocation(program, 'u_time'),
      res: gl.getUniformLocation(program, 'u_res'),
      seed: gl.getUniformLocation(program, 'u_seed'),
      dir: gl.getUniformLocation(program, 'u_dir'),
      sun: gl.getUniformLocation(program, 'u_sun'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      horizon: gl.getUniformLocation(program, 'u_horizon'),
      slope: gl.getUniformLocation(program, 'u_slope'),
      hillY: gl.getUniformLocation(program, 'u_hillY'),
      blur: gl.getUniformLocation(program, 'u_blur'),
      brush: gl.getUniformLocation(program, 'u_brush'),
      drift: gl.getUniformLocation(program, 'u_drift'),
      calm: gl.getUniformLocation(program, 'u_calm'),
      calmX: gl.getUniformLocation(program, 'u_calmX'),
      calmY: gl.getUniformLocation(program, 'u_calmY'),
      cap: gl.getUniformLocation(program, 'u_cap'),
      capDir: gl.getUniformLocation(program, 'u_capDir'),
    };

    const toneLocs = new Map<ToneColorKey, WebGLUniformLocation | null>();
    for (const key of TONE_KEYS) {
      toneLocs.set(key, gl.getUniformLocation(program, `u_${key}`));
    }

    const prefersReducedMotion = !!view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.targetDark = this.isDark() ? 1 : 0;
    this.currentDark = this.targetDark;
    this.targetMono = this.isMono() ? 1 : 0;
    this.currentMono = this.targetMono;

    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let currentMouseX = 0.5;
    let currentMouseY = 0.5;
    let rafId: number | null = null;
    const startTime = performance.now();
    let pausedAt = 0;
    let elapsedOffset = 0;
    let contextLost = false;

    const resize = () => {
      const dpr = Math.min(view.devicePixelRatio || 1, 0.75);
      const width = Math.max(1, Math.floor(view.innerWidth * dpr));
      const height = Math.max(1, Math.floor(view.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const drawFrame = (now: number) => {
      if (contextLost) return;

      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;
      this.currentDark += (this.targetDark - this.currentDark) * 0.09;
      this.currentMono += (this.targetMono - this.currentMono) * 0.12;

      const asp = canvas.width / Math.max(canvas.height, 1);
      const sunX = -SHADER_PARAMS.dir * asp * 0.24;
      const sunY = SHADER_PARAMS.horizon - 0.09;
      const elapsedSeconds = prefersReducedMotion ? 4.0 : (now - startTime - elapsedOffset) * 0.001;

      gl.uniform1f(scalarLocs.time, elapsedSeconds);
      gl.uniform2f(scalarLocs.res, canvas.width, canvas.height);
      gl.uniform1f(scalarLocs.seed, SHADER_PARAMS.seed);
      gl.uniform1f(scalarLocs.dir, SHADER_PARAMS.dir);
      gl.uniform2f(scalarLocs.sun, sunX, sunY);
      gl.uniform2f(scalarLocs.mouse, currentMouseX, currentMouseY);

      gl.uniform1f(scalarLocs.horizon, SHADER_PARAMS.horizon);
      gl.uniform1f(scalarLocs.slope, SHADER_PARAMS.slope);
      gl.uniform1f(scalarLocs.hillY, SHADER_PARAMS.hillY);
      gl.uniform1f(scalarLocs.blur, SHADER_PARAMS.blur);
      gl.uniform1f(scalarLocs.brush, SHADER_PARAMS.brush);
      gl.uniform1f(scalarLocs.drift, SHADER_PARAMS.drift);
      gl.uniform1f(scalarLocs.calm, SHADER_PARAMS.calm);
      gl.uniform1f(scalarLocs.calmX, SHADER_PARAMS.calmX);
      gl.uniform1f(scalarLocs.calmY, SHADER_PARAMS.calmY);

      const k = this.currentDark;
      const m = this.currentMono;
      const lightCap = LIGHT_TONES.cap + (MONO_LIGHT_TONES.cap - LIGHT_TONES.cap) * m;
      const darkCap = DARK_TONES.cap + (MONO_DARK_TONES.cap - DARK_TONES.cap) * m;
      gl.uniform1f(scalarLocs.cap, lightCap + (darkCap - lightCap) * k);
      gl.uniform1f(scalarLocs.capDir, k > 0.5 ? DARK_TONES.capDir : LIGHT_TONES.capDir);

      for (const key of TONE_KEYS) {
        const ml = LIGHT_TONES[key];
        const md = DARK_TONES[key];
        const nl = MONO_LIGHT_TONES[key];
        const nd = MONO_DARK_TONES[key];
        const a0 = ml[0] + (nl[0] - ml[0]) * m;
        const a1 = ml[1] + (nl[1] - ml[1]) * m;
        const a2 = ml[2] + (nl[2] - ml[2]) * m;
        const b0 = md[0] + (nd[0] - md[0]) * m;
        const b1 = md[1] + (nd[1] - md[1]) * m;
        const b2 = md[2] + (nd[2] - md[2]) * m;
        gl.uniform3f(
          toneLocs.get(key) ?? null,
          a0 + (b0 - a0) * k,
          a1 + (b1 - a1) * k,
          a2 + (b2 - a2) * k,
        );
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now: number) => {
      rafId = null;
      drawFrame(now);
      const transitioning =
        Math.abs(this.targetDark - this.currentDark) > 0.002 ||
        Math.abs(this.targetMono - this.currentMono) > 0.002 ||
        Math.abs(targetMouseX - currentMouseX) > 0.001 ||
        Math.abs(targetMouseY - currentMouseY) > 0.001;
      if (!this.document.hidden && (!prefersReducedMotion || transitioning)) {
        rafId = view.requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (rafId === null && !contextLost && !this.document.hidden) {
        rafId = view.requestAnimationFrame(loop);
      }
    };

    this.wakeRenderer = () => {
      if (contextLost) return;
      if (prefersReducedMotion) {
        this.currentDark = this.targetDark;
        this.currentMono = this.targetMono;
        drawFrame(performance.now());
      } else {
        startLoop();
      }
    };

    resize();
    drawFrame(startTime);
    this.ready.set(true);
    if (!prefersReducedMotion) startLoop();

    const onResize = () => {
      resize();
      if (prefersReducedMotion) drawFrame(performance.now());
      else startLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      targetMouseX = event.clientX / Math.max(view.innerWidth, 1);
      targetMouseY = event.clientY / Math.max(view.innerHeight, 1);
      startLoop();
    };

    const onPointerLeave = () => {
      targetMouseX = 0.5;
      targetMouseY = 0.5;
      startLoop();
    };

    const onVisibilityChange = () => {
      if (this.document.hidden) {
        pausedAt = performance.now();
        if (rafId !== null) {
          view.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        if (pausedAt > 0) {
          elapsedOffset += performance.now() - pausedAt;
          pausedAt = 0;
        }
        startLoop();
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      this.ready.set(false);
      if (rafId !== null) {
        view.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    view.addEventListener('resize', onResize, { passive: true });
    this.document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost);
    if (!prefersReducedMotion) {
      view.addEventListener('pointermove', onPointerMove, { passive: true });
      this.document.addEventListener('pointerleave', onPointerLeave);
    }

    this.destroyRef.onDestroy(() => {
      this.wakeRenderer = null;
      if (rafId !== null) {
        view.cancelAnimationFrame(rafId);
        rafId = null;
      }
      view.removeEventListener('resize', onResize);
      view.removeEventListener('pointermove', onPointerMove);
      this.document.removeEventListener('pointerleave', onPointerLeave);
      this.document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (!contextLost) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    });
  }

  private compileShader(
    gl: WebGLRenderingContext,
    type: number,
    source: string,
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  //#endregion
}
