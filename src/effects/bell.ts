import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';

export default defineEffect({
  id: 'bell',
  label: '钟',
  group: '器',
  order: 12,
  chars: '钟铃磬铎',
  phrases: ['晨钟', '暮鼓', '钟鼓'],
  tone: 'gold',
  slot: 'sky',
  slotOrder: 12,
  sound: 'bell',
  draw(g, b) {
    const k = g.sq(b);
    const p = k.p(0.5, 0.5);
    k.w(0.5, 0.5, 0.17, 0.2, 0.6);
    k.l([0.38, 0.28, 0.35, 0.5, 0.28, 0.72], 3, { pf: 'even' });
    k.l([0.62, 0.28, 0.65, 0.5, 0.72, 0.72], 3, { pf: 'even' });
    k.l([0.38, 0.28, 0.5, 0.22, 0.62, 0.28], 3, { pf: 'even' });
    k.l([0.26, 0.73, 0.5, 0.77, 0.74, 0.73], 4, { pf: 'even' });
    k.l([0.36, 0.46, 0.5, 0.48, 0.64, 0.46], 1.4);
    k.l([0.33, 0.58, 0.5, 0.6, 0.67, 0.58], 1.4);
    k.l([0.45, 0.22, 0.5, 0.14, 0.55, 0.22], 2.2);
    k.l([0.5, 0.16, 0.5, 0.02], 1.6, { pf: 'even' });
    for (let i = 0; i < 3; i++) {
      g.ell(p[0], p[1], k.s * (0.31 + i * 0.075), k.s * (0.34 + i * 0.07), k.s * 0.013, {
        from: -0.6,
        to: 0.6,
        a: 0.7 - i * 0.18,
        c: g.P.acc,
      });
      g.ell(p[0], p[1], k.s * (0.31 + i * 0.075), k.s * (0.34 + i * 0.07), k.s * 0.013, {
        from: PI - 0.6,
        to: PI + 0.6,
        a: 0.7 - i * 0.18,
        c: g.P.acc,
      });
    }
  },
});
