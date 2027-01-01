import { createCanvas } from '@napi-rs/canvas';
import { expect, test } from 'vitest';
import { FACES, faceOf, faceSize, SONG } from '../src/engine/fonts';
import { rng } from '../src/engine/math';
import { readPoem } from '../src/engine/pages';
import { palette } from '../src/engine/palette';
import { createPen, type Sheet } from '../src/engine/pen';
import { drawTree } from '../src/engine/tree';
import { flyersOf, pointOn } from '../src/engine/unroll';

const short = { title: '静夜思', author: '李白', text: '床前明月光，疑是地上霜。举头望明月，低头思故乡。' };
const long = {
  title: '长',
  author: '',
  text: '明月几时有，把酒问青天。不知天上宫阙，今夕是何年。'.repeat(5),
};
const place = { cx: 195, cy: 326, radius: 172 };
const [w, h] = [390, 844];

function draw(selected: number, lift?: number) {
  const ctx = createCanvas(w, h).getContext('2d') as unknown as CanvasRenderingContext2D;
  const sheet: Sheet = { dots: [], tag: '', w, h, glyphs: [] };
  const ring = drawTree(createPen(ctx, rng(11), palette(), 1.6, sheet), {
    ...place,
    poems: [short, long],
    selected,
    lift,
  });
  return { ring, sheet };
}

test.each([short, long])('every character flies from its ring to its place in the poem', (poem) => {
  const { ring } = draw(poem === short ? 0 : 1);
  const page = readPoem(poem, w, h)[0];
  const { L, lines } = page;
  const flyers = flyersOf(ring, page, { w, h, ...place, angle: 0.4 });
  expect(flyers.map((f) => f.char).join('')).toBe(lines.join(''));
  expect(
    ring
      .slice(0, flyers.length)
      .map((g) => g.char)
      .join(''),
  ).toBe(lines.join(''));
  flyers.forEach((f, i) => {
    // Turning the tree keeps the distance from its centre.
    const [x, y] = pointOn(f.path, 0);
    const far = Math.hypot(ring[i].x - place.cx, ring[i].y - place.cy);
    expect(Math.hypot(x - place.cx, y - place.cy)).toBeCloseTo(far);
  });
  const end = pointOn(flyers[lines[0].length].path, 1);
  expect(end[0]).toBeCloseTo(L.right - L.fontSize / 2 - L.pitch);
  expect(end[1]).toBeCloseTo(L.top + L.fontSize / 2);
});

test('lifted characters leave the ring and nothing else moves', () => {
  const all = draw(0).sheet;
  const lifted = draw(0, 20).sheet;
  expect(lifted.dots).toEqual(all.dots);
  expect(lifted.glyphs).toHaveLength(all.glyphs!.length - 20);
});

test('龙藏 is the default face, and no face outgrows its column', () => {
  expect(faceOf(null).name).toBe('龙藏');
  expect(faceOf('gone').name).toBe('龙藏');
  expect(faceSize(SONG, { fontSize: 38, pitch: 62 })).toBe(38);
  for (const f of FACES) expect(faceSize(f, { fontSize: 20, pitch: 22 })).toBeLessThanOrEqual(22);
});
