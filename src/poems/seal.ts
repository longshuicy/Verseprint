/** Not names: the collection's words for “unknown” and for a man known only by where he lived. */
const NAMELESS = ['无名氏', '不详', '佚名', '西鄙人'];

/** The author's name as a seal, if it is a whole name that fits one. */
export function sealOf(author: string): string | undefined {
  // 赵令 is 赵令畤 with its last, rare character missing from the source.
  if (NAMELESS.includes(author) || author === '赵令') return undefined;
  return /^[\u4e00-\u9fff]{2,3}$/.test(author) ? author : undefined;
}
