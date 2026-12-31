import { defineEffect } from '../engine/effect';
import { PI } from '../engine/math';
import { bob } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'boat',
  label: '舟',
  group: '器',
  order: 5,
  chars: '舟船帆棹櫂舫艇舸桨橹楫樯',
  phrases: ['兰舟', '木兰舟', '兰棹', '兰桡', '桂棹', '桂舟', '夜泊', '停泊', '乌篷'],
  tone: 'blue',
  slot: 'obj',
  slotOrder: 1,
  sound: 'water',
  lead: 21,
  motion: bob(1),
  draw(g, b) {
    const k = g.sq(b);
    k.l([0.04, 0.5, 0.2, 0.62, 0.5, 0.66, 0.8, 0.62, 0.98, 0.46], 6, {
      pf(t) {
        return 0.3 + 0.8 * Math.sin(PI * t);
      },
      a: 0.92,
      dry: 0.2,
    });
    k.l([0.12, 0.54, 0.5, 0.57, 0.9, 0.52], 1.4, { pf: 'even' });
    k.f([0.32, 0.56, 0.36, 0.4, 0.5, 0.36, 0.62, 0.4, 0.66, 0.56], 0.4, TONES.jade);
    k.l([0.32, 0.56, 0.37, 0.4, 0.5, 0.36, 0.62, 0.4, 0.66, 0.56], 2.2, { pf: 'even' });
    k.l([0.42, 0.56, 0.46, 0.38], 1);
    k.l([0.54, 0.56, 0.53, 0.38], 1);
    k.b(0.8, 0.37, 2.6, 0.9);
    k.l([0.8, 0.4, 0.78, 0.47, 0.8, 0.55], 6, { a: 0.85, pf: 'leaf' });
    k.l([0.72, 0.33, 0.8, 0.29, 0.88, 0.34], 2.6, { a: 0.9 });
    k.l([0.7, 0.22, 0.92, 0.74], 1.1, { pf: 'even' });
    [
      [0, 0.74, 0.4, 0.72, 0.9, 0.75],
      [0.16, 0.82, 0.6, 0.8, 1, 0.83],
      [0.3, 0.9, 0.7, 0.89],
    ].forEach((a, i) => {
      k.l(a, 1.5, { a: 0.6 - i * 0.1, dry: 0.3, c: g.P.acc });
    });
  },
});
