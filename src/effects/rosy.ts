import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';
import { drift } from '../engine/motion';

export default defineEffect({
  id: 'rosy',
  label: '霞',
  group: '天',
  order: 4,
  chars: '霞',
  tone: 'red',
  slot: 'sky',
  slotOrder: 7,
  lead: 17,
  motion: drift,
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < 9; i++) {
      const y = b.y + b.h * (0.18 + i * 0.08);
      const l = b.w * (0.3 + 0.6 * Math.sin(((i + 1) / 10) * PI));
      const x = b.x + (b.w - l) * R();
      g.br(
        [
          [x, y + 5],
          [x + l * 0.4, y - 5],
          [x + l, y],
        ],
        b.h * (0.05 + 0.05 * R()),
        { a: 0.3 + 0.3 * R(), dry: 0.55, c: i % 3 === 2 ? null : g.P.acc },
      );
    }
    g.wash(b.x + b.w / 2, b.y + b.h * 0.5, b.w * 0.5, b.h * 0.3, 0.14, g.P.acc);
  },
});
