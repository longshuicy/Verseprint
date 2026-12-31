import { defineEffect } from '../engine/effect';
import { TONES } from '../engine/palette';
import { roof } from '../engine/shapes';

export default defineEffect({
  id: 'tower',
  label: '楼',
  group: '器',
  order: 1,
  chars: '楼阁台殿塔寺阙',
  phrases: ['阳台', '铜雀', '离宫', '汉宫', '楚宫', '吴宫', '行宫', '深宫', '天宫', '故宫'],
  tone: 'silver',
  slot: 'obj',
  slotOrder: 8,
  draw(g, b) {
    const k = g.sq(b);
    k.w(0.5, 0.94, 0.5, 0.06, 0.25);
    [
      [0.5, 0.1, 0.34],
      [0.5, 0.34, 0.46],
      [0.5, 0.6, 0.6],
    ].forEach((r, i) => {
      const y = r[1];
      const w = r[2];
      roof(k, r[0], y, w, 0.13);
      [-0.36, -0.13, 0.13, 0.36].forEach((u) => {
        k.l([r[0] + u * w, y + 0.1, r[0] + u * w, y + (i < 2 ? 0.24 : 0.32)], 1.8, { pf: 'even', a: 0.85 });
      });
      k.l([r[0] - w * 0.46, y + (i < 2 ? 0.2 : 0.26), r[0] + w * 0.46, y + (i < 2 ? 0.2 : 0.26)], 1.1, {
        pf: 'even',
        a: 0.7,
      });
      if (i) {
        k.f(
          [
            r[0] - w * 0.1,
            y + 0.12,
            r[0] + w * 0.1,
            y + 0.12,
            r[0] + w * 0.1,
            y + 0.19,
            r[0] - w * 0.1,
            y + 0.19,
          ],
          0.7,
          TONES.gold,
        );
      }
    });
    k.l([0.5, 0.1, 0.5, 0.01], 1.6);
    k.l([0.12, 0.93, 0.5, 0.92, 0.88, 0.93], 2.6, { a: 0.8, dry: 0.4, pf: 'even' });
  },
});
