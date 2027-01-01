import { defineEffect } from '../engine/effect';
import { clamp, PI, TAU, type Point } from '../engine/math';
import { drift } from '../engine/motion';

/** Place across the bundle, where along it the thread leaves, size of its curl (0 for none), weight. */
type Thread = [across: number, leaves: number, curl: number, weight: number];

const TRAILING: Thread[] = [
  [-0.5, 0.36, 0.13, 1],
  [0.5, 0.98, 0, 1],
  [-0.34, 0.9, 0, 0.75],
  [0.32, 0.7, 0.17, 0.95],
  [-0.18, 0.97, 0.13, 1],
  [0.16, 0.84, 0, 0.7],
  [0, 1, 0, 0.8],
];
const RISING: Thread[] = [
  [-0.5, 0.5, 0.1, 1],
  [0.5, 0.98, 0, 1],
  [-0.36, 0.93, 0, 0.75],
  [0.34, 0.74, 0.13, 0.95],
  [-0.2, 0.84, 0.15, 1],
  [0.2, 0.88, 0, 0.7],
  [-0.06, 1, 0, 0.85],
  [0.08, 0.8, 0, 0.6],
];

export default defineEffect({
  id: 'smoke',
  label: '烟',
  group: '天',
  order: 7,
  chars: '烟雾霭岚',
  phrases: ['氤氲'],
  tone: 'slate',
  slot: 'air',
  slotOrder: 5,
  lead: 25,
  motion: drift,
  /** As in Chinese line painting: long threads rise together, part and roll into curls. The paper between them is the smoke. */
  draw(g, b) {
    const R = g.R;
    // In a wide box the smoke trails sideways instead of rising.
    const flat = b.w > b.h * 1.5;
    const length = flat ? b.w * 0.84 : b.h * 0.86;
    const X = flat ? b.h : Math.min(b.w, b.h);
    const steps = Math.round(length / 1.2);

    /** `u` along the smoke, 0..1; `v` across it, in px. */
    const at = (u: number, v: number): Point =>
      flat
        ? [b.x + b.w * 0.04 + u * length, b.y + b.h * 0.56 - v]
        : [b.x + b.w * 0.5 + v, b.y + b.h * 0.98 - u * length];
    const spine = (t: number) =>
      flat
        ? X * 0.2 * Math.sin(t * 9.5 + 0.4) * Math.pow(t, 0.6)
        : X * 0.25 * Math.sin(t * 8.6) * Math.pow(t, 0.55) * (1.05 - 0.35 * t);
    /** Width of the bundle. It changes sign where the bundle turns over like a ribbon. */
    const spread = (t: number) =>
      flat
        ? X * (0.015 + 0.34 * Math.pow(t, 0.8) * Math.cos(t * 7 + 0.5))
        : X * (0.012 + 0.4 * Math.pow(t, 0.75) * Math.cos(t * 6.6 + 0.9));

    // Pale ink gathers on one side of the ribbon.
    for (let i = 0; i < ((length * X) / (g.Z * g.Z)) * 0.05; i++) {
      const t = Math.pow(R(), 0.8);
      const v = 0.5 - Math.pow(R(), 2.2) * 0.8;
      const [x, y] = at(t, spine(t) + v * spread(t));
      g.sp(x, y, 0.36 + R() * 0.12, 0.55 * (1 - 0.5 * t), R() < 0.5 ? g.P.acc : null);
    }

    let threads = flat ? TRAILING : RISING;
    // Fewer threads when small, so they stay apart.
    if (X < 170) threads = threads.filter((_, i) => i !== 2 && i !== 5 && i !== 7);
    threads.forEach(([across, leaves, curl, weight], i) => {
      const p: Point[] = [];
      const n = Math.round(leaves * steps);
      for (let k = 0; k <= n; k++) p.push(at(k / steps, spine(k / steps) + across * spread(k / steps)));
      const side = across < 0 ? -1 : 1;
      if (curl) {
        let [x, y] = p[n];
        let heading = Math.atan2(y - p[n - 1][1], x - p[n - 1][0]);
        const end = TAU * 1.2;
        const step = 1.6;
        for (let turn = 0; turn < end;) {
          const r = X * curl * (1.5 - 1.3 * Math.pow(turn / end, 0.55));
          turn += step / r;
          heading += (side * step) / r;
          x += Math.cos(heading) * step;
          y += Math.sin(heading) * step;
          p.push([x, y]);
        }
      }

      const d = [0];
      for (let k = 1; k < p.length; k++)
        d.push(d[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
      const total = d[d.length - 1];
      for (let s = 0, j = 0; s < total;) {
        while (d[j] < s) j++;
        const f = s / total;
        const w = weight * (0.42 + 0.5 * Math.pow(Math.sin(PI * clamp(f * 0.92 + 0.06, 0, 1)), 0.8));
        g.dot(p[j][0], p[j][1], w, 0.95 - 0.25 * f, i % 3 === 1 ? g.P.acc : g.P.ink);
        s += Math.max(w, 0.5) * g.Z * 2.5;
      }

      // A breath of pale ink on the inner side of each curl.
      if (!curl) return;
      for (let k = 0; k < (X * 1.1) / g.Z; k++) {
        const m = (n + (p.length - n) * 0.5 * R()) | 0;
        const [x, y] = p[m];
        const [x2, y2] = p[Math.min(p.length - 1, m + 2)];
        const l = Math.hypot(x2 - x, y2 - y) || 1;
        const o = X * 0.05 * Math.pow(R(), 1.5) + g.Z * 1.6;
        g.sp(x - ((side * (y2 - y)) / l) * o, y + ((side * (x2 - x)) / l) * o, 0.36, 0.5, g.P.acc);
      }
    });
  },
});
