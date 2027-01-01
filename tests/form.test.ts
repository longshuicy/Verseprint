import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { formOf } from '../src/poems/form';
import { PoemFile } from '../src/poems/types';

const lines = (n: number, size: number) => ('春'.repeat(size) + '，').repeat(n);

test('even lines give the form of an untagged poem', () => {
  expect(formOf(lines(4, 5))).toBe('五绝');
  expect(formOf(lines(4, 7))).toBe('七绝');
  expect(formOf(lines(8, 5))).toBe('五律');
  expect(formOf(lines(8, 7))).toBe('七律');
});

test('any other shape is 古体', () => {
  expect(formOf(lines(6, 5))).toBe('古体');
  expect(formOf(lines(4, 6))).toBe('古体');
  expect(formOf('君不见黄河之水天上来，奔流到海不复回。')).toBe('古体');
  expect(formOf('')).toBe('古体');
});

test('a tag for the form wins over the shape, and other tags are ignored', () => {
  expect(formOf(lines(8, 5), ['唐诗三百首', '五言古诗'])).toBe('古体');
  expect(formOf(lines(4, 7), ['唐诗三百首', '乐府'])).toBe('七绝');
});

test('the poems by 阿白 get the right forms', () => {
  const { poems } = PoemFile.parse(JSON.parse(readFileSync('public/poems/abai.json', 'utf8')));
  expect(poems.slice(0, 5).map((p) => p.form ?? formOf(p.lines.join('')))).toEqual([
    '七绝',
    '七律',
    '七律',
    '七绝',
    '七绝',
  ]);
});
