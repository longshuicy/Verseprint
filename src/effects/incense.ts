import { defineEffect } from '../engine/effect';
import { drift } from '../engine/motion';

export default defineEffect({
  id: 'incense',
  label: '香',
  group: '器',
  order: 8,
  chars: '香炉',
  phrases: ['香炉', '瑞脑', '金兽', '金猊', '宝鸭', '沉水', '沈水'],
  tone: 'violet',
  slot: 'obj',
  slotOrder: 16,
  motion: drift,
  draw(g, b) {
    const k = g.sq(b);
    k.w(0.5, 0.74, 0.2, 0.1, 0.55);
    k.l([0.28, 0.66, 0.32, 0.82, 0.5, 0.87, 0.68, 0.82, 0.72, 0.66], 3.2, { pf: 'even' });
    k.l([0.26, 0.65, 0.5, 0.63, 0.74, 0.65], 3, { pf: 'even' });
    [
      [0.36, 0.85, 0.32, 0.95],
      [0.64, 0.85, 0.68, 0.95],
      [0.5, 0.87, 0.5, 0.96],
    ].forEach((a) => {
      k.l(a, 3, { pf: 'head' });
    });
    k.l([0.28, 0.66, 0.2, 0.6, 0.24, 0.54], 2);
    k.l([0.72, 0.66, 0.8, 0.6, 0.76, 0.54], 2);
    [
      [0.5, 0.62, 0.4, 0.46, 0.58, 0.32, 0.46, 0.18, 0.54, 0.02],
      [0.54, 0.62, 0.5, 0.48, 0.7, 0.36, 0.6, 0.22, 0.74, 0.1],
    ].forEach((a, i) => {
      k.l(a, 5.5, { a: 0.4, dry: 0.5, c: g.P.acc });
      k.l(a, 1.4, { a: 0.75 - i * 0.2, c: g.P.acc });
    });
  },
});
