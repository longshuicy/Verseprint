import { defineEffect } from '../engine/effect';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'sword',
  label: '剑',
  group: '器',
  order: 13,
  chars: '剑刀劒戈戟刃',
  phrases: ['匕首', '吴钩', '龙泉'],
  tone: 'slate',
  slot: 'obj',
  slotOrder: 14,
  draw(g, b) {
    const k = g.sq(b);
    k.l([0.26, 0.76, 0.6, 0.4, 0.94, 0.06], 5, {
      pf(t) {
        return t > 0.9 ? (1 - t) * 10 : 1;
      },
      a: 0.82,
      dry: 0.45,
    });
    g.cut((q) => {
      const a = k.p(0.3, 0.72);
      const c = k.p(0.86, 0.14);
      q.lineWidth = Math.max(0.8, k.s * 0.008);
      q.strokeStyle = '#000';
      q.beginPath();
      q.moveTo(a[0], a[1]);
      q.lineTo(c[0], c[1]);
      q.stroke();
    });
    k.l([0.17, 0.7, 0.25, 0.76, 0.32, 0.85], 4.4, { a: 0.95 });
    k.l([0.24, 0.78, 0.16, 0.86, 0.1, 0.92], 4.6, { pf: 'even', a: 0.95 });
    k.b(0.085, 0.935, 3, 0.95);
    k.l([0.08, 0.94, 0.16, 1, 0.28, 0.96, 0.36, 1], 2.2, { c: TONES.red, a: 0.85 });
    k.l([0.46, 0.84, 0.7, 0.6, 0.9, 0.42], 1.6, { a: 0.4, dry: 0.7, c: g.P.acc });
  },
});
