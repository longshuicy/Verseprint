import { defineEffect } from '../engine/effect';
import { clamp, TAU } from '../engine/math';

export default defineEffect({
  id: 'tear',
  label: '泪',
  group: '情',
  order: 1,
  chars: '泪涕泣潸泫哭',
  phrases: ['泪花', '泪水', '啼痕', '啼妆', '玉箸'],
  tone: 'blue',
  slot: 'air',
  slotOrder: 6,
  draw(g, b) {
    const s = Math.min(b.w, b.h, 300);
    const R = g.R;
    const n = clamp(b.w / 50, 3, 9) | 0;
    for (let i = 0; i < n; i++) {
      const x = b.x + (b.w * (i + 0.5)) / n;
      const y = b.y + b.h * (0.18 + 0.3 * (((i * 2) % 3) / 3) + 0.08 * R());
      const z = s * (0.1 + 0.04 * R());
      g.br(
        [
          [x, y - z * 2.6],
          [x + 1, y - z],
        ],
        1.2,
        { a: 0.4, pf: 'tail' },
      );
      const T = [];
      for (let k = 0; k <= 36; k++) {
        const th = (k / 36) * TAU;
        const sn = Math.sin(th / 2);
        T.push([x + Math.sin(th) * sn * sn * z * 0.46, y - Math.cos(th) * z * 0.8]);
      }
      g.br(T, 1.3 * g.Z, { pf: 'full', a: 1, c: g.P.acc });
      g.poly(T, 1, g.P.acc);
    }
    g.ell(b.x + b.w / 2, b.y + b.h * 0.84, s * 0.3, s * 0.06, 2, { a: 0.7 });
    g.ell(b.x + b.w / 2, b.y + b.h * 0.84, s * 0.15, s * 0.03, 1.8, { a: 0.7, c: g.P.acc });
  },
});
