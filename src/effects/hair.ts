import { defineEffect } from '../engine/effect';
import { smooth } from '../engine/math';

/** Half the width of the hair at `t`, from 0 at the crown to 1 at the tips. */
function halfWidth(t: number): number {
  if (t < 0.15) return 0.24 * Math.sqrt(1 - (1 - t / 0.15) ** 2);
  return 0.24 - 0.05 * smooth(0.15, 0.34, t) + 0.1 * smooth(0.34, 0.68, t) - 0.18 * smooth(0.68, 1, t);
}

export default defineEffect({
  id: 'hair',
  label: '鬓雪',
  hint: '发 鬓 青丝',
  group: '情',
  order: 8,
  chars: '鬓鬟髻',
  // 发 alone is usually a verb, as in 春来发几枝, so it only counts inside these.
  phrases: [
    '双鬓雪',
    '满鬓霜',
    '鬓如霜',
    '鬓雪',
    '鬓霜',
    '鬓已星',
    '鬓星',
    '白发',
    '白头',
    '华发',
    '霜鬓',
    '衰鬓',
    '鬓毛',
    '鬓丝',
    '雪鬓',
    '发如雪',
    '发如霜',
    '头发',
    '长发',
    '短发',
    '秀发',
    '乌发',
    '黑发',
    '青发',
    '银发',
    '苍发',
    '霜发',
    '雪发',
    '发白',
    '发丝',
    '鬓发',
    '须发',
    '毛发',
    '披发',
    '束发',
    '结发',
    '落发',
    '削发',
    '怒发',
    '青丝',
    '银丝',
    '白首',
    '皓首',
    '妾发',
    '插发',
    '梳发',
    '散发弄',
    '散发乘',
    '披头散发',
    '鹤发',
    '皓发',
    '素发',
    '鬒发',
    '黄发',
    '丝发',
    '卷发',
    '发如丝',
    '发苍苍',
    '发斑白',
    '发已白',
    '发短',
    '发稀',
    '头白',
    '白了少年头',
    '雪满头',
    '霜满头',
    '满头雪',
    '满头霜',
    '满头白',
    '鬓先丝',
    '霜丝',
    '华颠',
    '华首',
    '垂髫',
    '云鬓',
    '云鬟',
    '云髻',
  ],
  tone: 'silver',
  lead: 22,
  motion: (m, t, h, push) => {
    m.x += Math.sin(t * 1.1 + m.y * 0.012) * 4 * push * smooth(h * 0.35, h * 0.8, m.y);
  },
  /** Long hair from behind: a round crown, in at the neck, then loose waves to the tips. */
  draw(g, b) {
    const s = Math.min(b.w, b.h);
    const cx = b.x + b.w / 2 - s * 0.07;
    const strands = 19;
    const gap = 1.7 * g.Z;
    for (let i = 0; i < strands; i++) {
      // -1 for the leftmost strand, 1 for the rightmost.
      const q = (i / (strands - 1)) * 2 - 1;
      const length = 1 - 0.12 * Math.abs(q) - 0.1 * g.R();
      const color = i % 3 === 1 ? g.P.ink : g.P.acc;
      let px = -Infinity;
      let py = -Infinity;
      for (let t = 0; t <= length; t += 0.002) {
        const wave = 0.055 * Math.sin(t * 13 + q * 0.6) * smooth(0.24, 0.5, t);
        const x = cx + s * (q * halfWidth(t) + wave + 0.15 * t * t);
        const y = b.y + b.h * (0.01 + 0.98 * t);
        if (Math.hypot(x - px, y - py) < gap) continue;
        px = x;
        py = y;
        g.sp(
          x,
          y,
          0.62 - 0.18 * smooth(length - 0.3, length, t),
          0.95 - 0.35 * smooth(length - 0.25, length, t),
          color,
        );
      }
    }
  },
});
