import { guestPlace, scene } from './composer';
import { hash } from './math';
import type { Page } from './pages';
import type { Clearing, PaintingOptions } from './painting';

/** The picture for one page of a poem. With `before`, what that page already showed stays in place. */
export function poemPainting(
  { poem, an, L, room }: Page,
  w: number,
  h: number,
  clear: Clearing[] = [],
  before?: Page,
): PaintingOptions {
  const { portrait, ky } = L;

  // New things in a scene gather out of the characters that name them.
  const origins = new Map<string, [number, number]>();
  if (an.fresh)
    an.marks.forEach((marks, i) =>
      marks.forEach((id, j) => {
        if (id && !origins.has(id))
          origins.set(id, [L.right - L.fontSize / 2 - i * L.pitch, L.top + L.fontSize / 2 + j * L.adv]);
      }),
    );

  return {
    w,
    h,
    live: true,
    intro: true,
    seed: hash(poem.title + poem.text) % 9999,
    accent: an.accent,
    clear: [
      { ...room, w: room.w + (portrait ? 40 : 70), soft: portrait ? 60 : 130 * Math.min(1, ky) },
      ...clear,
    ],
    paint: (g, W, H) => scene(g, W, H, an, room),
    guest: (id) => guestPlace(id, w, h, room),
    kept: before && new Set(before.an.ids),
    origins,
  };
}
