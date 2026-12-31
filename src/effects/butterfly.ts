import { defineEffect } from '../engine/effect';
import { clamp, PI } from '../engine/math';
import { flit } from '../engine/motion';

export default defineEffect({
  id: 'butterfly',
  label: '蝶',
  group: '生',
  order: 5,
  chars: '蝶',
  tone: 'pink',
  slot: 'wing',
  slotOrder: 3,
  motion: flit,
  draw(g, b) {
    const s = Math.min(b.w, b.h);
    [
      [0.38, 0.44, 0.3, -0.35],
      [0.76, 0.74, 0.15, 0.5],
    ].forEach((d) => {
      const x = b.x + b.w * d[0];
      const y = b.y + b.h * d[1];
      const z = s * d[2];
      [
        [-1.05, 1.05, 0.8],
        [-2.3, 1.05, 0.8],
        [0.35, 0.72, 0.62],
        [-3.7, 0.72, 0.62],
      ].forEach((w, i) => {
        const a = w[0] + d[3] + 0.1;
        g.br(
          [
            [x, y],
            [x + Math.cos(a) * z * w[1] * 0.6, y + Math.sin(a) * z * w[1] * 0.6],
            [x + Math.cos(a) * z * w[1], y + Math.sin(a) * z * w[1]],
          ],
          z * w[2],
          {
            pf(t) {
              return Math.pow(Math.sin(PI * Math.pow(clamp(t, 0.01, 0.99), 1.4)), 0.7);
            },
            a: 0.55,
            dry: 0.25,
            c: i < 2 ? g.P.acc : null,
          },
        );
        g.blot(x + Math.cos(a) * z * w[1] * 0.72, y + Math.sin(a) * z * w[1] * 0.72, z * 0.075, 0.8);
      });
      const u = d[3] - PI / 2;
      g.br(
        [
          [x + Math.cos(u) * z * 0.3, y + Math.sin(u) * z * 0.3],
          [x - Math.cos(u) * z * 0.4, y - Math.sin(u) * z * 0.4],
        ],
        z * 0.12,
        { a: 0.95 },
      );
      [-0.4, 0.4].forEach((e) => {
        g.br(
          [
            [x + Math.cos(u) * z * 0.3, y + Math.sin(u) * z * 0.3],
            [x + Math.cos(u + e) * z * 0.8, y + Math.sin(u + e) * z * 0.8],
          ],
          z * 0.03 + 0.5,
          { a: 0.8 },
        );
      });
    });
  },
});
