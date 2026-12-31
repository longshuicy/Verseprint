import { defineEffect } from '../engine/effect';
import { clamp, PI, smooth, TAU } from '../engine/math';
import { roll } from '../engine/motion';

export default defineEffect({
  id: 'wave',
  label: '浪',
  group: '地',
  order: 3,
  chars: '浪波潮涛海澜',
  phrases: ['浪花', '沧溟', '汪洋'],
  tone: 'blue',
  slot: 'ground',
  slotOrder: 1,
  sound: 'waves',
  lead: 5,
  motion: roll,
  draw(g, b) {
    const R = g.R;
    const rows = clamp(b.h / (7.5 * g.Z), 8, 22) | 0;
    const w = b.w;
    for (let k = 0; k < rows; k++) {
      const q = k / (rows - 1);
      const y0 = b.y + b.h * (0.16 + 0.8 * Math.pow(q, 1.15));
      const A = b.h * (0.012 + 0.062 * Math.sin(PI * clamp(q * 1.1, 0, 1)));
      const L = clamp(w * 0.3, 70, 260) * (0.55 + 0.6 * q);
      const ph = q * 5.2 + Math.sin(k * 1.3) * 0.5;
      const n = ((w * (0.72 + 0.2 * q)) / g.Z) | 0;
      const c = k % 4 == 1 ? g.P.acc : g.P.ink;
      for (let i = 0; i < n; i++) {
        const x = b.x - 10 + ((w + 20) * i) / n;
        const f = (x / L) * TAU + ph;
        const env = 0.55 + 0.45 * Math.sin((x / w) * 5 + q * 3);
        const X = x + Math.sin(f) * A * 1.1 * env;
        const Y = y0 - Math.cos(f) * A * env;
        const cr = ((Math.cos(f) + 1) / 2) * env;
        const ed = smooth(0, 0.1, i / n) * smooth(1, 0.9, i / n);
        g.dot(
          X,
          Y + (R() - 0.5) * 0.6,
          0.42 + 0.5 * cr + 0.2 * q,
          (0.24 + 0.7 * cr) * (0.45 + 0.55 * R()) * ed * (1 - 0.45 * smooth(0.75, 1, q)),
          c,
        );
        if (cr > 0.86 && R() < 0.22)
          g.dot(X + (R() - 0.3) * 12, Y - Math.pow(R(), 2) * A * 2.2, 0.35 + R() * 0.5, 0.55 * ed);
      }
    }
  },
});
