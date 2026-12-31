import { defineEffect } from '../engine/effect';
import { sway } from '../engine/motion';
import { TONES } from '../engine/palette';

export default defineEffect({
  id: 'curtain',
  label: '帘',
  group: '器',
  order: 6,
  chars: '帘幕窗帷幔牖',
  phrases: [
    '屏风',
    '画屏',
    '银屏',
    '锦屏',
    '翠屏',
    '绣屏',
    '云屏',
    '香屏',
    '曲屏',
    '玉屏',
    '罗帐',
    '纱帐',
    '锦帐',
    '翠帐',
    '芙蓉帐',
  ],
  tone: 'violet',
  slot: 'sky',
  slotOrder: 13,
  motion: sway(1),
  draw(g, b) {
    const k = g.sq(b);
    k.l([0.06, 0.08, 0.5, 0.07, 0.94, 0.08], 4, { pf: 'even', a: 0.9, dry: 0.2 });
    for (let i = 0; i < 17; i++) {
      const v = 0.13 + i * 0.036;
      k.l([0.1, v, 0.5, v + 0.008, 0.9, v], 1.3, {
        pf: 'even',
        a: 0.42 + 0.02 * (i % 4),
        dry: 0.15,
        c: i % 2 ? g.P.acc : null,
      });
    }
    [0.24, 0.5, 0.76].forEach((u) => {
      k.l([u, 0.08, u + 0.006, 0.72], 1.5, { pf: 'even', a: 0.85 });
      k.l([u, 0.72, u - 0.02, 0.84, u + 0.01, 0.95], 2.4, {
        a: 0.8,
        pf: 'head',
        c: TONES.red,
      });
    });
  },
});
