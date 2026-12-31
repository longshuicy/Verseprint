import { defineEffect } from '../engine/effect';
import { smooth } from '../engine/math';
import { glyphPoints } from '../engine/shapes';

export default defineEffect({
  id: 'scatter',
  label: '散',
  group: '情',
  order: 4,
  chars: '散别离',
  phrases: ['飘零', '零落', '分手', '分携', '诀别'],
  tone: 'slate',
  slot: 'mind',
  slotOrder: 5,
  draw(g, b) {
    const q = glyphPoints(g, b, '散');
    q.p.forEach((p) => {
      if (g.R() < 0.4) return;
      const k = smooth(-q.s * 0.25, q.s * 0.5, p[0] + p[1] * 0.3);
      const d = k * k * g.R() * q.s * 0.75;
      g.sp(
        q.x + p[0] - q.s * 0.1 + d,
        q.y + p[1] - d * (0.5 - g.R() * 0.7),
        0.46,
        0.95 - k * 0.4,
        k > 0.5 && g.R() < 0.5 ? g.P.acc : g.P.ink,
      );
    });
  },
});
