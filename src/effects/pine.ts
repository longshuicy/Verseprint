import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';
import { sway } from '../engine/motion';
import { bough } from '../engine/shapes';

export default defineEffect({
  id: 'pine',
  label: '松',
  group: '木',
  order: 9,
  chars: '松柏',
  tone: 'jade',
  slot: 'sky',
  slotOrder: 3,
  sound: 'wind',
  lead: 10,
  motion: sway(0.6),
  draw(g, b) {
    const q = bough(g, b, 0.02, 0.3, 0.28, 0.1);
    const s = q.s;
    q.T.forEach((t) => {
      if (t[2] > 2) return;
      const n = 15;
      g.wash(t[0], t[1] - s * 0.02, s * 0.1, s * 0.05, 0.22, g.P.acc);
      for (let i = 0; i < n; i++) {
        const a = -PI * (0.04 + (0.92 * i) / (n - 1));
        const l = s * (0.085 + 0.03 * g.R());
        g.br(
          [
            [t[0], t[1]],
            [t[0] + Math.cos(a) * l, t[1] + Math.sin(a) * l * 0.8],
          ],
          Math.max(1, s * 0.008),
          { a: 0.8, pf: 'head', c: i % 3 ? null : g.P.acc },
        );
      }
    });
  },
});
