import { defineEffect } from '../engine/effect';
import { bob } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'crane',
  label: '鹤',
  group: '生',
  order: 3,
  chars: '鹤鹭鸥',
  tone: 'slate',
  slot: 'obj',
  slotOrder: 4,
  motion: bob(0.4),
  draw(g, b) {
    const k = g.sq(b);
    k.w(0.45, 0.52, 0.2, 0.1, 0.2);
    k.l([0.24, 0.52, 0.4, 0.42, 0.6, 0.46, 0.66, 0.54, 0.5, 0.62, 0.32, 0.6, 0.22, 0.54], 1.6, {
      a: 0.75,
      pf: 'even',
    });
    k.l([0.62, 0.48, 0.74, 0.42, 0.68, 0.28, 0.72, 0.14], 4.6, {
      a: 0.92,
      pf(t) {
        return 1.1 - 0.55 * t;
      },
      dry: 0.15,
    });
    k.l([0.72, 0.15, 0.8, 0.15, 0.93, 0.2], 1.5, { pf: 'head' });
    k.b(0.725, 0.115, 2.3, 0.95, TONES.red);
    [
      [0.36, 0.5, 0.24, 0.58, 0.08, 0.6],
      [0.36, 0.54, 0.24, 0.63, 0.12, 0.7],
      [0.4, 0.56, 0.3, 0.66, 0.2, 0.74],
    ].forEach((a) => {
      k.l(a, 6, { pf: 'leaf', a: 0.9, dry: 0.4 });
    });
    k.l([0.46, 0.6, 0.47, 0.78, 0.45, 0.97], 1.5, { pf: 'even' });
    k.l([0.52, 0.6, 0.56, 0.76, 0.47, 0.82], 1.4, { pf: 'even' });
    k.l([0.45, 0.97, 0.56, 0.97], 1.4);
    for (let i = 0; i < 4; i++) k.l([0.34 + i * 0.06, 0.47, 0.4 + i * 0.05, 0.54], 1, { a: 0.45 });
  },
});
