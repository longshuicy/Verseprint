import { defineEffect } from '../engine/effect';
import { sway } from '../engine/motion';
import { blossom, branch, petals } from '../engine/shapes';

export default defineEffect({
  id: 'plum',
  label: '梅',
  group: '木',
  order: 2,
  chars: '梅',
  phrases: ['蜡梅', '腊梅', '疏影横斜', '暗香疏影', '暗香浮动'],
  tone: 'pink',
  slot: 'sky',
  slotOrder: 2,
  lead: 3,
  motion: sway(1),
  draw(g, b) {
    const T: number[][] = [];
    const s = Math.min(b.w, b.h * 1.2);
    branch(g, b.x + b.w * 0.06, b.y + b.h * 0.9, -0.62, s * 0.34, 5, 4, T);
    T.forEach((t) => {
      if (g.R() < 0.62) blossom(g, t[0], t[1], s * (0.035 + g.R() * 0.03), g.R() * 6);
    });
    petals(g, { x: b.x + b.w * 0.3, y: b.y + b.h * 0.5, w: b.w * 0.6, h: b.h * 0.5 }, 5);
  },
});
