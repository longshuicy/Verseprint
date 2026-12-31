import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';
import { sway } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'lotus',
  label: '荷',
  group: '木',
  order: 7,
  chars: '荷莲藕芰菱蕖',
  phrases: ['芙蓉', '芙蕖', '菡萏'],
  tone: 'pink',
  slot: 'obj',
  slotOrder: 2,
  lead: 4,
  motion: sway(1),
  draw(g, b) {
    const k = g.sq(b);
    k.w(0.32, 0.66, 0.32, 0.15, 0.5);
    k.w(0.34, 0.64, 0.24, 0.1, 0.35, TONES.green);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      k.l([0.32, 0.65, 0.32 + Math.cos(a) * 0.24, 0.65 + Math.sin(a) * 0.1], 0.9, { a: 0.5 });
    }
    k.w(0.8, 0.82, 0.16, 0.07, 0.4);
    k.l([0.34, 0.7, 0.36, 0.84, 0.34, 1], 1.6, { a: 0.7 });
    k.l([0.64, 0.36, 0.62, 0.7, 0.66, 1], 1.5, { a: 0.75 });
    [
      [-0.16, -0.05, 0.06],
      [0.16, -0.05, 0.06],
      [-0.1, -0.17, 0.08],
      [0.1, -0.17, 0.08],
      [0, -0.24, 0.1],
      [-0.05, -0.13, 0.07],
      [0.05, -0.13, 0.07],
    ].forEach((p) => {
      const x = 0.64;
      const y = 0.37;
      k.l([x, y, x + p[0] * 0.85, y + p[1] * 0.5, x + p[0], y + p[1]], p[2] * 108, {
        pf: 'leaf',
        a: 0.52,
        c: g.P.acc,
      });
      k.l([x + p[0] * 0.8, y + p[1] * 0.7, x + p[0], y + p[1]], 1.3, { a: 0.8, c: g.P.acc });
    });
    [
      [0.06, 0.93, 0.3, 0.9, 0.52, 0.94],
      [0.56, 0.97, 0.74, 0.94, 0.98, 0.97],
    ].forEach((a) => {
      k.l(a, 1.1, { a: 0.5, dry: 0.3 });
    });
  },
});
