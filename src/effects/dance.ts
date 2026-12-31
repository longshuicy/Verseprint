import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';

export default defineEffect({
  id: 'dance',
  label: '舞',
  group: '情',
  order: 7,
  chars: '舞',
  phrases: ['霓裳', '翩跹', '胡旋'],
  tone: 'pink',
  slot: 'mind',
  slotOrder: 1,
  draw(g, b) {
    const k = g.sq(b);
    k.l([0.5, 0.4, 0.66, 0.2, 0.9, 0.26, 0.84, 0.46, 0.98, 0.56], 6.5, {
      a: 0.62,
      dry: 0.4,
      c: g.P.acc,
      pf: 'head',
    });
    k.l([0.47, 0.4, 0.3, 0.3, 0.12, 0.1, 0.02, 0.26, 0.14, 0.36], 6.5, {
      a: 0.62,
      dry: 0.4,
      c: g.P.acc,
      pf: 'head',
    });
    k.l([0.49, 0.34, 0.52, 0.5, 0.44, 0.64, 0.5, 0.8, 0.74, 0.92], 13, {
      pf(t) {
        return 0.3 + 0.8 * t * (1.3 - t * 0.7);
      },
      a: 0.6,
      dry: 0.45,
      c: g.P.acc,
    });
    k.l([0.48, 0.38, 0.46, 0.54, 0.4, 0.7, 0.34, 0.9, 0.2, 0.95], 9, {
      pf(t) {
        return 0.35 + 0.75 * Math.sin(PI * t);
      },
      a: 0.75,
      dry: 0.4,
    });
    k.b(0.5, 0.26, 5, 0.9);
    k.b(0.52, 0.2, 3.4, 0.95);
    k.l([0.52, 0.18, 0.6, 0.14], 1.1);
  },
});
