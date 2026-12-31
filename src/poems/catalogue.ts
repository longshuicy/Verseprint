import { findEffect } from '../effects';
import { analyze, parse } from '../engine/dictionary';
import type { Poem } from './types';

/** What the 目录 is narrowed to. Empty strings narrow nothing. */
export interface Filter {
  /** Part of a title, an author or a line. */
  query: string;
  poet: string;
  /** The name of an effect the poem draws, such as 月. */
  scene: string;
}

export const NO_FILTER: Filter = { query: '', poet: '', scene: '' };

/** Poets with fewer poems than this share one name, so the row of poets stays short. */
const OWN_NAME = 3;
const OTHERS = '其他';

interface Reading {
  first: string;
  scenes: Set<string>;
}

/** Reading a poem is slow enough to notice over hundreds of them, so each is read once. */
const readings = new WeakMap<Poem, Reading>();

function read(poem: Poem): Reading {
  let reading = readings.get(poem);
  if (!reading) {
    const lines = parse(poem.text, Infinity);
    const { ids } = analyze(lines, poem.title, poem.disabledEffects);
    reading = { first: lines[0] ?? '', scenes: new Set(ids.map((id) => findEffect(id)!.label)) };
    readings.set(poem, reading);
  }
  return reading;
}

/** The opening line. Many 词 share a title, so the title alone does not tell them apart. */
export const firstLine = (poem: Poem) => read(poem).first;

/** How many poems have each value, most first. */
function tally(values: string[]): Map<string, number> {
  const count = new Map<string, number>();
  for (const v of values) count.set(v, (count.get(v) ?? 0) + 1);
  return new Map([...count].sort((a, b) => b[1] - a[1]));
}

export interface Catalogue {
  poems: Poem[];
  /**
   * Choices found in the poems themselves, most poems first. Each leads to at least one poem, or is the
   * current choice. Empty when every poem has the same one, because then there is nothing to choose.
   */
  poets: string[];
  scenes: string[];
}

export function catalogue(all: readonly Poem[], filter: Filter): Catalogue {
  const count = tally(all.map((p) => p.author));
  const poetOf = (p: Poem) => (count.get(p.author)! >= OWN_NAME ? p.author : OTHERS);
  const scenesOf = (p: Poem) => [...read(p).scenes];

  const query = filter.query.trim();
  const byPoet = (p: Poem) => !filter.poet || poetOf(p) === filter.poet;
  const byScene = (p: Poem) => !filter.scene || read(p).scenes.has(filter.scene);
  const found = all.filter((p) => !query || [p.title, p.author, p.text].some((s) => s.includes(query)));

  // The order comes from all the poems, so choices do not jump about while filtering.
  const offer = (every: string[], usable: string[], current: string) => {
    const names = [...tally(every).keys()];
    const left = new Set(usable).add(current);
    return names.length > 1 ? names.filter((n) => left.has(n)) : [];
  };
  const poets = offer(all.map(poetOf), found.filter(byScene).map(poetOf), filter.poet);

  return {
    poems: found.filter((p) => byPoet(p) && byScene(p)),
    // 其他 is not a poet, so it goes last however many poems it has.
    poets: [...poets.filter((p) => p !== OTHERS), ...poets.filter((p) => p === OTHERS)],
    scenes: offer(all.flatMap(scenesOf), found.filter(byPoet).flatMap(scenesOf), filter.scene),
  };
}
