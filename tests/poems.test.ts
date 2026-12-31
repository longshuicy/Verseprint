import fs from 'node:fs';
import { expect, test } from 'vitest';
import { findEffect } from '../src/effects';
import { selectPoems } from '../src/poems/classicsApi';
import { sealOf } from '../src/poems/seal';
import { PoemFile } from '../src/poems/types';

test.each(fs.readdirSync('public/poems'))('%s is valid', (name) => {
  const { poems } = PoemFile.parse(JSON.parse(fs.readFileSync(`public/poems/${name}`, 'utf8')));
  expect(new Set(poems.map((p) => p.id)).size).toBe(poems.length);
  expect(new Set(poems.map((p) => p.order)).size).toBe(poems.length);
  for (const p of poems) for (const id of p.disabledEffects ?? []) expect(findEffect(id), id).toBeDefined();
});

test('API poems skip duplicates and poems too long to show', () => {
  const have = [{ id: 'classic-01', title: '静夜思', author: '李白', text: '床前明月光，疑是地上霜。' }];
  const chosen = selectPoems(
    [
      { title: '静夜思', author: '李白', text: '床前看月光，疑是地上霜。' },
      { title: '夜思', author: '李白', text: '床前明月光，疑是地上霜。' },
      { title: '长恨歌', author: '白居易', text: '汉皇重色思倾国，'.repeat(40) },
      { title: '无题', author: '李商隐', text: '昨夜星辰昨夜风，画楼西畔桂堂东。' },
      { title: '无题', author: '李商隐', text: '相见时难别亦难，东风无力百花残。' },
    ],
    have,
  );
  expect(chosen.map((p) => p.text.slice(0, 4))).toEqual(['昨夜星辰', '相见时难']);
  expect(chosen[0].id).not.toBe(chosen[1].id);
});

test('a seal carries a real name of two or three characters', () => {
  expect(['李白', '李清照'].map(sealOf)).toEqual(['李白', '李清照']);
  for (const name of ['无名氏', '不详', '张', '赵令', '杨敬述进', ''])
    expect(sealOf(name), name).toBeUndefined();
});
