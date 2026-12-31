import { defineEffect } from '../engine/effect';
import { sway } from '../engine/motion';
import { TONES } from '../engine/palette';
import { bloom, bough, petals } from '../engine/shapes';

export default defineEffect({
  id: 'peach',
  label: '桃',
  group: '木',
  order: 3,
  chars: '桃杏',
  tone: 'pink',
  slot: 'sky',
  slotOrder: 5,
  lead: 8,
  motion: sway(1),
  draw(g, b) {
    const q = bough(g, b, 0.96, 0.12, 2.6, 0.05);
    const G = TONES.green;
    q.T.forEach((t) => {
      const a = g.R() * 6;
      g.br(
        [
          [t[0], t[1]],
          [t[0] + Math.cos(a) * q.s * 0.09, t[1] + Math.abs(Math.sin(a)) * q.s * 0.1],
        ],
        q.s * 0.025,
        { pf: 'leaf', a: 0.7, c: G },
      );
      if (g.R() < 0.62) bloom(g, t[0], t[1], q.s * (0.05 + g.R() * 0.03), a);
    });
    petals(g, b, 9);
  },
});
