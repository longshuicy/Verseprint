import { defineEffect } from '../engine/effect';
import { clamp, PI, TAU } from '../engine/math';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'lamp',
  label: '灯',
  group: '器',
  order: 7,
  chars: '灯烛火釭炬',
  phrases: [
    '灯花',
    '烛花',
    '蜡花',
    '花灯',
    '花烛',
    '灯台',
    '灯盏',
    '蜡照',
    '绛蜡',
    '红蜡',
    '残蜡',
    '炉火',
    '火炉',
    '火树银花',
  ],
  tone: 'gold',
  slot: 'obj',
  slotOrder: 9,
  lead: 19,
  motion: (m, t, _h, push) => {
    m.x += Math.sin(t * 3.1 + m.y * 0.05) * 0.84 * push;
    m.a *= 0.82 + 0.18 * Math.sin(t * 4 + m.phase);
  },
  draw(g, b) {
    const k = g.sq(b);
    const p = k.p(0.5, 0.34);
    k.l([0.5, 0.53, 0.47, 0.4, 0.52, 0.28, 0.5, 0.14], 13, {
      pf(t) {
        return Math.pow(Math.sin(PI * Math.pow(clamp(t, 0.02, 0.98), 0.6)), 0.9);
      },
      a: 0.85,
      c: TONES.red,
    });
    k.l([0.5, 0.5, 0.49, 0.42, 0.5, 0.34], 6, { pf: 'leaf', a: 0.9, c: '#F3D58E' });
    k.l([0.5, 0.5, 0.5, 0.58], 1.4);
    k.l([0.3, 0.56, 0.5, 0.64, 0.7, 0.56], 6, { a: 0.92, dry: 0.15 });
    k.l([0.5, 0.64, 0.49, 0.76, 0.5, 0.86], 3.6, { pf: 'even', a: 0.9 });
    k.l([0.32, 0.89, 0.5, 0.86, 0.68, 0.89], 4.5, { a: 0.92, dry: 0.2 });
    for (let i = 0; i < 1500; i++) {
      const a = g.R() * TAU;
      const u = Math.pow(g.R(), 0.7);
      const q = k.s * (0.2 + 0.3 * u);
      g.sp(
        p[0] + Math.cos(a) * q,
        p[1] + Math.sin(a) * q,
        0.42 + g.R() * 0.3,
        0.8 * (1 - u) * (Math.sin(a) > 0.75 ? 0.25 : 1),
        g.P.acc,
      );
    }
  },
});
