import { defineEffect } from '../engine/effect';
import { smooth } from '../engine/math';

export default defineEffect({
  id: 'mountain',
  label: '山',
  group: '地',
  order: 1,
  chars: '山峰岭岳峦嶂崖壑峡岫巅冈',
  phrases: ['终南', '崔嵬'],
  tone: 'jade',
  slot: 'far',
  slotOrder: 2,
  lead: 14,
  draw(g, b) {
    const R = g.R;
    const L: ((x: number) => number)[] = [];
    const K = 4;
    for (let k = 0; k < K; k++) {
      const p1 = R() * 9;
      const p2 = R() * 9;
      const base = 0.24 + k * 0.17;
      L.push(
        (x) =>
          b.y +
          b.h *
            (base +
              0.05 -
              0.17 * (1 - k * 0.16) * Math.pow(Math.abs(Math.sin(x * (3.1 + k * 0.8) + p1)), 1.35) -
              0.035 * Math.sin(x * 13 + p2) -
              0.012 * Math.sin(x * 37 + p1)),
      );
    }
    for (let k = 0; k < K; k++) {
      const n = b.w * (15 + b.h / 40);
      for (let i = 0; i < n; i++) {
        const x = R();
        const y = L[k](x);
        const d = Math.pow(R(), 3);
        const Y = y + d * b.h * 0.26;
        if (k < K - 1 && Y > L[k + 1](x) - 3) continue;
        const ed = smooth(0, 0.12, x) * smooth(1, 0.88, x);
        g.sp(b.x + x * b.w, Y, 0.4 + R() * 0.45, (0.3 + 0.18 * k) * (1.15 - d) * ed, k == 1 ? g.P.acc : null);
      }
    }
  },
});
