import type { Box } from './effect';
import { SERIF } from './fonts';
import { clamp, PI, rng, TAU, type Point, type Rng } from './math';
import type { Palette } from './palette';

/** One ink dot. Dots are remembered, not painted: that is what lets them move later. */
export interface Dot {
  x: number;
  y: number;
  r: number;
  a: number;
  c: string;
  /** Tag: the id of the effect that drew it. */
  k: string;
  /** True for stipple. */
  s: boolean;
  /** Stable random number in 0..1. */
  p: number;
  /** Set for a thin line instead of a dot. */
  x2?: number;
  y2?: number;
}

export interface Sheet {
  dots: Dot[];
  tag: string;
  w: number;
  h: number;
  /** Real type, remembered only when asked for. */
  glyphs?: Glyph[];
}

export interface Glyph {
  char: string;
  x: number;
  y: number;
  size: number;
  rot: number;
  a: number;
  c: string;
  weight: number;
}

type Color = string | null;
type Profile = (t: number) => number;
type ProfileName = 'taper' | 'head' | 'tail' | 'even' | 'full' | 'leaf';

export interface StrokeOptions {
  /** How the width changes along the stroke. */
  pf?: Profile | ProfileName;
  a?: number;
  c?: Color;
  /** 0..1: how much the brush runs dry. */
  dry?: number;
  /** Points are already dense; do not smooth them. */
  raw?: boolean;
}

export interface EllipseOptions extends StrokeOptions {
  from?: number;
  to?: number;
}

export interface PathOptions {
  r?: number;
  a?: number;
  c?: Color;
  /** Random jitter in px. */
  j?: number;
  taper?: number;
  fade?: number;
}

/** A unit square centred in a box. Strokes are u,v,u,v… in 0..1; widths are in hundredths. */
export interface UnitSquare {
  s: number;
  /** Unit to canvas coordinates. */
  p(u: number, v: number): Point;
  /** Stroke. */
  l(uv: number[], w: number, o?: StrokeOptions): void;
  /** Wash: a stippled ellipse. */
  w(u: number, v: number, ru: number, rv: number, a: number, c?: Color, rot?: number): void;
  /** Blot. */
  b(u: number, v: number, r: number, a: number, c?: Color): void;
  /** Filled shape. */
  f(uv: number[], a: number, c?: Color): void;
}

export interface Pen {
  R: Rng;
  P: Palette;
  /** Dot size multiplier. This one number controls the whole look. */
  Z: number;
  sheet: Sheet;
  /** Same pen with another accent colour. */
  tint(acc: string): Pen;
  line(p: Point, q: Point, a: number, c: string): void;
  /** Always drawn. */
  dot(x: number, y: number, r: number, a: number, c?: Color): void;
  /** Stipple: skipped when it would crowd a neighbour, so big dots never clot. */
  sp(x: number, y: number, r: number, a: number, c?: Color): void;
  /** Forget neighbours, so the next effect can overlap this one. */
  fresh(): void;
  /** Restart the random numbers, so what follows does not depend on what came before. */
  reseed(seed: number): void;
  /** Beads along f(0..1). */
  path(f: (t: number) => number[], n: number, o?: PathOptions): void;
  /** Brush stroke. Thin: one row of beads. Wide: firm edges and a stippled body. */
  br(pts: number[][], w: number, o?: StrokeOptions): void;
  wash(cx: number, cy: number, rx: number, ry: number, a: number, c?: Color, rot?: number): void;
  blot(x: number, y: number, r: number, a: number, c?: Color): void;
  /** Filled polygon, optionally fading out from y0 to y1. */
  poly(p: number[][], a: number, c?: Color, y0?: number, y1?: number): void;
  /** Remove dots under whatever `f` paints. */
  cut(f: (q: CanvasRenderingContext2D) => void): void;
  ell(cx: number, cy: number, rx: number, ry: number, w: number, o?: EllipseOptions): void;
  /** Real type, drawn straight on the still layer. */
  glyph(ch: string, x: number, y: number, s: number, rot: number, a: number, c?: Color, w?: number): void;
  sq(b: Box): UnitSquare;
}

const PROFILES: Record<ProfileName, Profile> = {
  taper: (t) => Math.pow(Math.sin(PI * clamp(t, 0.004, 0.996)), 0.6),
  head: (t) => (t < 0.1 ? 0.55 + 4.5 * t : Math.pow(1 - (t - 0.1) / 0.9, 0.75)),
  tail: (t) => Math.pow(t, 0.8),
  even: () => 1,
  full: () => 1,
  leaf: (t) => Math.pow(Math.sin(PI * Math.pow(clamp(t, 0.002, 0.998), 0.62)), 1.05),
};

