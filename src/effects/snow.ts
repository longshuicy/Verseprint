import { defineEffect } from '../engine/effect';
import { clamp, smooth } from '../engine/math';

export default defineEffect({
  id: 'snow',
  label: '雪',
  group: '天',
  order: 10,
  chars: '雪霰',
  phrases: ['雪花'],
  tone: 'slate',
  slot: 'air',
  slotOrder: 1,
  lead: 6,
  motion: (m, t, h, push) => {
    // Settled snow is stipple and stays put; flakes fall.
    if (m.dot.s) return;
    const u = h * 0.86;
    m.y = (m.y + t * (12 + 14 * m.dot.p) * push) % u;
    m.x += Math.sin(t * 0.7 + m.phase) * 9;
    m.a *= smooth(u, u * 0.9, m.y);
  },
  draw(g, b, ctx) {
    const R = g.R;
    const n = clamp((b.w * b.h) / 360, 60, 520);
    for (let i = 0; i < n; i++) {
      const s = Math.pow(R(), 4);
      g.dot(
        b.x + R() * b.w,
        b.y + R() * b.h * 0.84,
        0.55 + s * 1.7,
        0.3 + R() * 0.5,
        R() < 0.4 ? g.P.acc : null,
      );
    }
    if (!ctx?.overWater)
      for (let i = 0; i < b.w * 7; i++) {
        const x = R();
        const h = 0.84 + 0.05 * Math.sin(x * 5 + 1) + 0.02 * Math.sin(x * 14);
        const k = Math.pow(R(), 2.6);
        g.sp(b.x + x * b.w, b.y + b.h * (h + k * 0.15), 0.45 + R() * 0.4, 0.75 * (1 - k));
      }
  },
});
