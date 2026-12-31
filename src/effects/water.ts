import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';
import { roll } from '../engine/motion';

export default defineEffect({
  id: 'water',
  label: '水',
  group: '地',
  order: 2,
  chars: '水江河湖溪池潭川洲汀渚浦塘岸涧滩渠沼湾',
  phrases: [
    '东流',
    '中流',
    '清流',
    '溪流',
    '寒流',
    '临流',
    '河流',
    '急流',
    '逐流',
    '随流',
    '洞庭',
    '潇湘',
    '秦淮',
    '镜湖',
  ],
  tone: 'blue',
  slot: 'ground',
  slotOrder: 2,
  sound: 'water',
  lead: 15,
  motion: roll,
  draw(g, b) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h * 0.5;
    for (let k = 0; k < 7; k++) {
      const r = b.w * (0.05 + 0.06 * k);
      const y = cy + k * b.h * 0.006;
      g.path((t) => [cx + Math.cos(t * TAU) * r, y + Math.sin(t * TAU) * r * 0.27], (r * 2.6) | 0, {
        r: 0.85 - k * 0.04,
        a: (k % 3 == 1 ? 0.95 : 0.5) - k * 0.04,
        j: 1,
        c: k % 3 == 1 ? g.P.acc : null,
      });
    }
  },
});
