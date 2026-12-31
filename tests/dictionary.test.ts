import { describe, expect, test } from 'vitest';
import { EFFECTS } from '../src/effects';
import { analyze, parse } from '../src/engine/dictionary';

const idsOf = (text: string, title = '', disabled?: string[]) => analyze(parse(text), title, disabled).ids;

test('60 effects are on the 字库 page, with unique ids and characters', () => {
  expect(EFFECTS.filter((e) => e.group)).toHaveLength(60);
  expect(new Set(EFFECTS.map((e) => e.id)).size).toBe(EFFECTS.length);
  const chars = EFFECTS.flatMap((e) => [...(e.chars ?? '')]);
  expect(chars.filter((c, i) => chars.indexOf(c) !== i)).toEqual([]);
});

test('parse drops notes and punctuation', () => {
  expect(parse('床前明月光，（一作看）疑是地上霜。\n举头')).toEqual(['床前明月光', '疑是地上霜', '举头']);
});

describe('meaning before characters', () => {
  test.each([
    ['揽镜空怜双鬓雪', 'hair', 'snow'],
    ['花甲方惊在眼前', null, 'flower'],
    ['烟花三月下扬州', 'flower', 'moon'],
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

test('disabledEffects silences one effect', () => {
  expect(idsOf('千山鸟飞绝')).toContain('geese');
  expect(idsOf('千山鸟飞绝', '', ['geese'])).toEqual(['mountain']);
});
