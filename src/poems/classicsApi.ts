import { z } from 'zod';
import { hash } from '../engine/math';
import { getJson } from './files';
import { formOf } from './form';
import { sealOf } from './seal';
import type { Poem } from './types';

/**
 * Classics come from the open chinese-poetry collection (MIT), served as JSON by jsDelivr.
 * The commit is pinned so a poem, and the picture seeded from it, never changes between visits.
 */
const COMMIT = 'b8594f81a89752241442f2ce267d6f66f96704ee';
const MIRRORS = [
  `https://cdn.jsdelivr.net/gh/chinese-poetry/chinese-poetry@${COMMIT}/`,
  `https://raw.githubusercontent.com/chinese-poetry/chinese-poetry/${COMMIT}/`,
];
const TANG = '全唐诗/唐诗三百首.json';
const SONG = '宋词/宋词三百首.json';

/** The longest 宋词三百首 has 239. Beyond that the whole text would be too small to read on one screen. */
const MAX_CHARS = 240;

const Tang = z.array(
  z.object({
    title: z.string(),
    author: z.string(),
    paragraphs: z.array(z.string()),
    tags: z.array(z.string()).optional(),
  }),
);
const Song = z.array(z.object({ rhythmic: z.string(), author: z.string(), paragraphs: z.array(z.string()) }));

async function fromMirrors<T>(path: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
  let failure: unknown;
  for (const base of MIRRORS)
    try {
      return await getJson(base + encodeURI(path), schema, signal);
    } catch (e) {
      if (signal?.aborted) throw e;
      failure = e;
    }
  throw failure;
}

const onlyHan = (s: string) => s.replace(/[^\u4e00-\u9fff]/g, '');

/** Short enough, and is not one of the poems we already have. */
export function selectPoems(found: Omit<Poem, 'id'>[], have: readonly Poem[]): Poem[] {
  const opening = (p: { text: string }) => onlyHan(p.text).slice(0, 5);
  const named = (p: { title: string; author: string }) => `${p.author}·${p.title}`;
  const openings = new Set(have.map(opening));
  const names = new Set(have.map(named));
  const out: Poem[] = [];
  for (const p of found) {
    const length = onlyHan(p.text).length;
    // Only featured poems are matched by name: 无题 by 李商隐 is several different poems.
    if (length < 2 || length > MAX_CHARS || names.has(named(p)) || openings.has(opening(p))) continue;
    openings.add(opening(p));
    out.push({ ...p, seal: sealOf(p.author), id: hash(named(p) + p.text).toString(36) });
  }
  return out;
}

export async function fetchClassics(have: readonly Poem[], signal?: AbortSignal): Promise<Poem[]> {
  const [{ Converter }, tang, song] = await Promise.all([
    // The Tang file is in traditional characters; the dictionary and the design use simplified.
    import('opencc-js/t2cn'),
    fromMirrors(TANG, Tang, signal),
    fromMirrors(SONG, Song, signal),
  ]);
  const simplify = Converter({ from: 't', to: 'cn' });
  return selectPoems(
    [
      ...tang.map((p) => ({
        title: simplify(p.title),
        author: simplify(p.author),
        text: simplify(p.paragraphs.join('')),
        form: formOf(p.paragraphs.join(''), p.tags),
      })),
      ...song.map((p) => ({
        title: p.rhythmic,
        author: p.author,
        text: p.paragraphs.join(''),
        form: '词' as const,
      })),
    ],
    have,
  );
}
