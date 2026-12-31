import { defineEffect } from '../engine/effect';
import { glyphPoints } from '../engine/shapes';

export default defineEffect({
  id: 'gather',
  label: '归',
  group: '情',
  order: 5,
  chars: '归还回',
  tone: 'slate',
  slot: 'mind',
  slotOrder: 4,
  draw(g, b) {
    const q = glyphPoints(g, b, '归');
    q.p.forEach((p) => {
      if (g.R() < 0.72) {
        if (g.R() < 0.8) g.sp(q.x + p[0], q.y + p[1], 0.46, 0.9);
        return;
      }
      const a = Math.atan2(p[1], p[0]) + 0.9;
      const r = q.s * (0.5 + 0.28 * g.R());
      g.sp(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, 0.55, 0.65, g.P.acc);
    });
  },
});
