import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';
import { sway } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'mum',
  label: '菊',
  group: '木',
  order: 6,
  chars: '菊',
  phrases: ['黄花'],
  tone: 'gold',
  slot: 'obj',
  slotOrder: 10,
  lead: 12,
  motion: sway(1),
  draw(g, b) {
    const k = g.sq(b);
    const G = TONES.green;
    k.l([0.46, 0.44, 0.5, 0.7, 0.46, 0.98], 1.8, { a: 0.8, c: G });
    [
      [0.48, 0.66, 0.68, 0.56, 0.84, 0.64],
      [0.48, 0.8, 0.3, 0.7, 0.14, 0.78],
      [0.48, 0.86, 0.64, 0.8, 0.74, 0.88],
    ].forEach((a) => {
      k.l(a, 9, { pf: 'leaf', a: 0.55, dry: 0.2, c: G });
    });
    [
      [0.45, 0.33, 0.25],
      [0.78, 0.3, 0.13],
    ].forEach((f) => {
      for (let r = 3; r > 0; r--)
        for (let i = 0; i < 9 + r * 4; i++) {
          const a = (i / (9 + r * 4)) * TAU + r;
          const l = ((f[2] * r) / 3) * (0.85 + 0.25 * g.R());
          k.l(
            [
              f[0] + Math.cos(a) * l * 0.15,
              f[1] + Math.sin(a) * l * 0.12,
              f[0] + Math.cos(a + 0.12) * l * 0.65,
              f[1] + Math.sin(a + 0.12) * l * 0.5,
              f[0] + Math.cos(a + 0.28) * l,
              f[1] + Math.sin(a + 0.28) * l * 0.82,
            ],
            f[2] * 13,
            { pf: 'leaf', a: 0.5 + 0.1 * (3 - r), c: g.P.acc },
          );
        }
      k.b(f[0], f[1], f[2] * 10, 0.5);
    });
    k.l([0.74, 0.42, 0.62, 0.56, 0.5, 0.7], 1.3, { a: 0.7, c: G });
  },
});
