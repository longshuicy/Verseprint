import { defineEffect } from '../engine/effect';
import { clamp, TAU } from '../engine/math';
import { glow } from '../engine/motion';

export default defineEffect({
  id: 'moon',
  label: '月',
  group: '天',
  order: 1,
  chars: '月蟾',
  phrases: [
    '嫦娥',
    '姮娥',
    '素娥',
    '冰轮',
    '玉轮',
    '桂魄',
    '玉兔',
    '白玉盘',
    '共婵娟',
    '弦月',
    '上弦月',
    '下弦月',
    '清辉',
    '广寒宫',
  ],
  tone: 'gold',
  slot: 'sky',
  slotOrder: 1,
  lead: 2,
  motion: glow,
  draw(g, b) {
    const R = g.R;
    const r = Math.min(b.w, b.h) * 0.36;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const n = clamp(r * r * 0.55, 900, 9000) | 0;
    g.path((t) => [cx + Math.cos(t * TAU) * r, cy + Math.sin(t * TAU) * r], (r * 3.7) | 0, {
      r: 0.8,
      a: 0.95,
      c: null,
    });
    for (let i = 0; i < n; i++) {
      const a = R() * TAU;
      const k = i % 5 ? Math.pow(R(), 2.6) * 0.62 : 1 - Math.sqrt(R());
      const low = 0.75 + 0.25 * Math.sin(a);
      g.sp(
        cx + Math.cos(a) * r * (1 - k),
        cy + Math.sin(a) * r * (1 - k),
        0.45 + R() * 0.55,
        Math.max(0.28, 0.9 - k) * low,
        R() < 0.3 ? g.P.acc : g.P.ink,
      );
    }
    for (let i = 0; i < n * 0.16; i++) {
      const a = R() * TAU;
      const k = Math.pow(R(), 2.2);
      g.sp(
        cx + Math.cos(a) * r * (1.01 + k * 0.4),
        cy + Math.sin(a) * r * (1.01 + k * 0.4),
        0.4 + R() * 0.4,
        0.55 * (1 - k),
      );
    }
  },
});
