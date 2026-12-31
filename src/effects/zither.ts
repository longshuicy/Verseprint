import { defineEffect } from '../engine/effect';

export default defineEffect({
  id: 'zither',
  label: '琴',
  group: '器',
  order: 10,
  chars: '琴弦瑟筝',
  phrases: ['琵琶'],
  tone: 'violet',
  slot: 'obj',
  slotOrder: 12,
  draw(g, b) {
    const k = g.sq(b);
    k.f([0.06, 0.44, 0.3, 0.36, 0.7, 0.3, 0.94, 0.32, 0.96, 0.44, 0.7, 0.48, 0.3, 0.56, 0.08, 0.6], 0.5);
    k.l([0.04, 0.45, 0.3, 0.36, 0.7, 0.3, 0.95, 0.31], 2.6, { pf: 'even' });
    k.l([0.06, 0.61, 0.3, 0.56, 0.7, 0.48, 0.97, 0.45], 2.6, { pf: 'even' });
    k.l([0.04, 0.45, 0.05, 0.54, 0.06, 0.61], 3);
    k.l([0.95, 0.31, 0.97, 0.38, 0.97, 0.45], 3);
    g.cut((q) => {
      q.lineWidth = Math.max(0.8, k.s * 0.006);
      q.strokeStyle = '#000';
      for (let i = 0; i < 6; i++) {
        const a = k.p(0.07, 0.475 + i * 0.021);
        const c = k.p(0.95, 0.335 + i * 0.019);
        q.beginPath();
        q.moveTo(a[0], a[1]);
        q.lineTo(c[0], c[1]);
        q.stroke();
      }
    });
    [
      [0.24, 0.74, 0.4, 0.68, 0.6, 0.76, 0.8, 0.68],
      [0.16, 0.84, 0.36, 0.78, 0.6, 0.86, 0.9, 0.78],
      [0.3, 0.2, 0.48, 0.14, 0.64, 0.2, 0.82, 0.12],
    ].forEach((a, i) => {
      k.l(a, 2.2, { a: 0.6 - i * 0.1, dry: 0.3, c: g.P.acc });
    });
  },
});
