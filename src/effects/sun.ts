import { defineEffect } from '../engine/effect';
import { clamp, smooth, TAU } from '../engine/math';
import { glow } from '../engine/motion';

export default defineEffect({
  id: 'sun',
  label: '日',
  group: '天',
  order: 2,
  chars: '日朝阳晖曦旭',
  phrases: [
    '夕阳',
    '斜阳',
    '残阳',
    '朝阳',
    '落日',
    '白日',
    '红日',
    '日暮',
    '残照',
    '斜照',
    '晚照',
    '落照',
    '夕照',
    '返照',
    '返景',
    '曙光',
    '曙色',
    '金乌',
  ],
  tone: 'red',
  slot: 'sky',
  slotOrder: 6,
  lead: 16,
  motion: glow,
  draw(g, b) {
    const R = g.R;
    const r = Math.min(b.w, b.h) * 0.3;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h * 0.58;
    const n = clamp(r * r * 0.9, 900, 9000);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU;
      const k = Math.sqrt(R());
      const x = cx + Math.cos(a) * r * k;
      const y = cy + Math.sin(a) * r * k;
      if (y > cy + r * 0.35) continue;
      g.sp(x, y, 0.5 + R() * 0.5, 0.25 + 0.7 * smooth(cy + r * 0.3, cy - r, y), g.P.acc);
    }
    for (let q = 0; q < 6; q++) {
      const hw = b.w * (0.46 - q * 0.05);
      g.path(
        (t) => [
          cx - hw + 2 * hw * t,
          cy + r * 0.42 + q * q * r * 0.035 + q * r * 0.06 + Math.sin(t * 9 + q) * 1.2,
        ],
        (hw * 0.9) | 0,
        { r: 0.6, a: 0.75 - q * 0.1, j: 1 },
      );
    }
  },
});
