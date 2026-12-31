import { defineEffect } from '../engine/effect';
import { clamp, TAU } from '../engine/math';
import { twinkle } from '../engine/motion';

export default defineEffect({
  id: 'star',
  label: '星',
  group: '天',
  order: 3,
  chars: '星斗',
  phrases: [
    '银河',
    '星汉',
    '河汉',
    '天河',
    '北斗',
    '星河',
    '银汉',
    '天汉',
    '云汉',
    '牵牛',
    '织女',
    '牛郎',
    '参商',
    '长庚',
    '北辰',
  ],
  tone: 'gold',
  lead: 1,
  motion: twinkle,
  draw(g, b) {
    const R = g.R;
    const n = clamp((b.w * b.h) / 600, 34, 260);
    for (let i = 0; i < n; i++) {
      const m = Math.pow(R(), 7);
      g.dot(
        b.x + R() * b.w,
        b.y + Math.pow(R(), 1.2) * b.h,
        0.4 + m * 2,
        0.35 + R() * 0.6,
        R() < 0.3 ? g.P.acc : g.P.ink,
      );
    }
    for (let i = 0; i < 6; i++) {
      const x = b.x + (0.08 + 0.84 * R()) * b.w;
      const y = b.y + (0.08 + 0.74 * R()) * b.h;
      const s = 5 + R() * 7;
      g.dot(x, y, 1.7, 1, g.P.acc);
      for (let d = 0; d < 4; d++)
        for (let k = 1; k < 7; k++)
          g.dot(
            x + (Math.cos((d * TAU) / 4) * s * k) / 6,
            y + (Math.sin((d * TAU) / 4) * s * k) / 6,
            0.9 * (1 - k / 8),
            0.9 - k * 0.12,
            g.P.acc,
          );
    }
  },
});
