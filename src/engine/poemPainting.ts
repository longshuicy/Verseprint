import { fallingHair, guestPlace, scene, sweepingHair } from './composer';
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
  const { portrait, words, kx, ky } = L;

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
    over(g) {
      const col = an.marks.findIndex((m) => m.includes('hair'));
      if (col < 0) return;
      const row = an.marks[col].indexOf('hair');
      const edge = L.right - col * L.pitch - L.fontSize - (portrait ? 5 : 9);
      const y = words.y + row * L.adv + 4;
      if (col === an.marks.length - 1 && edge > (portrait ? 70 : 300 * kx))
        sweepingHair(
          g,
          portrait
            ? { n: 11, x: edge, y, h: L.adv * 1.6, out: edge * 0.62, tx: edge * 0.5, tw: 90, ty: h * 0.82 }
            : {
                n: 21,
                x: edge,
                y,
                h: L.adv * 1.7,
                out: 170 * kx,
                tx: words.x - 190 * kx,
                tw: 240 * kx,
                ty: 745 * ky,
              },
        );
      else
        fallingHair(g, {
          n: portrait ? 9 : 15,
          x: L.right - L.fontSize / 2 - col * L.pitch,
          w: L.fontSize,
          y: words.y + an.marks[col].length * L.adv + 16,
          ty: portrait ? h * 0.8 : 800 * ky,
        });
    },
  };
}
