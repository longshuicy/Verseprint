import { hash } from '../engine/math';
import { BEDS, type Bed } from './synth';

/** Short sounds an effect can make when it is tapped. */
export type Voice = 'bell' | 'strum' | 'drop';

/** What an effect may name in its `sound` field. A bed also plays quietly while the effect is in view. */
export type Sound = Bed | Voice;

/** More beds than this at once turn to noise. */
const MOST_BEDS = 2;

export const isBed = (s: Sound): s is Bed => (BEDS as readonly string[]).includes(s);

/** 宫商角徵羽 from a low D, as MIDI notes. Any two of them sound well together. */
export const NOTES = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72];

/** The note of a character. The same character always has the same one. */
export const noteOf = (key: string) => NOTES[hash(key) % NOTES.length];

export const pitchOf = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** The beds for a scene. Too many, and the ones first in BEDS win. */
export function bedsFor(sounds: (Sound | undefined)[]): Bed[] {
  return BEDS.filter((b) => sounds.includes(b)).slice(0, MOST_BEDS);
}
