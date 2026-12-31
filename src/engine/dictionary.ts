import { EFFECTS, findEffect } from '../effects';
import type { Slot } from './effect';
import { TONES } from './palette';
import { QUIET } from './quiet';

const MAX_LINE = 14;
const MAX_LINES = 18;
const SLOTS: Slot[] = ['far', 'sky', 'ground', 'obj', 'wing', 'air', 'mind'];

/** Lower rank leads: it colours the poem and wins ties. */
function rank(id: string): number {
  const e = findEffect(id);
  if (!e) return Infinity;
  if (e.lead != null) return e.lead;
  return 1000 * (e.slot ? SLOTS.indexOf(e.slot) + 1 : 99) + (e.slotOrder ?? 0);
}

interface Phrase {
  text: string;
  /** null keeps the characters still. */
  id: string | null;
}

/** Longest first. At equal length an effect beats a quiet phrase, and the stronger effect wins. */
const PHRASES: Phrase[] = [
  ...EFFECTS.flatMap((e) => (e.phrases ?? []).map((text): Phrase => ({ text, id: e.id }))),
  ...QUIET.map((text): Phrase => ({ text, id: null })),
].sort(
  (a, b) =>
    b.text.length - a.text.length ||
    Number(a.id === null) - Number(b.id === null) ||
    (a.id && b.id ? rank(a.id) - rank(b.id) : 0),
);

const CHARS = new Map(EFFECTS.flatMap((e) => [...(e.chars ?? '')].map((c) => [c, e.id] as const)));

const withoutNotes = (text: string) => text.replace(/[（(][^）)]*[）)]/g, '');

/** Split into lines, dropping bracketed notes and punctuation. Very long lines wrap. */
export function parse(text: string, maxLines = MAX_LINES): string[] {
  return withoutNotes(text)
    .split(/[\s，。！？；、：,.!?;:"“”‘’《》「」]+/)
    .filter(Boolean)
    .flatMap((l) => l.match(new RegExp(`.{1,${MAX_LINE}}`, 'gu')) ?? [])
    .slice(0, maxLines);
}

/** The same lines as `parse`, grouped by sentence. */
export function sentences(text: string): string[][] {
  return withoutNotes(text)
    .split(/(?<=[。！？!?\n])/)
    .map((s) => parse(s, Infinity))
    .filter((lines) => lines.length);
}

export interface Analysis {
  /** Effect id behind each character, line by line. */
  marks: (string | null)[][];
  /** Number of the word each marked character belongs to, so the characters of a phrase act as one. */
  words: (number | null)[][];
  /** Effects in the poem, strongest first. */
  ids: string[];
  /** The effect that colours the poem. */
  lead: string;
  accent: string;
  /** In one scene of a long poem: the effects of this sentence. They win over those carried along. */
  fresh?: string[];
  /** Draw every effect the same way whatever else is in the scene, so it can stay from page to page. */
  steady?: boolean;
}

/** Match phrases in one line. Every character of a phrase shares one match; undefined: nothing matched. */
function matchPhrases(line: string): (Phrase | undefined)[] {
  const m = new Array<Phrase | undefined>(line.length).fill(undefined);
  for (const { text, id } of PHRASES)
    for (let i = line.indexOf(text); i >= 0; i = line.indexOf(text, i + 1)) {
      if (m.slice(i, i + text.length).every((v) => v === undefined)) m.fill({ text, id }, i, i + text.length);
    }
  return m;
}

/** Decide what a poem draws. `disabled` silences effects that are wrong for this one poem. */
export function analyze(lines: string[], title = '', disabled: readonly string[] = []): Analysis {
  const found = new Set<string>();
  const marks: Analysis['marks'] = [];
  const words: Analysis['words'] = [];
  let word = 0;
  for (const line of lines) {
    const matches = matchPhrases(line);
    const ids = matches.map((m, i) => {
      const id = m ? m.id : (CHARS.get(line[i]) ?? null);
      return id === null || disabled.includes(id) ? null : id;
    });
    for (const id of ids) if (id) found.add(id);
    marks.push(ids);
    words.push(
      ids.map((id, i) => {
        if (!id) return null;
        return matches[i] && matches[i] === matches[i - 1] ? word : ++word;
      }),
    );
  }
  // In a title only phrases count: a single character there is too often part of a name.
  for (const m of matchPhrases(title)) if (m?.id && !disabled.includes(m.id)) found.add(m.id);

  const ids = [...found].sort((a, b) => rank(a) - rank(b));
  const lead = ids[0] ?? 'none';
  return { marks, words, ids, lead, accent: effectColor(lead) };
}

/** A stretch of one column that is shown, and tapped, as one piece. */
export interface Run {
  text: string;
  /** null for plain text. */
  id: string | null;
  word: number | null;
}

/** Cut one column into its words and the plain text between them. */
export function runsOf(line: string, marks: (string | null)[], words: (number | null)[]): Run[] {
  const out: Run[] = [];
  [...line].forEach((char, j) => {
    const last = out[out.length - 1];
    if (last && last.word === words[j]) last.text += char;
    else out.push({ text: char, id: marks[j], word: words[j] });
  });
  return out;
}

export function effectColor(id: string): string {
  return TONES[findEffect(id)?.tone ?? 'silver'];
}
