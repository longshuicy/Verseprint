import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';
import { sway } from '../engine/motion';

export default defineEffect({
  id: 'bamboo',
  label: '竹',
  group: '木',
  order: 5,
  chars: '竹篁筠',
  tone: 'jade',
  slot: 'sky',
  slotOrder: 10,
  sound: 'wind',
  lead: 11,
  motion: sway(1),
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < 5; i++) {
      let x = b.x + b.w * (0.16 + 0.17 * i + (R() - 0.5) * 0.06);
      let y = b.y + b.h * 0.96;
      const w = 2.4 + R() * 2.6;
      const lean = (R() - 0.5) * 0.1;
      while (y > b.y + b.h * 0.06) {
        const l = b.h * (0.12 + R() * 0.05);
        const y1 = y - l + 3;
        for (let s = -1; s < 2; s += 2)
          g.path((t) => [x + s * w + lean * (y - y1) * t, y + (y1 - y) * t], (l * 1.2) | 0, {
            r: 0.6,
            a: 0.85,
            j: 0.7,
          });
        x += lean * l;
        y -= l;
        const sd = R() < 0.5;
        if (R() < 0.5)
          for (let q = 0; q < 3; q++) {
            const a = (sd ? 0.3 : PI - 0.3) + (q - 1) * (0.35 + 0.3 * R()) + 0.3 * (sd ? 1 : -1);
            const L = b.h * (0.1 + R() * 0.05);
            for (let k = 0; k < L * 5; k++) {
              const t = R();
              const v = (R() - 0.5) * 2 * Math.sin(PI * Math.pow(t, 0.7)) * L * 0.1;
              g.sp(
                x + Math.cos(a) * L * t - Math.sin(a) * v,
                y + Math.sin(a) * L * t + Math.cos(a) * v,
                0.5,
                0.75,
                g.P.acc,
              );
            }
          }
      }
    }
  },
});
