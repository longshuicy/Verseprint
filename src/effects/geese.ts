import { defineEffect } from '../engine/effect';

export default defineEffect({
  id: 'geese',
  label: '雁',
  group: '生',
  order: 1,
  chars: '雁鸿鸟禽鸦鴈鹰隼凫鹏',
  phrases: ['归雁', '飞鸿', '乌啼', '啼乌', '栖乌', '寒乌', '慈乌', '射雕'],
  tone: 'slate',
  slot: 'wing',
  slotOrder: 1,
  motion: (m, t, _h, push) => {
    m.x += Math.sin(t * 0.22) * 22 * push;
    m.y += Math.sin(t * 0.5 + m.x * 0.01) * 5;
  },
  draw(g, b) {
    const s = Math.min(b.w, b.h);
    for (let i = 0; i < 9; i++) {
      const q = Math.ceil(i / 2);
      const sd = i % 2 ? 1 : -1;
      const x = b.x + b.w / 2 + s * (-0.3 + q * 0.15);
      const y = b.y + b.h * 0.5 + sd * q * s * 0.1 - q * s * 0.02;
      const z = s * (0.075 - q * 0.005);
      g.br(
        [
          [x - z, y - z * 0.35],
          [x - z * 0.4, y - z * 0.5],
          [x, y],
        ],
        z * 0.28,
        { a: 0.9, pf: 'tail', c: i ? null : g.P.acc },
      );
      g.br(
        [
          [x, y],
          [x + z * 0.5, y - z * 0.55],
          [x + z * 1.15, y - z * 0.3],
        ],
        z * 0.28,
        { a: 0.9, pf: 'head', c: i ? null : g.P.acc },
      );
    }
  },
});
