import { defineEffect } from '../engine/effect';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'wine',
  label: '酒',
  group: '器',
  order: 9,
  chars: '酒杯樽觞',
  tone: 'gold',
  slot: 'obj',
  slotOrder: 13,
  draw(g, b) {
    const k = g.sq(b);
    k.w(0.38, 0.6, 0.22, 0.24, 0.6);
    k.l(
      [0.32, 0.3, 0.3, 0.38, 0.16, 0.52, 0.2, 0.78, 0.38, 0.86, 0.56, 0.78, 0.6, 0.52, 0.46, 0.38, 0.44, 0.3],
      3,
      { pf: 'even', dry: 0.2 },
    );
    k.l([0.28, 0.28, 0.38, 0.26, 0.48, 0.28], 4.6, { pf: 'even', c: TONES.red, a: 0.85 });
    k.l([0.68, 0.68, 0.72, 0.8, 0.8, 0.84, 0.88, 0.8, 0.92, 0.68], 2.4, { pf: 'even' });
    const p = k.p(0.8, 0.68);
    g.ell(p[0], p[1], k.s * 0.12, k.s * 0.03, k.s * 0.014, { a: 0.85 });
    k.w(0.8, 0.685, 0.1, 0.022, 0.5, g.P.acc);
    k.l([0.08, 0.89, 0.5, 0.87, 0.96, 0.89], 1.8, { a: 0.5, dry: 0.5 });
  },
});
