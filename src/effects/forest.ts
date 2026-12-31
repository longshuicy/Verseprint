import { defineEffect } from '../engine/effect';
import { clamp } from '../engine/math';
import { sway } from '../engine/motion';

export default defineEffect({
  id: 'forest',
  label: '林',
  group: '木',
  order: 11,
  chars: '林树木',
  tone: 'jade',
  slot: 'far',
  slotOrder: 4,
  motion: sway(0.6),
  draw(g, b) {
    const R = g.R;
    const n = clamp(b.w / 34, 6, 22) | 0;
    const h = Math.min(b.h, b.w * 1.1);
    for (let i = 0; i < n; i++) {
      const x = b.x + b.w * (0.05 + (0.9 * (i + R() * 0.6)) / n);
      const y = b.y + b.h * (0.86 + 0.06 * R());
      const H = h * (0.36 + 0.34 * R());
      const a = 0.3 + 0.5 * R();
      const c = i % 3 ? null : g.P.acc;
      g.br(
        [
          [x, y],
          [x + 2, y - H * 0.5],
          [x - 2, y - H],
        ],
        H * 0.035,
        { a, dry: 0.3, pf: 'head' },
      );
      for (let k = 0; k < 6; k++) {
        const t = 0.4 + k * 0.11;
        g.wash(x + (R() - 0.5) * H * 0.22, y - H * t, H * 0.15 * (1.35 - t * 0.6), H * 0.08, a * 0.55, c);
      }
      for (let k = 0; k < 9; k++)
        g.br(
          [
            [x + (R() - 0.5) * H * 0.34, y - H * (0.45 + 0.55 * R())],
            [x + (R() - 0.5) * H * 0.34, y - H * (0.45 + 0.55 * R())],
          ].map((p, j, A) => (j ? [A[0][0] + H * 0.045, A[0][1] + H * 0.008] : p)),
          H * 0.035,
          { a, c },
        );
    }
    for (let i = 0; i < 3; i++)
      g.br(
        [
          [b.x, b.y + b.h * (0.9 + i * 0.03)],
          [b.x + b.w * 0.5, b.y + b.h * (0.89 + i * 0.03)],
          [b.x + b.w, b.y + b.h * (0.91 + i * 0.03)],
        ],
        h * 0.03,
        { a: 0.25, dry: 0.75 },
      );
  },
});
