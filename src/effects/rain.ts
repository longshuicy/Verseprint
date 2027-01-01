import { defineEffect } from '../engine/effect';
import { clamp, smooth, TAU } from '../engine/math';

export default defineEffect({
  id: 'rain',
  label: '雨',
  group: '天',
  order: 9,
  chars: '雨霖',
  phrases: ['潇潇', '梅雨', '朝雨'],
  tone: 'slate',
  slot: 'air',
  slotOrder: 2,
  sound: 'rain',
  lead: 7,
  motion: (m, t, h, push) => {
    if (m.y < h * 0.84) {
      const u = h * 0.8;
      const v = ((m.y + t * 210 * push) % u) - m.y;
      m.y += v;
      m.x += v * 0.1;
      m.a *= smooth(u, u * 0.86, m.y) * smooth(0, 30, m.y);
    } else m.a *= 0.55 + 0.45 * Math.sin(t * 2.4 + m.x * 0.05);
  },
  draw(g, b, ctx) {
    const R = g.R;
    const sl = ctx?.wind ? 0.42 : 0.1;
    const n = clamp((b.w * b.h) / 520, 34, 260);
    for (let i = 0; i < n; i++) {
      const x = b.x + R() * b.w;
      const y = b.y + R() * b.h * 0.72;
      const l = 14 + R() * 26;
      const c = R() < 0.3 ? g.P.acc : g.P.ink;
      g.path((t) => [x + sl * l * t, y + l * t], (l * 0.55) | 0, { r: 0.6, a: 0.25 + R() * 0.55, c });
    }
    for (let i = 0; i < 5; i++) {
      const x = b.x + (0.12 + 0.76 * R()) * b.w;
      const y = b.y + b.h * (0.84 + R() * 0.12);
      const r = 6 + R() * b.w * 0.07;
      for (let k = 1; k < 3; k++)
        g.path(
          (t) => [x + Math.cos(t * TAU) * r * k, y + Math.sin(t * TAU) * r * k * 0.24],
          (r * k * 2) | 0,
          { r: 0.5, a: 0.7 / k },
        );
    }
  },
});
