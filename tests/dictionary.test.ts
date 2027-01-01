import { describe, expect, test } from 'vitest';
import { EFFECTS } from '../src/effects';
import { analyze, parse, runsOf } from '../src/engine/dictionary';

const idsOf = (text: string, title = '', disabled?: string[]) => analyze(parse(text), title, disabled).ids;

test('59 effects are on the 字库 page, with unique ids and characters', () => {
  expect(EFFECTS.filter((e) => e.group)).toHaveLength(59);
  expect(new Set(EFFECTS.map((e) => e.id)).size).toBe(EFFECTS.length);
  const chars = EFFECTS.flatMap((e) => [...(e.chars ?? '')]);
  expect(chars.filter((c, i) => chars.indexOf(c) !== i)).toEqual([]);
});

test('no phrase belongs to two effects', () => {
  const phrases = EFFECTS.flatMap((e) => e.phrases ?? []);
  expect(phrases.filter((p, i) => phrases.indexOf(p) !== i)).toEqual([]);
});

test('parse drops notes and punctuation', () => {
  expect(parse('床前明月光，（一作看）疑是地上霜。\n举头')).toEqual(['床前明月光', '疑是地上霜', '举头']);
});

describe('meaning before characters', () => {
  test.each([
    ['揽镜空怜双鬓雪', 'hair', 'snow'],
    ['朝如青丝暮成雪', 'hair', 'cloud'],
    ['华发如此星星', 'hair', 'none'],
    ['儿童鹤发翁', 'hair', 'crane'],
    ['两鬓可怜青', 'hair', 'none'],
    ['春来发几枝', null, 'hair'],
    ['青丝勒马', 'horse', 'hair'],
    ['长安城头头白乌', null, 'hair'],
    ['回首向来萧瑟处', null, 'gather'],
    ['两岸猿声啼不住', 'water', 'gather'],
    ['千里江陵一日还', 'gather', 'sun'],
    ['还是旧时游上苑', null, 'gather'],
    ['西出阳关无故人', 'city', 'sun'],
    ['无边落木萧萧下', 'leaf', 'forest'],
    ['江山如画一时多少英雄', null, 'flower'],
    ['带月荷锄归', 'moon', 'lotus'],
    ['亭亭玉立', null, 'pavilion'],
    ['帘卷西风', 'curtain', 'book'],
    ['春风不度玉门关', 'city', 'tower'],
    ['花甲方惊在眼前', null, 'flower'],
    ['烟花三月下扬州', 'flower', 'moon'],
    ['白发云上游', 'cloud', 'none'],
    ['江州司马青衫湿', null, 'horse'],
  ])('%s', (line, present, absent) => {
    const ids = idsOf(line);
    if (present) expect(ids).toContain(present);
    expect(ids).not.toContain(absent);
  });

  test('重阳 has white hair, cloud and wine, but no sun, flower or snow', () => {
    const ids = idsOf(
      '重阳早岁本无缘，花甲方惊在眼前。揽镜空怜双鬓雪，摊书不觉几云烟。古人九日开怀饮，今我一樽趁兴颠。窃喜浮生痴骨在，犹能赓和续新篇。',
      '重阳',
    );
    expect(ids).toEqual(expect.arrayContaining(['hair', 'cloud', 'wine']));
    for (const id of ['sun', 'flower', 'snow']) expect(ids).not.toContain(id);
  });
});

test('titles follow the same phrases, quiet ones too', () => {
  expect(idsOf('人生得意', '白发')).toEqual(['hair']);
  expect(idsOf('千里江陵一日还', '早发白帝城')).not.toContain('hair');
});

test('disabledEffects silences one effect', () => {
  expect(idsOf('千山鸟飞绝')).toContain('geese');
  expect(idsOf('千山鸟飞绝', '', ['geese'])).toEqual(['mountain']);
});

describe('a phrase is one word to tap', () => {
  const wordsOf = (line: string) => {
    const { marks, words } = analyze([line]);
    return runsOf(line, marks[0], words[0])
      .filter((r) => r.id)
      .map((r) => r.text);
  };
  test.each([
    ['揽镜空怜双鬓雪', ['镜', '怜', '双鬓雪']],
    ['夕阳斜阳', ['夕阳', '斜阳']],
    ['萋萋萋萋', ['萋萋', '萋萋']],
    ['江水', ['江', '水']],
  ])('%s', (line, expected) => expect(wordsOf(line)).toEqual(expected));
});
