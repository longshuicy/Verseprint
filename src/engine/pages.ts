import { findEffect } from '../effects';
import type { PoemText } from '../poems/types';
import { analyze, parse, sentences, type Analysis } from './dictionary';
import type { Box } from './effect';
import { layout, type Layout } from './layout';

/** Beyond this a poem is read one sentence at a time. */
const LONG_CHARS = 62;
const LONG_LINES = 18;
/** A scene this full is split; one this short joins its neighbour. */
const SCENE_LINES = 4;
const SCENE_CHARS = 28;
const SCENE_MIN = 8;
/** Effects in one scene of a long poem: this sentence's, then the latest earlier ones. */
const SCENE_EFFECTS = 4;

/** What one screen shows: a whole poem, or one sentence of a long one. */
export interface Page {
  poem: PoemText;
  /** Columns of characters, right to left. */
  lines: string[];
  an: Analysis;
  L: Layout;
  /** The room kept for words. The same on every page of a poem, so the picture stays put. */
  room: Box;
}

function isLong(poem: PoemText): boolean {
  const lines = parse(poem.text, Infinity);
  return lines.length > LONG_LINES || lines.join('').length > LONG_CHARS;
}

const size = (lines: string[]) => lines.join('').length;
const fits = (lines: string[]) => lines.length <= SCENE_LINES && size(lines) <= SCENE_CHARS;

function split(lines: string[]): string[][] {
  if (fits(lines) || lines.length < 2) return [lines];
  const half = Math.ceil(lines.length / 2);
  return [...split(lines.slice(0, half)), ...split(lines.slice(half))];
}

/** A long poem cut into scenes at its sentences. No line is lost. */
export function scenesOf(text: string): string[][] {
  const out: string[][] = [];
  for (const part of sentences(text).flatMap(split)) {
    const last = out[out.length - 1];
    if (last && (size(last) < SCENE_MIN || size(part) < SCENE_MIN) && fits([...last, ...part]))
      last.push(...part);
    else out.push([...part]);
  }
  return out;
}

/** Run the lines on into columns of equal height, with a space between lines. */
export function pour<T>(
  lines: string[],
  marks: (T | null)[][],
  rows: number,
): { lines: string[]; marks: (T | null)[][] } {
  const out = { lines: [''], marks: [[]] as (T | null)[][] };
  const add = (char: string, mark: T | null) => {
    if (out.lines[out.lines.length - 1].length >= rows) {
      out.lines.push('');
      out.marks.push([]);
    }
    const i = out.lines.length - 1;
    // No column opens with a space.
    if (char === '　' && !out.lines[i]) return;
    out.lines[i] += char;
    out.marks[i].push(mark);
  };
  lines.forEach((line, i) => {
    if (i && out.lines[out.lines.length - 1].length < rows) add('　', null);
    [...line].forEach((char, j) => add(char, marks[i][j]));
  });
  return out;
}

/** The pages of a poem: one for a short poem; for a long one its scenes, then the whole text. */
export function readPoem(poem: PoemText, w: number, h: number): Page[] {
  if (!isLong(poem)) {
    const lines = parse(poem.text);
    const L = layout(lines, w, h, poem);
    return [{ poem, lines, an: analyze(lines, poem.title, poem.disabledEffects), L, room: L.words }];
  }

  const lines = parse(poem.text, Infinity);
  const whole = { ...analyze(lines, poem.title, poem.disabledEffects), steady: true };
  const rank = (id: string) => whole.ids.indexOf(id);
  const shown = new Set(whole.marks.flat());
  // Newest first. What only the title mentions comes before the first sentence.
  let earlier = whole.ids.filter((id) => !shown.has(id));
  let from = 0;
  const pages = scenesOf(poem.text).map((part): Omit<Page, 'room'> => {
    const marks = whole.marks.slice(from, from + part.length);
    const words = whole.words.slice(from, from + part.length);
    from += part.length;
    const fresh = [...new Set(marks.flat())].filter((id) => id !== null).sort((a, b) => rank(a) - rank(b));
    const ids = [...fresh];
    const taken = new Set(fresh.map((id) => findEffect(id)?.slot));
    // A dancer or a dream stands where an object would.
    if (taken.has('mind')) taken.add('obj');
    for (const id of earlier) {
      const slot = findEffect(id)?.slot;
      if (ids.length >= SCENE_EFFECTS || !slot || taken.has(slot)) continue;
      taken.add(slot);
      ids.push(id);
    }
    earlier = [...fresh, ...earlier.filter((id) => !fresh.includes(id))];
    return { poem, lines: part, an: { ...whole, marks, words, ids, fresh }, L: layout(part, w, h, poem) };
  });

  let best: Omit<Page, 'room'> | null = null;
  for (let rows = 6; rows <= 48; rows++) {
    const p = pour(lines, whole.marks, rows);
    const L = layout(p.lines, w, h, poem);
    if (best && L.adv <= best.L.adv) continue;
    const words = pour(lines, whole.words, rows).marks;
    best = { poem, lines: p.lines, an: { ...whole, marks: p.marks, words }, L };
  }
  pages.push(best!);

  const x = Math.min(...pages.map((p) => p.L.words.x));
  const { y } = pages[0].L.words;
  const room = {
    x,
    y,
    w: pages[0].L.right - x,
    h: Math.max(...pages.map((p) => p.L.words.h)),
  };
  return pages.map((p) => ({ ...p, room }));
}
