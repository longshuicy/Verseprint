import { defineEffect } from '../engine/effect';
import { clamp, smooth, TAU } from '../engine/math';
import { twinkle } from '../engine/motion';

export default defineEffect({
  id: 'frost',
  label: '霜',
  group: '天',
  order: 11,
  chars: '霜冰',
  tone: 'slate',
  slot: 'ground',
  slotOrder: 3,
  motion: twinkle,
  draw(g, b) {
    const R = g.R;
    const n = clamp((b.w * b.h) / 16, 700, 7000);
    for (let i = 0; i < n; i++) {
      const k = Math.pow(R(), 1.5);
      const sp = 0.75 + 0.25 * k;
      const x = b.x + b.w / 2 + (R() - 0.5) * b.w * 1.04 * sp;
      const fe = smooth(1, 0.55, Math.hypot((x - b.x - b.w / 2) / (b.w * 0.52), (k - 0.55) / 0.62));
      g.sp(
        x,
        b.y + b.h * (0.22 + 0.7 * k),
        0.35 + k * 0.6 * R(),
        (0.2 + R() * 0.6) * fe,
        R() < 0.35 ? g.P.acc : g.P.ink,
      );
    }
    for (let i = 0; i < 9; i++) {
      const k = R();
      const cx = b.x + b.w * (0.14 + 0.72 * R());
      const cy = b.y + b.h * (0.36 + 0.52 * k);
      const s = 5 + k * 7;
      for (let d = 0; d < 6; d++)
        for (let q = 0; q < 5; q++)
          g.dot(
            cx + (Math.cos((d * TAU) / 6) * s * q) / 4,
            cy + ((Math.sin((d * TAU) / 6) * s * q) / 4) * 0.5,
            0.55,
            0.9 - q * 0.08,
            g.P.acc,
          );
    }
  },
});
