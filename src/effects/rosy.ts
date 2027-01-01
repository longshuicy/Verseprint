import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';
import { drift } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'rosy',
  label: '霞',
  group: '天',
  order: 4,
  chars: '霞夕',
  // Rosier than the sun, which it often shares the sky with.
  tone: 'pink',
  slot: 'sky',
  slotOrder: 7,
  lead: 17,
  motion: drift,
  /** Long thin clouds lit from below: bundles of fine threads that start and end apart, so none has an outline. */
  draw(g, b) {
    const R = g.R;
    const bands = 7;
    const gap = 2.1 * g.Z;
    for (let i = 0; i < bands; i++) {
      // 0 for the highest band, 1 for the lowest, which is the longest and the reddest.
      const v = i / (bands - 1);
      const length = b.w * (0.34 + 0.4 * v + 0.14 * R());
      const middle = b.x + b.w * (0.5 + (i % 2 ? 0.13 : -0.13) * (1.1 - v * 0.6));
      const y = b.y + b.h * (0.16 + 0.66 * Math.pow(v, 0.85));
      const spread = 1.9 * g.Z;
      // Large clouds have more threads, not wider gaps.
      const threads = Math.max(4, Math.round((b.h * (0.06 + 0.02 * (i % 3))) / spread));
      const phase = R() * 6;
      for (let k = 0; k < threads; k++) {
        const edge = Math.abs(k / (threads - 1) - 0.5) * 2;
        const l = length * (0.5 + 0.5 * R()) * (1 - 0.35 * edge);
        const x0 = middle - l / 2 + (length - l) * (R() - 0.5);
        const yk = y + (k - (threads - 1) / 2) * spread;
        const color = i % 2 && k < threads / 4 ? TONES.gold : g.P.acc;
        const n = Math.round(l / gap);
        for (let j = 0; j <= n; j++) {
          const t = j / n;
          const shade = Math.pow(Math.sin(PI * t), 0.8);
          const x = x0 + l * t;
          const wave = Math.sin((x / b.w) * 7 + phase) * b.h * 0.012;
          g.sp(
            x + (R() - 0.5) * g.Z * 0.5,
            yk + wave + (R() - 0.5) * g.Z * 0.5,
            0.32 + 0.42 * shade,
            (0.3 + 0.6 * shade) * (0.6 + 0.4 * v),
            color,
          );
        }
      }
    }
  },
});
