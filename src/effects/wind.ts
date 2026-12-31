import { defineEffect } from '../engine/effect';
import { clamp } from '../engine/math';

export default defineEffect({
  id: 'wind',
  label: '风',
  group: '天',
  order: 8,
  chars: '风吹拂飘飙飚飏',
  tone: 'jade',
  slot: 'air',
  slotOrder: 4,
  sound: 'wind',
  lead: 26,
  motion: (m, t, _h, push) => {
    m.x += Math.sin(t * 0.9 + m.y * 0.02) * 16 * push;
    m.y += Math.sin(t * 1.3 + m.x * 0.01) * 3;
  },
  draw(g, b) {
    const R = g.R;
    const n = clamp(b.h / 8, 11, 30);
    for (let i = 0; i < n; i++) {
      const x = b.x + R() * b.w * 0.5;
      const y = b.y + (0.08 + 0.84 * R()) * b.h;
      const l = b.w * (0.25 + 0.3 * R());
      const ph = y * 0.03;
      const c = R() < 0.3 ? g.P.acc : g.P.ink;
      const curl = R() < 0.2;
      g.path(
        (t) => {
          let X = x + l * t;
          let Y = y + Math.sin((X * 6) / b.w + ph) * b.h * 0.09;
          if (curl && t > 0.8) {
            const u = (t - 0.8) * 5 * 5;
            X = x + l * 0.8 + Math.sin(u) * 9 * (1.2 - t);
            Y += -9 + Math.cos(u) * 9 * (1.4 - t);
          }
          return [X, Y];
        },
        (l * 0.5) | 0,
        { r: 0.75, a: 0.3 + R() * 0.5, c, j: 0.8 },
      );
    }
  },
});
