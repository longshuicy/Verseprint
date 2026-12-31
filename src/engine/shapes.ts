import type { Box } from './effect';
import { SERIF } from './fonts';
import { TAU, type Point } from './math';
import type { Pen, UnitSquare } from './pen';

/** Drawing parts shared by several effects. */

export function blossom(g: Pen, x: number, y: number, s: number, rot: number): void {
  for (let p = 0; p < 5; p++) {
    const a = rot + (p * TAU) / 5;
    for (let i = 0; i < s * 9; i++) {
      const t = g.R() * TAU;
      const k = 1 - Math.pow(g.R(), 2) * 0.8;
      const u = s * 0.58 * (1 + Math.cos(t) * k);
      const v = s * 0.42 * Math.sin(t) * k;
      g.sp(
        x + Math.cos(a) * u - Math.sin(a) * v,
        y + Math.sin(a) * u + Math.cos(a) * v,
        0.4 + g.R() * 0.4,
        0.3 + 0.6 * k,
        g.P.acc,
      );
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = g.R() * TAU;
    g.sp(x + Math.cos(a) * s * 0.24 * g.R(), y + Math.sin(a) * s * 0.24 * g.R(), 0.7, 0.95, g.P.ink);
  }
}

export function petals(g: Pen, b: Box, n: number): void {
  for (let i = 0; i < n; i++) {
    const x = b.x + g.R() * b.w;
    const y = b.y + g.R() * b.h;
    const a = g.R() * TAU;
    const s = 3 + g.R() * 4;
    for (let k = 0; k < 34; k++) {
      const t = g.R() * TAU;
      const u = Math.cos(t) * s;
      const v = Math.sin(t) * s * 0.5;
      g.dot(x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v, 0.5, 0.75, g.P.acc);
    }
  }
}

/** A dotted branch that forks. Pushes [x, y, depth] of every tip into `tips`. */
export function branch(
  g: Pen,
  x: number,
  y: number,
  a: number,
  l: number,
  w: number,
  depth: number,
  tips: number[][],
): void {
  const ex = x + Math.cos(a) * l;
  const ey = y + Math.sin(a) * l;
  const bend = (g.R() - 0.5) * l * 0.3;
  g.path(
    (t) => [
      x + (ex - x) * t + Math.sin(t * Math.PI) * bend * -Math.sin(a) + (g.R() - 0.5) * w,
      y + (ey - y) * t + Math.sin(t * Math.PI) * bend * Math.cos(a) + (g.R() - 0.5) * w,
    ],
    (l * (1 + w * 0.55)) | 0,
    { r: 0.75, a: 0.9 },
  );
  tips.push([ex, ey, depth]);
  if (!depth) return;
  const n = depth > 2 ? 2 : g.R() < 0.7 ? 2 : 1;
  for (let i = 0; i < n; i++)
    branch(
      g,
      ex,
      ey,
      a + (i ? 1 : -1) * (0.25 + g.R() * 0.45),
      l * (0.62 + g.R() * 0.2),
      w * 0.6,
      depth - 1,
      tips,
    );
}

/** A character as a cloud of points, centred in the box. */
export function glyphPoints(g: Pen, b: Box, char: string): { s: number; x: number; y: number; p: Point[] } {
  const s = Math.min(b.w, b.h) * 0.62;
  const p = samples(char, s, 2)
    .map((q): Point => [q[0] + (g.R() - 0.5) * 1.6, q[1] + (g.R() - 0.5) * 1.6])
    .filter(() => g.R() < 0.6);
  return { s, x: b.x + b.w / 2, y: b.y + b.h / 2, p };
}

function samples(char: string, s: number, step: number): Point[] {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const x = c.getContext('2d')!;
  x.font = `600 140px ${SERIF}`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(char, 80, 84);
  const d = x.getImageData(0, 0, 160, 160).data;
  const out: Point[] = [];
  for (let j = 0; j < 160; j += step)
    for (let i = 0; i < 160; i += step)
      if (d[(j * 160 + i) * 4 + 3] > 120) out.push([((i - 80) / 160) * s, ((j - 80) / 160) * s]);
  return out;
}

/** A washed five-petal flower. */
export function bloom(g: Pen, x: number, y: number, s: number, rot: number, c = g.P.acc): void {
  for (let p = 0; p < 5; p++) {
    const a = rot + (p * TAU) / 5;
    g.wash(x + Math.cos(a) * s * 0.52, y + Math.sin(a) * s * 0.52, s * 0.52, s * 0.44, 0.62, c, a);
    g.wash(x + Math.cos(a) * s * 0.78, y + Math.sin(a) * s * 0.78, s * 0.22, s * 0.3, 0.35, c, a);
  }
  if (s > 16)
    for (let p = 0; p < 7; p++) {
      const a = rot + (p * TAU) / 7;
      g.br(
        [
          [x, y],
          [x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36],
        ],
        Math.max(0.7, s * 0.035),
        { a: 0.75 },
      );
      g.blot(x + Math.cos(a) * s * 0.4, y + Math.sin(a) * s * 0.4, Math.max(0.7, s * 0.045), 0.9);
    }
  else g.blot(x, y, s * 0.16, 0.8);
}

function twig(
  g: Pen,
  x: number,
  y: number,
  a: number,
  l: number,
  w: number,
  depth: number,
  out: number[][],
): void {
  const bend = (g.R() - 0.5) * 0.7;
  const m = [x + Math.cos(a + bend * 0.5) * l * 0.5, y + Math.sin(a + bend * 0.5) * l * 0.5];
  const e = [x + Math.cos(a) * l, y + Math.sin(a) * l];
  g.br([[x, y], m, e], w, { a: 0.92, dry: w > 3 ? 0.42 : 0.1, pf: (t) => 1 - t * 0.4 });
  out.push([m[0], m[1], depth], [e[0], e[1], depth]);
  if (!depth) return;
  for (let i = 0; i < 2; i++) {
    const from = i ? m : e;
    twig(
      g,
      from[0],
      from[1],
      a + (i ? -1 : 1) * (0.3 + g.R() * 0.55),
      l * (0.6 + g.R() * 0.18),
      w * 0.58,
      depth - 1,
      out,
    );
  }
}

/** A brushed bough entering the box at (fx, fy). T holds [x, y, depth] for each joint. */
export function bough(
  g: Pen,
  b: Box,
  fx: number,
  fy: number,
  a: number,
  k: number,
): { T: number[][]; s: number } {
  const T: number[][] = [];
  const s = Math.min(b.w, b.h);
  twig(g, b.x + b.w * fx, b.y + b.h * fy, a, s * 0.36, s * k, 3, T);
  return { T, s };
}

/** A curved tiled roof, in unit coordinates. */
export function roof(k: UnitSquare, x: number, y: number, w: number, h: number): void {
  k.l(
    [
      x - w * 0.6,
      y + h * 0.7,
      x - w * 0.4,
      y + h * 0.62,
      x,
      y - h * 0.1,
      x + w * 0.4,
      y + h * 0.62,
      x + w * 0.6,
      y + h * 0.7,
    ],
    3.4,
    { pf: 'even', a: 0.92 },
  );
  k.f(
    [
      x - w * 0.42,
      y + h * 0.6,
      x - w * 0.1,
      y + h * 0.1,
      x + w * 0.1,
      y + h * 0.1,
      x + w * 0.42,
      y + h * 0.6,
    ],
    0.45,
  );
  k.l(
    [
      x - w * 0.66,
      y + h * 0.56,
      x - w * 0.5,
      y + h * 0.74,
      x + w * 0.5,
      y + h * 0.74,
      x + w * 0.66,
      y + h * 0.56,
    ],
    2.4,
    { pf: 'even', a: 0.95 },
  );
}
