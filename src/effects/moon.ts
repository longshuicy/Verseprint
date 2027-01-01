import { defineEffect } from '../engine/effect';
import { clamp, smooth, TAU } from '../engine/math';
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
  /** A crescent, so it never reads as the sun: firm edges, a stippled body and a breath of earthshine. */
  draw(g, b) {
    const R = g.R;
    const r = Math.min(b.w, b.h) * 0.36;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    // A smaller disc, up and to the left, hides the rest of the moon. In radii.
    const du = 0.31;
    const dv = 0.16;
    const hidden = 0.9;
    // The middle of the lit side.
    const facing = 0.476;
    g.path(
      (t) => {
        const a = facing + (t * 2 - 1) * 2.02;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      },
      r * 2.5,
      { r: 0.8, a: 0.95 },
    );
    g.path(
      (t) => {
        const a = facing + (t * 2 - 1) * 1.64;
        return [cx + (Math.cos(a) * hidden - du) * r, cy + (Math.sin(a) * hidden - dv) * r];
      },
      r * 1.8,
      { r: 0.6, a: 0.8 },
    );
    const n = clamp(r * r * 1.1, 3000, 16000) | 0;
    for (let i = 0; i < n; i++) {
      const a = R() * TAU;
      const k = Math.sqrt(R()) * 0.97;
      const u = Math.cos(a) * k;
      const v = Math.sin(a) * k;
      const lit = Math.hypot(u + du, v + dv) - hidden;
      if (lit < 0) {
        if (i % 24 === 0) g.sp(cx + u * r, cy + v * r, 0.4, 0.28, g.P.acc);
        continue;
      }
      g.sp(
        cx + u * r,
        cy + v * r,
        0.45 + R() * 0.4,
        0.5 + 0.45 * smooth(0, 0.3, lit),
        R() < 0.4 ? g.P.acc : g.P.ink,
      );
    }
  },
});
