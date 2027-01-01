import { createCanvas } from '@napi-rs/canvas';
import { expect, test } from 'vitest';
import { EFFECTS } from '../src/effects';
import { effectColor } from '../src/engine/dictionary';
import { layout } from '../src/engine/layout';
import { rng } from '../src/engine/math';
import { readPoem } from '../src/engine/pages';
import { palette } from '../src/engine/palette';
import { createPen, type Sheet } from '../src/engine/pen';
import { poemPainting } from '../src/engine/poemPainting';

const context = () => createCanvas(10, 10).getContext('2d') as unknown as CanvasRenderingContext2D;

function dotsOf(title: string, text: string, w: number, h: number) {
  const o = poemPainting(readPoem({ title, author: '', text }, w, h)[0], w, h);
  const sheet: Sheet = { dots: [], tag: '', w, h };
  const g = createPen(context(), rng(o.seed!), palette(o.accent), 1.6, sheet);
  o.paint(g, w, h);
  return sheet.dots;
}

const RIVER_SNOW = '千山鸟飞绝，万径人踪灭。孤舟蓑笠翁，独钓寒江雪。';

test('the same poem gives the same picture', () => {
  expect(dotsOf('江雪', RIVER_SNOW, 390, 844)).toEqual(dotsOf('江雪', RIVER_SNOW, 390, 844));
});

test('江雪 shows mountains, snow and a boat on water', () => {
  const drawn = new Set(dotsOf('江雪', RIVER_SNOW, 390, 844).map((d) => d.k));
  for (const id of ['mountain', 'snow', 'boat', 'water']) expect(drawn).toContain(id);
});

test('sun and 霞 share the sky', () => {
  const drawn = new Set(dotsOf('', '朝来夕往影无踪，一任东西逐浪冲。', 390, 844).map((d) => d.k));
  for (const id of ['sun', 'rosy', 'wave']) expect(drawn).toContain(id);
});

test('a poem with no imagery still gets a scene', () => {
  expect(dotsOf('', '前不见古人', 390, 844).length).toBeGreaterThan(200);
});

test.each(EFFECTS.map((e) => [e.id, e] as const))('%s draws finite dots', (id, e) => {
  const sheet: Sheet = { dots: [], tag: id, w: 144, h: 150 };
  const g = createPen(context(), rng(1), palette(effectColor(id)), 1.55, sheet);
  e.draw(g, { x: 10, y: 6, w: 124, h: 138 });
  expect(sheet.dots.length).toBeGreaterThan(20);
  expect(sheet.dots.every((d) => [d.x, d.y, d.r, d.a].every(Number.isFinite))).toBe(true);
});

test.each([
  [320, 568],
  [390, 844],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1440, 900],
  [2560, 1300],
])('words, title and seal stay on a %i × %i screen', (w, h) => {
  for (const [columns, length] of [
    [4, 5],
    [8, 7],
    [18, 3],
    [2, 14],
  ]) {
    const lines = new Array(columns).fill('字'.repeat(length));
    const L = layout(lines, w, h, { title: '白发云上游', author: '阿白', seal: '阿白' });
    expect(L.words.x).toBeGreaterThanOrEqual(0);
    expect(L.words.y + L.words.h).toBeLessThanOrEqual(h);
    expect(L.seal.x + L.seal.w).toBeLessThanOrEqual(w);
    expect(L.seal.y + L.seal.h).toBeLessThanOrEqual(h);
    expect(L.title.top + 8 * L.title.fontSize * 1.22).toBeLessThanOrEqual(L.seal.y);

    const long = layout(lines, w, h, {
      title: '秋日登吴公台上寺远眺寺即陈将吴明彻战场',
      author: '刘长卿',
      seal: '刘长卿',
    });
    expect(long.title.top + 23 * long.title.fontSize * 1.22).toBeLessThanOrEqual(long.seal.y);
    expect(long.seal.y + long.seal.h).toBeLessThanOrEqual(h);
  }
});
