import { defineEffect } from '../engine/effect';
import { clamp, PI, smooth, TAU } from '../engine/math';

export default defineEffect({
  id: 'leaf',
  label: '叶',
  group: '木',
  order: 12,
  chars: '叶枫桐梧蕉',
  phrases: ['落叶', '红叶', '霜叶', '黄叶', '落木', '木落'],
  tone: 'red',
  slot: 'air',
  slotOrder: 3,
  lead: 18,
  motion: (m, t, h, push) => {
    m.y = (m.y + t * 13 * push) % h;
    m.x += Math.sin(t * 0.8 + m.y * 0.012) * 16;
    m.a *= smooth(h, h * 0.9, m.y) * smooth(0, 40, m.y);
  },
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < clamp((b.w * b.h) / 1700, 11, 34); i++) {
      const x = b.x + R() * b.w;
      const y = b.y + R() * b.h;
      const a = R() * TAU;
      const s = 7 + R() * 10;
      for (let k = 0; k < s * 11; k++) {
        const t = R();
        const v = (R() - 0.5) * 2 * Math.sin(PI * Math.pow(t, 0.8)) * s * 0.38;
        const u = (t - 0.5) * s * 2;
        if (Math.abs(v) < 0.5) continue;
        g.sp(
          x + Math.cos(a) * u - Math.sin(a) * v,
          y + Math.sin(a) * u + Math.cos(a) * v,
          0.5,
          0.35 + R() * 0.5,
          i % 3 ? g.P.acc : g.P.ink,
        );
      }
      g.path((t) => [x - Math.cos(a) * s * (1 + t * 0.5), y - Math.sin(a) * s * (1 + t * 0.5)], 6, {
        r: 0.5,
      });
    }
  },
});
