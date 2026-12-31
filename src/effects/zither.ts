import { defineEffect } from '../engine/effect';
import { TONES } from '../engine/palette';
import type { StrokeOptions } from '../engine/pen';

/** 徽: the thirteen studs that mark where to touch the strings, as shares of their length. */
const STUDS = [1 / 8, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 2 / 5, 1 / 2, 3 / 5, 2 / 3, 3 / 4, 4 / 5, 5 / 6, 7 / 8];

/** From along (u) and across (v) the instrument to the unit square. */
const at = (u: number, v: number) => [0.1 + 0.8 * u + 0.6 * v, 0.8 - 0.6 * u + 0.8 * v];

/** Half the width of the body, with a notch at the waist and one at the neck. */
function halfWidth(u: number): number {
  const notch = (centre: number, width: number) => Math.exp(-(((u - centre) / width) ** 4));
  return 0.13 + 0.025 * u - 0.036 * notch(0.25, 0.06) - 0.042 * notch(0.84, 0.035);
}

export default defineEffect({
  id: 'zither',
  label: '琴',
  group: '器',
  order: 10,
  chars: '琴弦瑟筝',
  phrases: ['琵琶', '箜篌', '丝竹', '丝桐'],
  tone: 'violet',
  slot: 'obj',
  slotOrder: 12,
  sound: 'strum',
  /** A guqin laid on the slant, with its head at the upper right. */
  draw(g, b) {
    const k = g.sq(b);
    const firm: StrokeOptions = { pf: 'even', a: 0.95 };

    for (const side of [-1, 1]) {
      const edge: number[] = [];
      for (let i = 0; i <= 50; i++) edge.push(...at(i / 50, side * halfWidth(i / 50)));
      k.l(edge, 2.8, firm);
    }
    k.l([...at(0, -halfWidth(0)), ...at(0, halfWidth(0))], 2.8, firm);
    k.l([...at(1, -halfWidth(1)), ...at(1.035, 0), ...at(1, halfWidth(1))], 2.8, firm);
    // The bridge the strings run to.
    k.l([...at(0.935, -0.1), ...at(0.935, 0.1)], 2.8, firm);

    for (let i = 0; i < 7; i++) {
      const v = -0.066 + i * 0.022;
      k.l([...at(0.045, v), ...at(0.905, v)], 0.8, { ...firm, c: g.P.acc });
    }
    for (const t of STUDS) {
      const u = 0.045 + 0.86 * t;
      const [x, y] = at(u, -(halfWidth(u) + 0.072) / 2);
      k.b(x, y, 0.95, 1, TONES.gold);
    }
    // Tassels at the head: x, top, bottom.
    for (const [x, y0, y1] of [
      [0.91, 0.4, 0.66],
      [0.95, 0.37, 0.71],
      [0.99, 0.34, 0.64],
    ])
      k.l([x, y0, x - 0.012, (y0 + y1) / 2, x + 0.006, y1], 2.2, { pf: 'tail', a: 0.9, c: TONES.red });
  },
});
