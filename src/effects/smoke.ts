import { defineEffect } from '../engine/effect';
import { drift } from '../engine/motion';

export default defineEffect({
  id: 'smoke',
  label: '烟',
  group: '天',
  order: 7,
  chars: '烟雾霭岚',
  phrases: ['氤氲'],
  tone: 'slate',
  slot: 'air',
  slotOrder: 5,
  lead: 25,
  motion: drift,
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < 5; i++) {
      const y = b.y + b.h * (0.3 + i * 0.11);
      const p = [];
      const l = b.w * (0.6 + 0.3 * R());
      const X = b.x + (b.w - l) * R();
      for (let k = 0; k < 7; k++) p.push([X + (l * k) / 6, y + Math.sin(k * 1.2 + i * 1.7) * b.h * 0.06]);
      g.br(p, b.h * (0.07 + 0.07 * R()), { a: 0.2, dry: 0.35 });
      g.br(
        p.map((q) => [q[0] + 8, q[1] - b.h * 0.02]),
        b.h * 0.012 + 0.8,
        { a: 0.45, dry: 0.4, c: i % 2 ? g.P.acc : null },
      );
    }
  },
});
