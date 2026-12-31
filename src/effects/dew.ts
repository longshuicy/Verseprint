import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';
import { twinkle } from '../engine/motion';

export default defineEffect({
  id: 'dew',
  label: '露',
  group: '天',
  order: 12,
  chars: '露',
  tone: 'slate',
  slot: 'ground',
  slotOrder: 6,
  motion: twinkle,
  draw(g, b) {
    const k = g.sq(b);
    [
      [0.2, 0.95, 0.28, 0.5, 0.55, 0.22],
      [0.3, 0.95, 0.42, 0.6, 0.8, 0.44],
      [0.24, 0.95, 0.16, 0.6, 0.04, 0.4],
    ].forEach((a) => {
      k.l(a, 4.5, { pf: 'leaf', c: g.P.acc, a: 0.75 });
    });
    [
      [0.55, 0.29],
      [0.79, 0.52],
      [0.06, 0.47],
      [0.42, 0.67],
    ].forEach((d, i) => {
      const p = k.p(d[0], d[1]);
      const r = k.s * (0.05 + 0.012 * (i % 2));
      g.cut((q) => {
        q.beginPath();
        q.arc(p[0], p[1], r, 0, TAU);
        q.fill();
      });
      g.wash(p[0] + r * 0.2, p[1] + r * 0.4, r * 0.8, r * 0.5, 0.3, g.P.acc);
      g.ell(p[0], p[1], r, r * 1.05, 1.6, { a: 0.85 });
    });
  },
});
