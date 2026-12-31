import { defineEffect } from '../engine/effect';
import { clamp } from '../engine/math';

export default defineEffect({
  id: 'sand',
  label: '沙',
  group: '地',
  order: 6,
  chars: '沙漠',
  phrases: ['戈壁', '瀚海'],
  tone: 'silver',
  slot: 'ground',
  slotOrder: 5,
  draw(g, b) {
    for (let k = 0; k < 4; k++) {
      const p = [];
      const y = b.y + b.h * (0.36 + k * 0.15);
      for (let i = 0; i <= 10; i++)
        p.push([b.x + (b.w * i) / 10, y + Math.sin(i * 0.55 + k * 2.1) * b.h * 0.07]);
      g.poly(
        p.concat([
          [b.x + b.w, y + b.h * 0.2],
          [b.x, y + b.h * 0.2],
        ]),
        0.16,
        k % 2 ? '#A4813F' : null,
        y - b.h * 0.07,
        y + b.h * 0.18,
      );
      g.br(p, clamp(b.h * 0.02, 2, 6), { a: 0.6, dry: 0.5 });
    }
  },
});
