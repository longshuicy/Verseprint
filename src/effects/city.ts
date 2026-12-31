import { defineEffect } from '../engine/effect';
import { roof } from '../engine/shapes';

export default defineEffect({
  id: 'city',
  label: '城',
  group: '器',
  order: 3,
  chars: '城关塞烽戍垒',
  phrases: ['阳关', '玉关', '烽火', '城池', '城郭', '山郭', '水郭', '郭外'],
  tone: 'slate',
  slot: 'far',
  slotOrder: 3,
  draw(g, b) {
    const y = b.y + b.h * 0.56;
    const s = Math.min(b.h, 300);
    const n = Math.max(8, Math.round(b.w / (s * 0.09)) | 0);
    const w = b.w / n;
    g.poly(
      [
        [b.x, y],
        [b.x + b.w, y],
        [b.x + b.w, y + s * 0.4],
        [b.x, y + s * 0.4],
      ],
      0.34,
      null,
      y,
      y + s * 0.38,
    );
    for (let i = 0; i < n; i++) {
      g.br(
        [
          [b.x + w * (i + 0.1), y],
          [b.x + w * (i + 0.62), y],
        ],
        s * 0.05,
        { pf: 'even', a: 0.8, dry: 0.2 },
      );
    }
    g.br(
      [
        [b.x, y + s * 0.05],
        [b.x + b.w, y + s * 0.05],
      ],
      s * 0.022,
      { pf: 'even', a: 0.8, dry: 0.3 },
    );
    for (let i = 0; i < n; i++)
      g.br(
        [
          [b.x + w * i, y + s * (0.12 + 0.07 * (i % 3))],
          [b.x + w * (i + 0.7), y + s * (0.12 + 0.07 * (i % 3))],
        ],
        1.4,
        { a: 0.3, dry: 0.4 },
      );
    const k = g.sq({ x: b.x + b.w * 0.5 - s * 0.3, y: y - s * 0.42, w: s * 0.6, h: s * 0.6 });
    roof(k, 0.5, 0.1, 0.7, 0.26);
    [-0.24, -0.08, 0.08, 0.24].forEach((u) => {
      k.l([0.5 + u, 0.28, 0.5 + u, 0.7], 2.6, { pf: 'even' });
    });
    const cx = b.x + b.w * 0.5;
    g.poly(
      [
        [cx - s * 0.07, y + s * 0.34],
        [cx - s * 0.07, y + s * 0.2],
        [cx, y + s * 0.13],
        [cx + s * 0.07, y + s * 0.2],
        [cx + s * 0.07, y + s * 0.34],
      ],
      1.6,
    );
  },
});
