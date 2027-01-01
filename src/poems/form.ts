/** 体裁: the forms a poem can have, in the order they are offered. */
export const FORMS = ['五绝', '七绝', '五律', '七律', '古体', '词'] as const;
export type Form = (typeof FORMS)[number];

/** What chinese-poetry calls them. Its other tags are subjects, or 乐府, which can have any shape. */
const TAGGED: Record<string, Form> = {
  五言绝句: '五绝',
  七言绝句: '七绝',
  五言律诗: '五律',
  七言律诗: '七律',
  五言古诗: '古体',
  七言古诗: '古体',
};

/**
 * The form of a 诗. A tag wins, because 望岳 has the shape of a 律诗 and is not one. Without a tag it is
 * judged by the number and length of its lines alone, not by tones or rhyme.
 * A 词 cannot be told this way: 浣溪沙 has even lines too.
 */
export function formOf(text: string, tags: readonly string[] = []): Form {
  const tag = tags.find((t) => Object.hasOwn(TAGGED, t));
  if (tag) return TAGGED[tag];
  const lines = text.match(/[\u3400-\u9fff]+/g) ?? [];
  const size = lines[0]?.length;
  if ((size !== 5 && size !== 7) || lines.some((l) => l.length !== size)) return '古体';
  if (lines.length === 4) return size === 5 ? '五绝' : '七绝';
  if (lines.length === 8) return size === 5 ? '五律' : '七律';
  return '古体';
}
