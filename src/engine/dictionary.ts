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

/** Match phrases in one line. undefined: nothing matched. null: matched, but stays quiet. */
function matchPhrases(line: string): (string | null | undefined)[] {
  const m = new Array<string | null | undefined>(line.length).fill(undefined);
  for (const { text, id } of PHRASES)
    for (let i = line.indexOf(text); i >= 0; i = line.indexOf(text, i + 1)) {
      if (m.slice(i, i + text.length).every((v) => v === undefined)) m.fill(id, i, i + text.length);
    }
  return m;
}

/** Decide what a poem draws. `disabled` silences effects that are wrong for this one poem. */
export function analyze(lines: string[], title = '', disabled: readonly string[] = []): Analysis {
  const found = new Set<string>();
  const marks = lines.map((line) =>
    matchPhrases(line).map((v, i) => {
      const id = v === undefined ? (CHARS.get(line[i]) ?? null) : v;
      if (id === null || disabled.includes(id)) return null;
      found.add(id);
      return id;
    }),
  );
  // In a title only phrases count: a single character there is too often part of a name.
  for (const id of matchPhrases(title)) if (id && !disabled.includes(id)) found.add(id);

  const ids = [...found].sort((a, b) => rank(a) - rank(b));
  const lead = ids[0] ?? 'none';
  return { marks, ids, lead, accent: effectColor(lead) };
}

export function effectColor(id: string): string {
  return TONES[findEffect(id)?.tone ?? 'silver'];
}
