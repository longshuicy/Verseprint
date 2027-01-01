import { signature, type PoemText } from '../poems/types';
import type { Box } from './effect';
import { clamp } from './math';

/** The two frames the design was drawn at. At exactly these sizes the layout matches the design. */
const PHONE = { w: 390, h: 844 };
const DESKTOP = { w: 1440, h: 900 };

export interface Layout {
  portrait: boolean;
  /** Distance between characters in a column. */
  adv: number;
  fontSize: number;
  /** Distance between columns. */
  pitch: number;
  /** Right edge of the first column. */
  right: number;
  top: number;
  /** Everything the words cover. */
  words: Box;
  title: { x: number; top: number; fontSize: number };
  seal: { x: number; y: number; w: number; h: number };
  /** Screen size relative to the design frame. */
  kx: number;
  ky: number;
}

/** Where the words go, for any poem on any screen. Columns run right to left. */
export function layout(lines: string[], W: number, H: number, poem: Partial<PoemText> = {}): Layout {
  const portrait = W < H;
  const frame = portrait ? PHONE : DESKTOP;
  const kx = W / frame.w;
  const ky = H / frame.h;
  // Type may grow on large screens, and shrinks only when the poem would not fit.
  const grow = Math.max(1, Math.min(kx, ky));
  const n = Math.max(lines.length, 1);
  const m = Math.max(1, ...lines.map((l) => l.length));
  const wide = portrait ? W - 86 : 590 * kx;
  const tall = (portrait ? 330 : 460) * ky;
  const adv = Math.min((portrait ? 48 : 72) * grow, tall / m, wide / n / (portrait ? 1.12 : 1.15));
  const fontSize = Math.round(adv * (portrait ? 0.8 : 0.78));
  const pitch = Math.min(adv * (portrait ? 1.3 : 1.36), wide / n);
  const right = portrait ? W - 68 : 1210 * kx;
  const top = (portrait ? 280 : 130) * ky;
  const words = { x: right - pitch * n, y: top, w: pitch * n, h: adv * m };

  // On short landscape screens the title and seal shrink with everything else.
  const small = portrait ? 1 : clamp(ky, 0.6, 1);
  const sealHeight = (portrait ? 48 : 72) * small * (poem.seal?.length === 3 ? 1.42 : 1);
  const seal = {
    x: right + (portrait ? 19 : 27 * small),
    y: Math.max((portrait ? 500 : 420) * ky, words.y + words.h - (portrait ? 72 : sealHeight)),
    w: (portrait ? 28 : 42) * small,
    h: sealHeight,
  };
  // Classical titles can be very long. The title shrinks to end above the seal, then the seal moves down.
  const count = signature(poem).length;
  // The form is extra: the seal makes room for it, so that it does not shrink the title.
  const named = signature({ ...poem, form: undefined }).length;
  const largest = (portrait ? 18 : 24) * small;
  const sizeFor = (room: number, chars = count) => room / (chars * 1.23);
  const lowest = H - 24 - (poem.seal ? seal.h + 10 : 0);
  let titleSize = Math.min(poem.seal ? sizeFor(seal.y - 10 - top, named) : Infinity, largest);
  if (titleSize < 12) titleSize = 12;
  titleSize = clamp(sizeFor(lowest - top), 9, titleSize);
  if (poem.seal) seal.y = Math.max(seal.y, top + count * titleSize * 1.23 + 10);
  return {
    portrait,
    adv,
    fontSize,
    pitch,
    right,
    top,
    words,
    title: { x: seal.x + seal.w / 2, top, fontSize: titleSize },
    seal,
    kx,
    ky,
  };
}
