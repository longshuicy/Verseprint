import { defineEffect } from '../engine/effect';
import { glyphPoints } from '../engine/shapes';

export default defineEffect({
  id: 'dream',
  label: '梦',
  group: '情',
  order: 2,
  chars: '梦忆寐',
  phrases: ['梦中', '回忆', '记忆', '南柯', '黄粱', '华胥'],
  tone: 'violet',
  slot: 'mind',
  slotOrder: 3,
  draw(g, b) {
    const q = glyphPoints(g, b, '梦');
    for (let k = 0; k < 4; k++)
      q.p.forEach((p) => {
        if (g.R() < 0.92 - k * 0.2)
          g.sp(
            q.x + p[0] - 12 + k * 9 + Math.sin(p[1] * 0.09 + k) * k * 2.2,
            q.y + p[1] + 6 - k * 6,
            0.46,
            0.95 / (1 + k * 1.3),
            k ? g.P.acc : null,
          );
      });
  },
});
