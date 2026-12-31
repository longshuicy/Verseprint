import { defineEffect } from '../engine/effect';
import { clamp, smooth } from '../engine/math';

export default defineEffect({
  id: 'hair',
  label: '鬓雪',
  hint: '白发 霜鬓',
  group: '情',
  order: 8,
  phrases: [
    '双鬓雪',
    '满鬓霜',
    '鬓如霜',
    '鬓雪',
    '鬓霜',
    '鬓已星',
    '鬓星',
    '白发',
    '白头',
    '华发',
    '霜鬓',
    '衰鬓',
    '鬓毛',
    '鬓丝',
    '雪鬓',
  ],
  tone: 'silver',
  lead: 22,
  motion: (m, t, h, push) => {
    m.x += Math.sin(t * 1.1 + m.y * 0.012) * 4 * push * smooth(h * 0.35, h * 0.8, m.y);
  },
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < clamp(b.w / 9, 14, 26); i++) {
      const x = b.x + b.w * (0.2 + R() * 0.22);
      const l = 0.7 + R() * 0.3;
      g.path(
        (t) => {
          t *= l;
          return [
            x + b.w * (0.16 * Math.sin(t * 3.4 + i * 0.03) + 0.28 * t * t),
            b.y + b.h * (0.04 + 0.9 * t),
          ];
        },
        (b.h * 0.75) | 0,
        { r: 0.6, a: 0.85, fade: 0.8, c: i % 4 ? g.P.ink : g.P.acc },
      );
    }
  },
});
