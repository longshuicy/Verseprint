import { defineEffect } from '../engine/effect';
import { flit } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'swallow',
  label: '燕',
  group: '生',
  order: 2,
  chars: '燕',
  tone: 'slate',
  slot: 'wing',
  slotOrder: 2,
  motion: flit,
  draw(g, b) {
    const s = Math.min(b.w, b.h);
    [
      [0.34, 0.4, 1, -0.3],
      [0.7, 0.66, 0.62, 0.35],
    ].forEach((d) => {
      const x = b.x + b.w * d[0];
      const y = b.y + b.h * d[1];
      const z = s * 0.3 * d[2];
      const c = Math.cos(d[3]);
      const n = Math.sin(d[3]);
      function T(u: number, v: number) {
        return [x + (u * c - v * n) * z, y + (u * n + v * c) * z];
      }
      g.br([T(-0.05, 0), T(-0.1, -0.5), T(-0.62, -1)], z * 0.22, { pf: 'head', a: 0.92, dry: 0.2 });
      g.br([T(0.05, 0), T(0.45, -0.36), T(0.62, -1.02)], z * 0.22, { pf: 'head', a: 0.92, dry: 0.2 });
      g.br([T(0.5, 0.1), T(0.1, 0.06), T(-0.35, 0.14)], z * 0.24, { pf: 'leaf', a: 0.95 });
      g.br([T(-0.3, 0.13), T(-0.7, 0.12), T(-1.15, -0.02)], z * 0.06, { pf: 'head' });
      g.br([T(-0.3, 0.15), T(-0.7, 0.3), T(-1.05, 0.42)], z * 0.06, { pf: 'head' });
      g.blot(T(0.42, 0.16)[0], T(0.42, 0.16)[1], z * 0.07, 0.85, TONES.red);
    });
  },
});
