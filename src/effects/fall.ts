import { defineEffect } from '../engine/effect';

export default defineEffect({
  id: 'fall',
  label: '泉',
  group: '地',
  order: 4,
  chars: '泉瀑',
  phrases: ['瀑布', '飞流', '飞瀑', '飞湍'],
  tone: 'blue',
  slot: 'far',
  slotOrder: 1,
  sound: 'water',
  lead: 13,
  motion: (m, t, _h, push) => {
    m.x += Math.sin(t * 2 + m.y * 0.06) * 0.9 * push;
    m.y += Math.sin(t * 2.4 + m.phase) * 1.8 * push;
    m.a *= 0.8 + 0.2 * Math.sin(t * 3 + m.y * 0.08);
  },
  draw(g, b) {
    const k = g.sq(b);
    const R = g.R;
    k.w(0.2, 0.5, 0.26, 0.5, 0.3);
    k.w(0.82, 0.5, 0.24, 0.5, 0.3, g.P.acc);
    k.l([0.36, 0.02, 0.34, 0.3, 0.3, 0.55, 0.31, 0.86], 9, { dry: 0.55, a: 0.8, pf: 'even' });
    k.l([0.62, 0, 0.66, 0.28, 0.7, 0.6, 0.69, 0.86], 10, { dry: 0.55, a: 0.8, pf: 'even' });
    for (let i = 0; i < 9; i++) {
      const u = 0.4 + i * 0.026;
      const d = (i - 4) * 0.012;
      k.l([u, 0.06 + R() * 0.1, u + d * 0.4, 0.45, u + d, 0.72 + R() * 0.14], 1.1, {
        a: 0.45,
        dry: 0.5,
        c: g.P.acc,
      });
    }
    for (let i = 0; i < 5; i++) k.w(0.36 + i * 0.07, 0.9, 0.1, 0.05, 0.16, i % 2 ? g.P.acc : null);
    [
      [0.26, 0.94, 0.5, 0.9, 0.8, 0.95],
      [0.32, 0.99, 0.55, 0.96, 0.72, 0.99],
    ].forEach((a) => {
      k.l(a, 1.4, { a: 0.6 });
    });
  },
});
