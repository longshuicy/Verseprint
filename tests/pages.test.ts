import { createCanvas } from '@napi-rs/canvas';
import { expect, test } from 'vitest';
import { EFFECTS } from '../src/effects';
import { guestPlace } from '../src/engine/composer';
import { parse } from '../src/engine/dictionary';
import { rng } from '../src/engine/math';
import { pour, readPoem, scenesOf } from '../src/engine/pages';
import { palette } from '../src/engine/palette';
import { createPen, type Sheet } from '../src/engine/pen';
import { poemPainting } from '../src/engine/poemPainting';

const SONG = {
  title: '水调歌头',
  author: '苏轼',
  text: '明月几时有？把酒问青天。不知天上宫阙，今夕是何年。我欲乘风归去，又恐琼楼玉宇，高处不胜寒。起舞弄清影，何似在人间。转朱阁，低绮户，照无眠。不应有恨，何事长向别时圆？人有悲欢离合，月有阴晴圆缺，此事古难全。但愿人长久，千里共婵娟。',
};
const SCREENS = [
  [320, 568],
  [390, 844],
  [844, 390],
  [1440, 900],
];

test('a short poem has one page', () => {
  expect(readPoem({ title: '', author: '', text: '床前明月光，疑是地上霜。' }, 390, 844)).toHaveLength(1);
});

test('no line of a long poem is lost, in its scenes or in the whole text', () => {
  const all = parse(SONG.text, Infinity);
  expect(all.at(-1)).toBe('千里共婵娟');
  expect(scenesOf(SONG.text).flat()).toEqual(all);
  for (const [w, h] of SCREENS) {
    const whole = readPoem(SONG, w, h).at(-1)!;
    expect(whole.lines.join('').replaceAll('　', '')).toBe(all.join(''));
    whole.lines.forEach((line, i) => expect(whole.an.marks[i]).toHaveLength(line.length));
  }
});

test('a phrase keeps its number when it runs on into the next column', () => {
  const text = '夕阳山外山，'.repeat(20);
  for (const [w, h] of SCREENS) {
    const { lines, an } = readPoem({ title: '', author: '', text }, w, h).at(-1)!;
    const words = new Map<number, string>();
    lines.forEach((line, i) =>
      [...line].forEach((char, j) => {
        const word = an.words[i][j];
        if (word !== null) words.set(word, (words.get(word) ?? '') + char);
      }),
    );
    expect([...words.values()].filter((t) => t === '夕阳')).toHaveLength(20);
  }
});

test('one unbroken sentence is still cut into scenes that fit', () => {
  for (const part of scenesOf('山高月小水落石出，'.repeat(12))) {
    expect(part.length).toBeLessThanOrEqual(4);
    expect(part.join('').length).toBeLessThanOrEqual(28);
  }
});

test.each(SCREENS)('the longest poems fit, at a legible size, on a %i × %i screen', (w, h) => {
  const pages = readPoem({ ...SONG, text: ('风急天高猿啸，' + '无边落木。').repeat(24) }, w, h);
  for (const { L } of pages) {
    expect(L.words.x).toBeGreaterThanOrEqual(0);
    expect(L.words.y + L.words.h).toBeLessThanOrEqual(h);
  }
  expect(pages.at(-1)!.L.fontSize).toBeGreaterThanOrEqual(Math.min(w, h) <= 390 && w !== 390 ? 9 : 12);
});

test('poured text never opens a column with a space', () => {
  const { lines } = pour(
    ['一二三', '四五', '六七八九'],
    [
      [1, 2, 3],
      [4, 5],
      [6, 7, 8, 9],
    ].map((l) => l.map(String)),
    3,
  );
  expect(lines).toEqual(['一二三', '四五　', '六七八', '九']);
});

test('舞 is drawn when its sentence comes, and the moon stays exactly where it was', () => {
  const pages = readPoem(SONG, 390, 844);
  const dance = pages.findIndex((p) => p.an.fresh?.includes('dance'));
  const dots = (i: number, id: string) => {
    const o = poemPainting(pages[i], 390, 844, [], pages[i - 1]);
    const sheet: Sheet = { dots: [], tag: '', w: 390, h: 844 };
    const x = createCanvas(10, 10).getContext('2d') as unknown as CanvasRenderingContext2D;
    o.paint(createPen(x, rng(o.seed!), palette(o.accent), 1.6, sheet), 390, 844);
    return sheet.dots.filter((d) => d.k === id).map((d) => [d.x, d.y]);
  };
  expect(dots(dance, 'dance').length).toBeGreaterThan(100);
  expect(dots(dance, 'moon').length).toBeGreaterThan(100);
  expect(dots(dance, 'moon')).toEqual(dots(0, 'moon'));
});

test.each(SCREENS)('every effect can be called into a picture at %i × %i', (w, h) => {
  const { room } = readPoem({ title: '', author: '', text: '床前明月光，疑是地上霜。' }, w, h)[0];
  for (const e of EFFECTS) {
    const b = guestPlace(e.id, w, h, room);
    expect(Math.min(b.w, b.h), e.id).toBeGreaterThan(60);
  }
});
