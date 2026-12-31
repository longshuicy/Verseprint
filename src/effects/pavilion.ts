import { defineEffect } from '../engine/effect';
import { TONES } from '../engine/palette';
import { roof } from '../engine/shapes';

export default defineEffect({
  id: 'pavilion',
  label: '亭',
  group: '器',
  order: 2,
  chars: '亭榭',
  phrases: ['兰亭'],
  tone: 'silver',
  slot: 'obj',
  slotOrder: 7,
  draw(g, b) {
    const k = g.sq(b);
    k.w(0.5, 0.86, 0.46, 0.08, 0.28, TONES.jade);
    roof(k, 0.5, 0.22, 0.66, 0.24);
    k.b(0.5, 0.17, 2.6, 0.95);
    [-0.24, -0.1, 0.1, 0.24].forEach((u) => {
      k.l([0.5 + u, 0.4, 0.5 + u, 0.78], 2.2, { pf: 'even', a: 0.88 });
    });
    k.l([0.24, 0.66, 0.5, 0.655, 0.76, 0.66], 1.3, { pf: 'even' });
    k.l([0.2, 0.79, 0.5, 0.785, 0.8, 0.79], 3, { pf: 'even', dry: 0.3 });
    k.l([0.12, 0.87, 0.4, 0.84, 0.86, 0.88], 2.2, { a: 0.5, dry: 0.6 });
  },
});
