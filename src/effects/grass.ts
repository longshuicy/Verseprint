import { defineEffect } from '../engine/effect';
import { clamp } from '../engine/math';
import { sway } from '../engine/motion';

export default defineEffect({
  id: 'grass',
  label: '草',
  group: '木',
  order: 10,
  chars: '草苔芜藓蒿莎萍蘋蓼藻芦荻薇禾黍麦稻',
  phrases: [
    '蒹葭',
    '萋萋',
    '离离',
    '孤蓬',
    '飞蓬',
    '转蓬',
    '断蓬',
    '秋蓬',
    '蓬蒿',
    '白苹',
    '绿苹',
    '青苹',
    '苹花',
    '苹洲',
    '菖蒲',
    '菰蒲',
    '燕草',
  ],
  tone: 'green',
  slot: 'ground',
  slotOrder: 4,
  motion: sway(2),
  draw(g, b) {
    const R = g.R;
    for (let i = 0; i < clamp(b.w * 0.4, 46, 200); i++) {
      const x = b.x + R() * b.w;
      const l = b.h * (0.12 + 0.38 * R());
      const s = l * (0.25 + 0.25 * R());
      const y = b.y + b.h * (0.86 + R() * 0.1);
      g.path((t) => [x + s * t * t, y - l * t], (l * 0.5) | 0, {
        r: 0.75,
        a: 0.35 + R() * 0.5,
        taper: 0.6,
        c: R() < 0.5 ? g.P.acc : null,
      });
    }
  },
});
