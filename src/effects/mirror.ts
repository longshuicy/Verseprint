import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';
import { glow } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'mirror',
  label: '镜',
  group: '器',
  order: 15,
  chars: '镜',
  phrases: ['镜台', '菱花镜'],
  tone: 'gold',
  slot: 'sky',
  slotOrder: 14,
  motion: glow,
  draw(g, b) {
    const k = g.sq(b);
    const p = k.p(0.5, 0.42);
    const s = k.s;
    g.wash(p[0], p[1], s * 0.3, s * 0.3, 0.16, g.P.acc);
    g.ell(p[0], p[1], s * 0.33, s * 0.33, s * 0.045, { a: 0.88, dry: 0.3, pf: 'full', to: TAU });
    g.ell(p[0], p[1], s * 0.26, s * 0.26, s * 0.012, { a: 0.8, pf: 'full', to: TAU });
    k.l([0.36, 0.5, 0.44, 0.34, 0.56, 0.26], 3.2, { a: 0.3, dry: 0.6 });
    k.l([0.46, 0.56, 0.58, 0.42], 2.4, { a: 0.3, dry: 0.6 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.br(
        [
          [p[0] + Math.cos(a) * s * 0.275, p[1] + Math.sin(a) * s * 0.275],
          [p[0] + Math.cos(a + 0.25) * s * 0.31, p[1] + Math.sin(a + 0.25) * s * 0.31],
        ],
        s * 0.016,
        { a: 0.7 },
      );
    }
    k.l([0.5, 0.76, 0.52, 0.86, 0.49, 0.98], 3.4, { c: TONES.red, a: 0.8, dry: 0.4 });
  },
});
