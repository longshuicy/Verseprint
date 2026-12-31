import { defineEffect } from '../engine/effect';
import { PI, TAU } from '../engine/math';

export default defineEffect({
  id: 'bridge',
  label: '桥',
  group: '器',
  order: 4,
  chars: '桥',
  phrases: ['鹊桥'],
  tone: 'jade',
  slot: 'obj',
  slotOrder: 6,
  draw(g, b) {
    const k = g.sq(b);
    k.l([0.02, 0.62, 0.24, 0.48, 0.5, 0.4, 0.76, 0.48, 0.98, 0.62], 5, { pf: 'even', a: 0.85, dry: 0.35 });
    k.l([0.04, 0.54, 0.25, 0.4, 0.5, 0.32, 0.75, 0.4, 0.96, 0.54], 1.6, { pf: 'even', a: 0.8 });
    for (let i = 0; i < 9; i++) {
      const u = 0.1 + i * 0.1;
      const d = Math.pow((u - 0.5) * 2, 2);
      k.l([u, 0.33 + d * 0.2, u, 0.42 + d * 0.19], 1.6, { pf: 'even' });
    }
    const p = k.p(0.5, 0.74);
    g.ell(p[0], p[1], k.s * 0.2, k.s * 0.23, k.s * 0.024, { from: PI, to: TAU, a: 0.9, pf: 'even' });
    g.ell(p[0], p[1] + 2, k.s * 0.2, k.s * 0.14, k.s * 0.012, { from: 0.1, to: PI - 0.1, a: 0.4, dry: 0.5 });
    k.w(0.16, 0.66, 0.15, 0.08, 0.3);
    k.w(0.84, 0.66, 0.15, 0.08, 0.3);
    [
      [0, 0.76, 0.28, 0.74],
      [0.72, 0.75, 1, 0.77],
      [0.14, 0.86, 0.5, 0.84, 0.9, 0.87],
      [0.3, 0.94, 0.7, 0.93],
    ].forEach((a) => {
      k.l(a, 1.5, { a: 0.6, dry: 0.3, c: g.P.acc });
    });
  },
});
