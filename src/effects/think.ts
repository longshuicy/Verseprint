import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';

export default defineEffect({
  id: 'think',
  label: '思',
  group: '情',
  order: 3,
  chars: '思念怜愁忧怅惆',
  phrases: ['断肠', '肠断', '牵挂', '惦记'],
  tone: 'violet',
  slot: 'mind',
  slotOrder: 6,
  draw(g, b) {
    const R = g.R;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const m = Math.min(b.w, b.h) * 0.5;
    for (let i = 0; i < 64; i++) {
      const a = R() * TAU;
      const r = m * (0.6 + 0.4 * R());
      g.path(
        (t) => {
          const e = r * (1 - t * 0.93);
          const A = a + t * 1.5;
          return [cx + Math.cos(A) * e, cy + Math.sin(A) * e];
        },
        26,
        { r: 0.7, a: 0.3 + R() * 0.5, c: R() < 0.35 ? g.P.acc : null },
      );
    }
    g.dot(cx, cy, 3, 1, g.P.acc);
  },
});
