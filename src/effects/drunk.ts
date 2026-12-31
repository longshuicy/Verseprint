import { defineEffect } from '../engine/effect';
import { glyphPoints } from '../engine/shapes';

export default defineEffect({
  id: 'drunk',
  label: '醉',
  group: '情',
  order: 6,
  chars: '醉醺',
  phrases: ['酩酊', '酒酣', '半酣'],
  tone: 'pink',
  slot: 'mind',
  slotOrder: 2,
  draw(g, b) {
    const q = glyphPoints(g, b, '醉');
    [
      [0.17, 0, 0],
      [0.34, 7, 1],
    ].forEach((v) => {
      const c = Math.cos(v[0]);
      const n = Math.sin(v[0]);
      q.p.forEach((p) => {
        if (v[2] && g.R() < 0.5) return;
        g.sp(
          q.x + p[0] * c - p[1] * n + v[1] * 1.4,
          q.y + p[0] * n + p[1] * c - v[1],
          0.46,
          v[2] ? 0.45 : 0.95,
          v[2] ? g.P.acc : null,
        );
      });
    });
    const k = g.sq(b);
    [
      [0.06, 0.9, 0.3, 0.82, 0.5, 0.94, 0.74, 0.84, 0.96, 0.92],
      [0.16, 0.98, 0.4, 0.92, 0.6, 1, 0.86, 0.94],
    ].forEach((a) => {
      k.l(a, 2, { a: 0.6, c: g.P.acc });
    });
  },
});
