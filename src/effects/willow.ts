import { defineEffect } from '../engine/effect';
import { clamp, smooth } from '../engine/math';

export default defineEffect({
  id: 'willow',
  label: '柳',
  group: '木',
  order: 8,
  chars: '柳杨絮',
  phrases: ['柳絮', '飞絮'],
  tone: 'green',
  slot: 'sky',
  slotOrder: 4,
  sound: 'wind',
  lead: 9,
  motion: (m, t, h, push) => {
    m.x += Math.sin(t * 0.8 + m.x * 0.008) * 11 * push * smooth(h * 0.08, h * 0.5, m.y);
  },
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < clamp(b.w / 14, 9, 26); i++) {
      const x = b.x + (0.08 + 0.8 * R()) * b.w;
      const y = b.y + R() * b.h * 0.1;
      const l = b.h * (0.4 + 0.5 * R());
      const s = b.w * (0.05 + 0.1 * R());
      function f(t: number) {
        return [x + s * Math.sin(t * 2.2) * t, y + l * t];
      }
      g.path(f, (l * 0.8) | 0, { r: 0.5, a: 0.7 });
      for (let t = 0.15; t < 1; t += 14 / l) {
        let p = f(t);
        let sd = R() < 0.5 ? -1 : 1;
        g.path((u) => [p[0] + sd * 8 * u, p[1] + 12 * u], 7, {
          r: 0.85,
          a: 0.8,
          c: R() < 0.7 ? g.P.acc : null,
          taper: 0.6,
        });
      }
    }
  },
});
