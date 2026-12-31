import { defineEffect } from '../engine/effect';
import { flit } from '../engine/motion';

export default defineEffect({
  id: 'oriole',
  label: '莺',
  group: '生',
  order: 4,
  chars: '莺鹂雀鹃',
  tone: 'green',
  slot: 'wing',
  slotOrder: 4,
  motion: flit,
  draw(g, b) {
    const k = g.sq(b);
    k.l([0, 0.8, 0.3, 0.7, 0.62, 0.72, 1, 0.58], 3.4, { dry: 0.45, a: 0.9, pf: 'head' });
    [
      [0.72, 0.68, 0.84, 0.8, 0.86, 0.92],
      [0.3, 0.71, 0.22, 0.84, 0.24, 0.95],
      [0.86, 0.63, 0.94, 0.48, 0.92, 0.38],
    ].forEach((a) => {
      k.l(a, 6, { pf: 'leaf', a: 0.6, c: g.P.acc });
    });
    k.w(0.47, 0.5, 0.17, 0.12, 0.85, '#C79A2B', 0.5);
    k.l([0.36, 0.34, 0.5, 0.42, 0.6, 0.58, 0.66, 0.66], 9, { pf: 'leaf', a: 0.7, c: '#C79A2B' });
    k.w(0.35, 0.34, 0.085, 0.075, 0.9, '#C79A2B');
    k.l([0.42, 0.42, 0.56, 0.52, 0.72, 0.7], 6, { pf: 'leaf', a: 0.92, dry: 0.3 });
    k.l([0.6, 0.6, 0.7, 0.78, 0.74, 0.94], 4, { pf: 'head', a: 0.9, dry: 0.3 });
    k.l([0.28, 0.34, 0.2, 0.36], 2.4, { pf: 'head' });
    k.b(0.33, 0.325, 1.4, 1);
    k.l([0.44, 0.62, 0.45, 0.71], 1.2);
    k.l([0.5, 0.64, 0.5, 0.72], 1.2);
  },
});
