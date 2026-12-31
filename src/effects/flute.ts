import { defineEffect } from '../engine/effect';
import { TAU } from '../engine/math';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'flute',
  label: '笛',
  group: '器',
  order: 11,
  chars: '笛箫笙笳埙',
  phrases: [
    '画角',
    '鼓角',
    '暮角',
    '吹角',
    '号角',
    '角声',
    '芦管',
    '羌管',
    '玉管',
    '琼管',
    '凤管',
    '丝管',
    '管弦',
    '弦管',
    '塞管',
    '歌管',
  ],
  tone: 'violet',
  slot: 'obj',
  slotOrder: 15,
  draw(g, b) {
    const k = g.sq(b);
    k.l([0.1, 0.82, 0.5, 0.56, 0.92, 0.3], 5, { pf: 'full', a: 0.9, dry: 0.22 });
    g.cut((q) => {
      for (let i = 0; i < 6; i++) {
        const p = k.p(0.48 + i * 0.062, 0.573 - i * 0.0395);
        q.beginPath();
        q.arc(p[0], p[1], k.s * 0.011, 0, TAU);
        q.fill();
      }
    });
    k.l([0.2, 0.77, 0.16, 0.88, 0.2, 0.98], 1.6, { c: TONES.red, a: 0.85 });
    [
      [0.14, 0.5, 0.26, 0.36, 0.4, 0.44, 0.5, 0.3, 0.62, 0.3],
      [0.1, 0.34, 0.24, 0.2, 0.4, 0.28, 0.52, 0.12, 0.7, 0.14],
    ].forEach((a) => {
      k.l(a, 3.4, { a: 0.55, dry: 0.5, c: g.P.acc });
    });
  },
});
