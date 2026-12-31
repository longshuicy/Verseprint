import { defineEffect } from '../engine/effect';
import { bob } from '../engine/motion';

export default defineEffect({
  id: 'fish',
  label: '鱼',
  group: '生',
  order: 6,
  chars: '鱼鲤鲈',
  phrases: ['锦鳞', '游鳞'],
  tone: 'red',
  slot: 'obj',
  slotOrder: 5,
  motion: bob(1.6),
  draw(g, b) {
    const s = Math.min(b.w, b.h);
    [
      [0.42, 0.36, 0.34, 0.35, 1],
      [0.6, 0.7, 0.28, -0.45, 0],
    ].forEach((d) => {
      const x = b.x + b.w * d[0];
      const y = b.y + b.h * d[1];
      const z = s * d[2];
      const c = Math.cos(d[3]);
      const n = Math.sin(d[3]);
      function T(u: number, v: number) {
        return [x + (u * c - v * n) * z, y + (u * n + v * c) * z];
      }
      const col = d[4] ? g.P.acc : null;
      g.br([T(0.72, 0.05), T(0.3, -0.08), T(-0.2, 0.02), T(-0.68, 0.12)], z * 0.4, {
        pf: 'leaf',
        a: 0.72,
        dry: 0.15,
        c: col,
      });
      [
        [-0.62, 0.1, -0.95, -0.1, -1.25, -0.26],
        [-0.62, 0.12, -0.95, 0.22, -1.2, 0.46],
        [-0.62, 0.11, -1, 0.08, -1.32, 0.1],
      ].forEach((f) => {
        g.br([T(f[0], f[1]), T(f[2], f[3]), T(f[4], f[5])], z * 0.15, {
          pf: 'leaf',
          a: 0.5,
          dry: 0.4,
          c: col,
        });
      });
      g.br([T(0.3, 0.1), T(0.18, 0.3), T(-0.02, 0.4)], z * 0.11, { pf: 'leaf', a: 0.5, c: col });
      g.br([T(0.3, -0.16), T(0.05, -0.33), T(-0.2, -0.3)], z * 0.1, { pf: 'leaf', a: 0.55, c: col });
      g.blot(T(0.55, -0.07)[0], T(0.55, -0.07)[1], z * 0.035, 1);
    });
    g.ell(b.x + b.w * 0.5, b.y + b.h * 0.52, s * 0.46, s * 0.4, 1.5, {
      from: 3.6,
      to: 5.4,
      a: 0.4,
      dry: 0.3,
    });
    g.ell(b.x + b.w * 0.5, b.y + b.h * 0.52, s * 0.46, s * 0.42, 1.5, {
      from: 0.4,
      to: 1.9,
      a: 0.4,
      dry: 0.3,
    });
  },
});
