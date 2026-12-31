import { defineEffect, type Box } from '../engine/effect';
import { clamp, PI, smooth, type Point } from '../engine/math';
import { drift } from '../engine/motion';
import type { Pen } from '../engine/pen';

/** `linked` joins some of the dots with lines, like nodes in a network. */
export function drawCloud(g: Pen, b: Box, linked: boolean): void {
  const R = g.R;
  const C: number[][] = [];
  let pts: Point[] = [];
  const m = b.w > 320 ? 29 : 17;
  for (let i = 0; i < m; i++) {
    const t = ((i * 7) % m) / (m - 1);
    const e = Math.sin(PI * (0.08 + 0.84 * t));
    const row = i / m;
    C.push([
      b.x + b.w * (0.12 + 0.76 * t),
      b.y + b.h * (0.62 - 0.2 * e * (1 - row) + 0.06 * row),
      Math.min(b.h * 0.25, b.w * (m > 17 ? 0.085 : 0.115)) *
        (0.38 + 0.72 * e * (1 - 0.35 * row)) *
        (0.8 + 0.4 * R()),
    ]);
  }
  const n = clamp((b.w * b.h) / 7, 2400, 21000);
  for (let i = 0; i < n; i++) {
    const z = (R() * m) | 0;
    const c = C[z];
    const a = -PI * (R() * 1.3 - 0.15);
    const k = Math.pow(R(), 2.8);
    const x = c[0] + Math.cos(a) * c[2] * (1 - k * 0.75);
    const y = c[1] + Math.sin(a) * c[2] * (1 - k * 0.75);
    let hid = false;
    for (let j = z + 1; j < m; j++)
      if (Math.hypot(x - C[j][0], y - C[j][1]) < C[j][2]) {
        hid = true;
        break;
      }
    if (hid) continue;
    const low = smooth(c[1] + c[2] * 0.3, c[1] - c[2] * 0.45, y);
    g.sp(x, y, 0.38 + R() * 0.5, (0.9 - k * 0.72) * low, R() < 0.2 ? g.P.acc : null);
    if (R() < 0.035) pts.push([x, y]);
  }
  for (let i = 0; i < 4; i++) {
    const l = 0.5 + 0.3 * R();
    const o = (1 - l) * R();
    g.path(
      (t) => [b.x + b.w * (o + l * t), b.y + b.h * (0.72 + i * 0.055) + Math.sin(t * 6 + i * 2) * 2.4],
      (b.w * 0.5) | 0,
      { r: 0.5, a: 0.5 - i * 0.09, j: 1.5 },
    );
  }
  if (linked) {
    pts = pts.sort(() => R() - 0.5).slice(0, 30);
    pts.forEach((p, i) => {
      g.dot(p[0], p[1], 1.15, 0.95, g.P.acc);
      pts.slice(i + 1).forEach((q) => {
        const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (d < b.w * 0.13) {
          g.line(p, q, 0.5, g.P.acc);
        }
      });
    });
  }
}

export default defineEffect({
  id: 'cloud',
  label: '云',
  group: '天',
  order: 5,
  chars: '云',
  tone: 'slate',
  slot: 'sky',
  slotOrder: 11,
  lead: 24,
  motion: drift,
  draw(g, b) {
    drawCloud(g, b, false);
  },
});
