import { defineEffect } from '../engine/effect';
import { glyphPoints } from '../engine/shapes';

export default defineEffect({
  id: 'gather',
  label: '归',
  hint: '还回',
  group: '情',
  order: 5,
  // 还 usually means "still", as in 还是, so it only counts inside these phrases.
  chars: '归回',
  phrases: [
    '还乡',
    '有人还',
    '几人还',
    '每醉还',
    '雁先还',
    '雁已还',
    '还家',
    '还山',
    '还戍',
    '还京',
    '还朝',
    '归还',
    '往还',
    '生还',
    '未还',
    '不还',
    '日还',
    '北还',
    '南还',
    '复还',
    '还复来',
    '与还',
    '棹还',
    '櫂还',
    '暮还',
  ],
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
