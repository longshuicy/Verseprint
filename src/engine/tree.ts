import type { PoemText } from '../poems/types';
import { analyze, effectColor, parse } from './dictionary';
import { clamp, hash, TAU, wobble } from './math';
import type { Glyph, Pen } from './pen';

/** Tag for ring dots. They turn with the tree and do not move on their own. */
export const RING = 'ring';

export interface TreeOptions {
  cx: number;
  cy: number;
  radius: number;
  poems: PoemText[];
  /** Index of the highlighted ring. */
  selected: number;
  /** Leave out this many characters of the highlighted ring, because they are about to fly away. */
  lift?: number;
}

/** A ring holds this much of a poem. More would be too small to read. */
const RING_CHARS = 62;

const onlyHan = (s: string) => s.replace(/[^\u4e00-\u9fff]/g, '').slice(0, RING_CHARS);

/** Centre and width of each ring in 0..1. Longer poems get wider rings. */
function ringSpans(poems: PoemText[]): [number, number][] {
  const widths = poems.map((p) => 0.75 + onlyHan(p.text).length / 56);
  const total = widths.reduce((a, b) => a + b, 0);
  let sum = 0;
  return widths.map((w) => {
    sum += w;
    return [(sum - w / 2) / total, w / total];
  });
}

/** Where every ring lies. Rings are not perfect circles: `at` gives the radius in a direction. */
function treeShape(poems: PoemText[], W: number) {
  const N = wobble(77);
  const heart = poems.length < 12 ? 0.2 : 0.07;
  return ringSpans(poems).map(([q, span]) => ({
    q,
    base: W * (heart + (1 - heart) * q),
    width: W * (1 - heart) * span,
    at: (a: number, r: number) => r * (1 + N(a, q * 1.4) * (0.012 + 0.024 * q)),
  }));
}

/** Index of the ring at a point relative to the centre of an unturned tree, or -1. */
export function ringAt(poems: PoemText[], radius: number, x: number, y: number): number {
  const a = Math.atan2(y, x);
  const d = Math.hypot(x, y);
  let best = -1;
  let gap = Infinity;
  treeShape(poems, radius).forEach((ring, i) => {
    const off = Math.abs(ring.at(a, ring.base) - d);
    if (off < gap && off < ring.width / 2 + 10) {
      gap = off;
      best = i;
    }
  });
  return best;
}

/** One ring per poem. The first added is the centre. Returns the characters of the highlighted ring, in reading
 * order, drawn or lifted. */
export function drawTree(g: Pen, o: TreeOptions): Glyph[] {
  const words: Glyph[] = [];
  const { poems, radius: W } = o;
  const N = wobble(77);
  const R = g.R;
  const shape = treeShape(poems, W);
  g.sheet.tag = RING;

  poems.forEach((poem, i) => {
    const { base, width } = shape[i];
    const text = onlyHan(poem.text);
    const on = i === o.selected;
    const col = effectColor(analyze(parse(poem.text), poem.title, poem.disabledEffects).lead);
    const at = (a: number, off: number) => {
      const r = shape[i].at(a, base + off);
      return [o.cx + Math.cos(a) * r, o.cy + Math.sin(a) * r];
    };
    const L = TAU * base;

    // Grain on both sides of the line of text.
    const sub = Math.max(1, Math.round(width / (2.9 * g.Z)));
    for (let s = 0; s < sub; s++) {
      if (s === sub >> 1) continue;
      const off = -width / 2 + (width * (s + 0.5)) / sub;
      const n = (L / (2.5 * g.Z)) | 0;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + s;
        const v = 0.5 + 0.5 * N(a + i, i);
        if (R() > 0.7 + v * 0.3) continue;
        const pt = at(a, off + (R() - 0.5) * 0.8);
        const c = on ? col : R() < 0.1 ? col : null;
        g.dot(
          pt[0],
          pt[1],
          (0.42 + R() * 0.36) * (on ? 1.45 : 1),
          (on ? 1 : 0.28 + 0.42 * R()) * (i > poems.length - 3 ? 1.35 : 1),
          c,
        );
      }
    }

    // The poem itself, repeated around the ring with beads between.
    const fs = clamp(width * 0.86, 5.4, 13);
    const pitch = fs * 1.28;
    const max = Math.floor(L / pitch);
    const start = (hash(poem.title) % 628) / 100;
    const reps = Math.max(1, Math.floor(max / (text.length * 1.55)));
    const lineOffset = ((sub >> 1) * width) / sub + width / sub / 2 - width / 2;
    const small = max < text.length ? L / text.length : 0;
    const total = small ? text.length : Math.max(max, 1);
    const seg = Math.floor(total / reps);
    for (let k = 0; k < total; k++) {
      const a = start + (k / total) * TAU;
      const pt = at(a, lineOffset);
      const char = text[k % seg];
      if (char) {
        const next = at(a + 0.02, lineOffset);
        const size = small ? Math.max(small * 0.85, 2.4) : fs;
        const rot = Math.atan2(next[1] - pt[1], next[0] - pt[0]);
        if (on && k < seg) {
          words.push({ char, x: pt[0], y: pt[1], size, rot, a: 1, c: col, weight: 700 });
          if (k < (o.lift ?? 0)) continue;
        }
        g.glyph(
          char,
          pt[0],
          pt[1],
          size,
          rot,
          on ? 1 : 0.42 + 0.4 * (k < seg ? 1 : 0.35),
          on ? col : R() < 0.07 ? col : null,
          on ? 700 : 500,
        );
      } else
        for (let z = 0; z < 2; z++) {
          const b = at(a + ((z / 2) * TAU) / total, lineOffset);
          g.dot(b[0], b[1], 0.55 + R() * 0.25, on ? 0.9 : 0.5, on ? col : null);
        }
    }

    // Bark.
    if (i === poems.length - 1)
      for (let k = 0; k < L * 2.2; k++) {
        const pt = at(R() * TAU, width * 0.55 + g.Z * 2.4 * R());
        g.sp(pt[0], pt[1], 0.6 + R() * 0.5, 0.5 + R() * 0.45);
      }
  });
  return words;
}