/** Catmull-Rom through the points, resampled every `step` px. */
function curve(pts: number[][], step: number): number[][] {
  let p = pts;
  if (p.length < 3) {
    const e = p[p.length - 1];
    p = [p[0], [(p[0][0] + e[0]) / 2, (p[0][1] + e[1]) / 2], e];
  }
  const out: number[][] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i];
    const b = p[i];
    const c = p[i + 1];
    const d = p[i + 2] || c;
    const n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const u = t * t;
      const v = u * t;
      const at = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v);
      out.push([at(0), at(1)]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

function pointInPolygon(p: number[][], x: number, y: number): boolean {
  let inside = false;
  for (let j = 0, k = p.length - 1; j < p.length; k = j++)
    if (
      p[j][1] > y !== p[k][1] > y &&
      x < ((p[k][0] - p[j][0]) * (y - p[j][1])) / (p[k][1] - p[j][1]) + p[j][0]
    )
      inside = !inside;
  return inside;
}

/** Thin out dots under a painted mask. Alpha 1 removes them, alpha .5 halves their strength. */
export function erase(sheet: Sheet, f: (q: CanvasRenderingContext2D) => void): void {
  const c = document.createElement('canvas');
  c.width = Math.ceil(sheet.w);
  c.height = Math.ceil(sheet.h);
  const q = c.getContext('2d', { willReadFrequently: true })!;
  q.fillStyle = '#000';
  f(q);
  const d = q.getImageData(0, 0, c.width, c.height).data;
  sheet.dots = sheet.dots.filter((e) => {
    const i = Math.round(e.x);
    const j = Math.round(e.y);
    if (i < 0 || j < 0 || i >= c.width || j >= c.height) return true;
    e.a *= 1 - d[(j * c.width + i) * 4 + 3] / 255;
    return e.a > 0.03;
  });
}

export function createPen(
  x: CanvasRenderingContext2D,
  random: Rng,
  P: Palette,
  Z: number,
  sheet: Sheet,
): Pen {
  let source = random;
  const R: Rng = () => source();
  const cell = 3 * Z;
  let grid = new Map<string, [number, number, number][]>();

  function put(X: number, Y: number, r: number, a: number, c?: Color, stipple = false) {
    const p = (Math.imul(sheet.dots.length + 1, 2654435761) >>> 0) / 4294967296;
    sheet.dots.push({ x: X, y: Y, r, a: Math.min(1, a), c: c || P.ink, k: sheet.tag, s: stipple, p });
  }

  const g: Pen = {
    R,
    P,
    Z,
    sheet,
    tint: (acc) => ({ ...g, P: { ...P, acc } }),
    line(p, q, a, c) {
      sheet.dots.push({ x: p[0], y: p[1], x2: q[0], y2: q[1], r: 0, a, c, k: sheet.tag, s: false, p: 0.5 });
    },
    dot(X, Y, r, a, c) {
      if (a > 0.03) put(X, Y, r * Z, a, c);
    },
    sp(X, Y, r0, a, c) {
      if (a < 0.06) return;
      const r = r0 * Z;
      const i = Math.floor(X / cell);
      const j = Math.floor(Y / cell);
      for (let u = -1; u < 2; u++)
        for (let v = -1; v < 2; v++)
          for (const q of grid.get(`${i + u}_${j + v}`) ?? [])
            if (Math.hypot(q[0] - X, q[1] - Y) < (q[2] + r) * 1.12) return;
      const key = `${i}_${j}`;
      const near = grid.get(key);
      if (near) near.push([X, Y, r]);
      else grid.set(key, [[X, Y, r]]);
      put(X, Y, r, Math.min(1, a * 1.15), c, true);
    },
    fresh() {
      grid = new Map();
    },
    reseed(seed) {
      source = rng(seed);
    },
    path(f, count, o = {}) {
      const n = Math.max(3, Math.round((count / Z) * 0.92));
      const j = o.j || 0;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const p = f(t);
        put(
          p[0] + (R() - 0.5) * j,
          p[1] + (R() - 0.5) * j,
          (o.r || 0.7) * Z * (0.78 + R() * 0.44) * (o.taper ? 1 - t * o.taper : 1),
          (o.a || 0.8) * (0.7 + R() * 0.3) * (o.fade ? 1 - t * o.fade : 1),
          o.c,
        );
      }
    },
    br(pts, w, o = {}) {
      const q = o.raw ? pts : curve(pts, 1.2);
      const n = q.length;
      if (n < 2) return;
      const pf = typeof o.pf === 'function' ? o.pf : PROFILES[o.pf || 'taper'];
      const a = o.a ?? 0.9;
      const c = o.c;
      const dry = o.dry || 0;
      const D = 0.62 * Z;
      const d = [0];
      for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
      const L = d[n - 1];
      /** Position and normal at distance s. */
      const at = (s: number) => {
        let lo = 0;
        let hi = n - 1;
        while (hi - lo > 1) {
          const m = (lo + hi) >> 1;
          if (d[m] <= s) lo = m;
          else hi = m;
        }
        const A = q[lo];
        const B = q[hi];
        const l = d[hi] - d[lo] || 1;
        const f = (s - d[lo]) / l;
        return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, -(B[1] - A[1]) / l, (B[0] - A[0]) / l];
      };
      if (w < D * 4.2) {
        for (let s = 0; s < L;) {
          const r = clamp(w * 0.5 * pf(s / L), D * 0.55, D * 1.7);
          const p = at(s);
          if (R() > dry * 0.35) put(p[0], p[1], r, 0.5 + a * 0.5, c);
          s += r * 2.55;
        }
        return;
      }
      for (const e of [-1, 1]) {
        for (let s = 0; s < L; s += D * 2.35) {
          const p = at(s);
          let h = w * 0.5 * pf(s / L) - D * 0.5;
          if (h < D * 0.4 && e > 0) continue;
          h = Math.max(0, h);
          g.sp(p[0] + p[2] * h * e, p[1] + p[3] * h * e, 0.62, 0.55 + a * 0.45, c);
        }
      }
      const m = ((L * w) / (D * D)) * 0.34 * (0.25 + a) * (1 - dry * 0.45);
      for (let i = 0; i < m; i++) {
        const t = R();
        const p = at(t * L);
        const h = w * 0.5 * pf(t) * (R() * 2 - 1);
        g.sp(p[0] + p[2] * h, p[1] + p[3] * h, 0.4 + 0.28 * R(), 0.45 + a * 0.45, c);
      }
    },
    wash(cx, cy, rx, ry, a, c, rot = 0) {
      const n = ((rx * ry) / (Z * Z)) * a * 5.5;
      const co = Math.cos(rot);
      const si = Math.sin(rot);
      for (let i = 0; i < n; i++) {
        const t = R() * TAU;
        const k = Math.sqrt(R());
        if (R() < k * k * 0.6) continue;
        const X = Math.cos(t) * rx * k;
        const Y = Math.sin(t) * ry * k;
        g.sp(cx + X * co - Y * si, cy + X * si + Y * co, 0.38 + R() * 0.3, 0.4 + a * 0.7, c);
      }
    },
    blot(X, Y, r, a, c) {
      put(X, Y, Math.max(r, 0.7 * Z), a, c);
    },
    poly(p, a, c, y0 = 0, y1) {
      let x0 = 1e9;
      let x1 = -1e9;
      let t0 = 1e9;
      let t1 = -1e9;
      for (const v of p) {
        x0 = Math.min(x0, v[0]);
        x1 = Math.max(x1, v[0]);
        t0 = Math.min(t0, v[1]);
        t1 = Math.max(t1, v[1]);
      }
      const n = (((x1 - x0) * (t1 - t0)) / (Z * Z)) * a * 1.1;
      for (let i = 0; i < n; i++) {
        const X = x0 + R() * (x1 - x0);
        const Y = t0 + R() * (t1 - t0);
        if (y1 != null && R() < (Y - y0) / (y1 - y0)) continue;
        if (pointInPolygon(p, X, Y)) g.sp(X, Y, 0.42 + R() * 0.28, 0.45 + a * 0.5, c);
      }
    },
    cut(f) {
      erase(sheet, f);
    },
    ell(cx, cy, rx, ry, w, o = {}) {
      const from = o.from || 0;
      const to = o.to ?? from + TAU * 0.97;
      const p: Point[] = [];
      for (let i = 0; i <= 30; i++) {
        const t = from + ((to - from) * i) / 30;
        p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
      }
      g.br(p, w, o);
    },
    glyph(ch, X, Y, s, rot, a, c, w = 500) {
      sheet.glyphs?.push({ char: ch, x: X, y: Y, size: s, rot, a, c: c || P.ink, weight: w });
      x.save();
      x.globalAlpha = a;
      x.fillStyle = c || P.ink;
      x.translate(X, Y);
      x.rotate(rot);
      x.font = `${w} ${s}px ${SERIF}`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(ch, 0, 0);
      x.restore();
    },
    sq(b) {
      const s = Math.min(b.w, b.h);
      const X = b.x + (b.w - s) / 2;
      const Y = b.y + (b.h - s) / 2;
      const p = (u: number, v: number): Point => [X + u * s, Y + v * s];
      const points = (uv: number[]) => {
        const out: Point[] = [];
        for (let i = 0; i < uv.length; i += 2) out.push(p(uv[i], uv[i + 1]));
        return out;
      };
      return {
        s,
        p,
        l: (uv, w, o) => g.br(points(uv), (w * s) / 100, o),
        w(u, v, ru, rv, a, c, rot) {
          const o = p(u, v);
          g.wash(o[0], o[1], ru * s, rv * s, a, c, rot);
        },
        b(u, v, r, a, c) {
          const o = p(u, v);
          g.blot(o[0], o[1], (r * s) / 100, a, c);
        },
        f: (uv, a, c) => g.poly(curve(points(uv), 2), a, c),
      };
    },
  };
  return g;
}
