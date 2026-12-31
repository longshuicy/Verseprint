import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';
import { sway } from '../engine/motion';

export default defineEffect({
  id: 'orchid',
  label: '兰',
  group: '木',
  order: 4,
  chars: '兰蕙',
  tone: 'green',
  slot: 'obj',
  slotOrder: 11,
  motion: sway(1),
  draw(g, b) {
    const k = g.sq(b);
    const G = null;
    [
      [0.44, 0.96, 0.3, 0.5, 0.02, 0.4],
      [0.46, 0.96, 0.4, 0.4, 0.3, 0.06],
      [0.48, 0.96, 0.56, 0.46, 0.9, 0.26],
      [0.5, 0.96, 0.7, 0.66, 0.98, 0.72],
      [0.45, 0.96, 0.26, 0.74, 0.06, 0.78],
      [0.49, 0.96, 0.5, 0.5, 0.66, 0.1],
    ].forEach((a, i) => {
      k.l(a, i % 2 ? 3.6 : 4.6, {
        pf(t) {
          return (
            0.35 +
            0.65 * Math.sin(PI * Math.pow(t, 0.7)) * (t > 0.55 && t < 0.62 ? 0.55 : 1) * (1 - Math.pow(t, 6))
          );
        },
        a: 0.88,
        dry: 0.2,
        c: G,
      });
    });
    [
      [0.36, 0.3],
      [0.7, 0.42],
      [0.54, 0.62],
    ].forEach((f) => {
      k.l([0.47, 0.92, (0.47 + f[0]) / 2 + 0.03, 0.6 + 0.2 * f[1], f[0], f[1]], 1, { a: 0.6, c: g.P.acc });
      [-2.6, -1.9, -1.1, -0.4, 1.3].forEach((a) => {
        const p = [
          f[0],
          f[1],
          f[0] + Math.cos(a) * 0.06,
          f[1] + Math.sin(a) * 0.06 - 0.01,
          f[0] + Math.cos(a) * 0.12,
          f[1] + Math.sin(a) * 0.1,
        ];
        k.l(p, 3.6, { pf: 'leaf', a: 0.7, c: g.P.acc });
      });
      k.b(f[0], f[1], 1.1, 0.9);
    });
  },
});
