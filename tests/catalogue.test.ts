import { expect, test } from 'vitest';
import { EFFECTS } from '../src/effects';
import { catalogue, firstLine, NO_FILTER } from '../src/poems/catalogue';
import type { Poem } from '../src/poems/types';

const poem = (id: string, author: string, title: string, text: string): Poem => ({ id, author, title, text });
const all = [
  poem('a', '王维', '杂诗', '君自故乡来，应知故乡事。'),
  poem('b', '李白', '静夜思', '床前明月光，疑是地上霜。'),
  poem('c', '李白', '独坐', '相看两不厌，只有敬亭山。'),
  poem('d', '李白', '月下独酌', '举杯邀明月，对影成三人。'),
];
const find = (change: Partial<typeof NO_FILTER>) => catalogue(all, { ...NO_FILTER, ...change });
const ids = (change: Partial<typeof NO_FILTER>) => find(change).poems.map((p) => p.id);

test('scene names are unique, so each one means a single effect', () => {
  const labels = EFFECTS.map((e) => e.label);
  expect(new Set(labels).size).toBe(labels.length);
});

test('scenes come from what the poems draw, most poems first', () => {
  const { scenes } = find({});
  expect(scenes[0]).toBe('月');
  expect(scenes).toEqual(expect.arrayContaining(['霜', '山']));
  expect(scenes).not.toContain('雪');
});

test('a set with one poet offers no poets, but still offers scenes', () => {
  const { poets, scenes } = catalogue(all.slice(1), NO_FILTER);
  expect(poets).toEqual([]);
  expect(scenes).toContain('月');
});

test('no filter keeps every poem in order', () => {
  expect(ids({})).toEqual(['a', 'b', 'c', 'd']);
});

test('search looks in titles, authors and lines', () => {
  expect(ids({ query: '静夜' })).toEqual(['b']);
  expect(ids({ query: ' 王维 ' })).toEqual(['a']);
  expect(ids({ query: '敬亭' })).toEqual(['c']);
  expect(ids({ query: '没有的字' })).toEqual([]);
});

test('poets with few poems are found under 其他', () => {
  expect(find({}).poets).toEqual(['李白', '其他']);
  expect(ids({ poet: '其他' })).toEqual(['a']);
});

test('filters combine, and only choices that lead somewhere are offered', () => {
  expect(ids({ poet: '李白', scene: '月' })).toEqual(['b', 'd']);
  expect(find({ scene: '月' }).poets).toEqual(['李白']);
  expect(find({ poet: '其他' }).scenes).toEqual([]);
  // The current choice stays, so it can be cleared.
  expect(find({ query: '王维', poet: '李白', scene: '月' })).toEqual({
    poems: [],
    forms: [],
    poets: ['李白'],
    scenes: ['月'],
  });
});

test('forms are offered in their own order, and narrow the other choices', () => {
  const forms = (['词', '五律', '五绝', '五绝'] as const).map((form, i) => ({ ...all[i], form }));
  expect(catalogue(forms, NO_FILTER).forms).toEqual(['五绝', '五律', '词']);
  expect(catalogue(forms, { ...NO_FILTER, scene: '月' }).forms).toEqual(['五绝', '五律']);
  const found = catalogue(forms, { ...NO_FILTER, form: '词' });
  expect(found.poems.map((p) => p.id)).toEqual(['a']);
  expect(found.poets).toEqual(['其他']);
});

test('a row shows the first line without punctuation', () => {
  expect(firstLine(all[1])).toBe('床前明月光');
});
