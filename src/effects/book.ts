import { defineEffect } from '../engine/effect';

export default defineEffect({
  id: 'book',
  label: '书',
  hint: '卷诗',
  group: '器',
  order: 14,
  // 卷 is often a verb, as in 风卷, so it only counts inside these phrases.
  chars: '书诗笺',
  phrases: [
    '书卷',
    '诗卷',
    '万卷',
    '画卷',
    '开卷',
    '掩卷',
    '经卷',
    '手卷',
    '黄卷',
    '一卷',
    '尺素',
    '锦字',
    '草书',
    '竹简',
  ],
  tone: 'violet',
  slot: 'obj',
  slotOrder: 17,
  draw(g, b) {
    const k = g.sq(b);
    k.f([0.18, 0.26, 0.5, 0.24, 0.82, 0.26, 0.82, 0.74, 0.5, 0.76, 0.18, 0.74], 0.09);
    [0.16, 0.84].forEach((u) => {
      k.l([u, 0.16, u + 0.004, 0.5, u, 0.84], 6, { pf: 'even', a: 0.88, dry: 0.3 });
      k.b(u, 0.14, 2, 0.95);
      k.b(u, 0.86, 2, 0.95);
    });
    k.l([0.18, 0.25, 0.5, 0.23, 0.82, 0.25], 1.4, { pf: 'even' });
    k.l([0.18, 0.75, 0.5, 0.77, 0.82, 0.75], 1.4, { pf: 'even' });
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6 - (i === 5 ? 3 : 0); j++) {
        const u = 0.74 - i * 0.095;
        const v = 0.33 + j * 0.064;
        k.l([u - 0.018, v, u + 0.02, v + 0.006], 1.8, { a: 0.85 });
        k.l([u, v - 0.016, u - 0.004, v + 0.03], 1.5, { a: 0.85, pf: 'head' });
      }
    k.f([0.23, 0.62, 0.28, 0.62, 0.28, 0.68, 0.23, 0.68], 0.9, '#B84638');
  },
});
