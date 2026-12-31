import { describe, expect, test } from 'vitest';
import { bedsFor, noteOf, NOTES, pitchOf } from '../src/audio/sound';
import { bed, BEDS, bell, drop, pluck, tick } from '../src/audio/synth';

const RATE = 22050;
const level = (s: Float32Array) => Math.sqrt(s.reduce((sum, v) => sum + v * v, 0) / s.length);

/** Strength of one frequency. */
function strength(s: Float32Array, freq: number): number {
  let re = 0;
  let im = 0;
  for (let i = 0; i < s.length; i++) {
    const a = (2 * Math.PI * freq * i) / RATE;
    re += s[i] * Math.cos(a);
    im += s[i] * Math.sin(a);
  }
  return Math.hypot(re, im);
}

test.each(NOTES)('string %i is in tune to within 8 cents', (note) => {
  const s = pluck(pitchOf(note), RATE).slice(0, RATE * 1.5);
  const cents = Array.from({ length: 81 }, (_, i) => i - 40);
  const heard = cents.map((c) => strength(s, pitchOf(note) * 2 ** (c / 1200)));
  expect(Math.abs(cents[heard.indexOf(Math.max(...heard))])).toBeLessThanOrEqual(8);
});

test.each<[string, Float32Array]>([
  ['pluck', pluck(220, RATE)],
  ['bell', bell(196, RATE)],
  ['drop', drop(620, RATE)],
  ['tick', tick(RATE)],
])('%s is clean and dies away', (_, s) => {
  expect(s.every((v) => Math.abs(v) <= 1)).toBe(true);
  expect(level(s.slice(-s.length / 10))).toBeLessThan(level(s.slice(0, s.length / 10)) / 10);
  expect(Math.abs(s[s.length - 1])).toBeLessThan(0.001);
});

describe.each(BEDS)('%s', (name) => {
  const s = bed(name, RATE);
  test('is audible, clean and the same every time', () => {
    expect(s.every((v) => Math.abs(v) <= 1)).toBe(true);
    expect(level(s)).toBeGreaterThan(0.03);
    expect(bed(name, RATE)).toEqual(s);
  });
  test('repeats without a click', () => {
    let step = 0;
    for (let i = 1; i < s.length; i++) step = Math.max(step, Math.abs(s[i] - s[i - 1]));
    expect(Math.abs(s[0] - s[s.length - 1])).toBeLessThanOrEqual(step);
    const near = RATE / 2;
    expect(level(s.slice(0, near)) / level(s.slice(-near))).toBeGreaterThan(0.4);
    expect(level(s.slice(0, near)) / level(s.slice(-near))).toBeLessThan(2.5);
  });
});

test('a character keeps its note', () => {
  expect(noteOf('月')).toBe(noteOf('月'));
  expect(NOTES).toContain(noteOf('风'));
});

test('a scene has at most two beds, without repeats', () => {
  expect(bedsFor(['wind', undefined, 'wind', 'bell'])).toEqual(['wind']);
  expect(bedsFor(['wind', 'water', 'waves', 'rain'])).toEqual(['rain', 'waves']);
  expect(bedsFor([])).toEqual([]);
});
