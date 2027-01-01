import { createCanvas } from '@napi-rs/canvas';
import { expect, test, vi } from 'vitest';
import { ARRIVE, BURST_LENGTH, flightAt, hushOf, pushOf, startBurst, waveAt } from '../src/engine/burst';
import { rng } from '../src/engine/math';
import { paintDots, still } from '../src/engine/motion';
import type { Dot } from '../src/engine/pen';
import { ringAt } from '../src/engine/tree';

vi.stubGlobal('document', { createElement: () => createCanvas(1, 1) });

const dot = (x: number, y: number, k: string): Dot => ({
  x,
  y,
  r: 1,
  a: 1,
  c: '#000000',
  k,
  s: false,
  p: 0.5,
});
const letter = { char: '月', x: 100, y: 400, size: 40, color: '#336699' };

test('ink leaves from the character and lands on its own effect', () => {
  const b = startBurst(
    'moon',
    [dot(200, 90, 'moon'), dot(220, 110, 'moon'), dot(9, 9, 'water')],
    [letter],
    rng(1),
  );
  expect([b.x, b.y]).toEqual([210, 100]);
  expect(b.flights.length).toBeGreaterThan(50);
  for (const f of b.flights) {
    expect(Math.hypot(f.from[0] - 100, f.from[1] - 400)).toBeLessThan(40);
    expect([200, 220]).toContain(f.to[0]);
    const end = flightAt(f, f.end)!;
    expect(end.x).toBeCloseTo(f.to[0]);
    expect(flightAt(f, f.end + 0.01)).toBeNull();
  }
});

test('ink gathers back into the character when its effect is not in the picture', () => {
  const b = startBurst('moon', [dot(9, 9, 'water')], [letter], rng(1));
  expect(b.flights.length).toBeGreaterThan(50);
  expect(b.flights.every((f) => f.to === f.from)).toBe(true);
});

test('every character of a phrase sends its ink', () => {
  const b = startBurst('moon', [dot(200, 90, 'moon')], [letter, { ...letter, y: 500 }], rng(1));
  const near = (y: number) => b.flights.filter((f) => Math.abs(f.from[1] - y) < 40).length;
  expect(near(400)).toBeGreaterThan(50);
  expect(near(500)).toBe(near(400));
});

test('a burst starts and ends at rest', () => {
  for (const age of [0, BURST_LENGTH]) {
    expect(pushOf(age)).toBeCloseTo(1, 1);
    expect(hushOf(age)).toBeCloseTo(0, 5);
    expect(waveAt(age, 200)).toBeCloseTo(0, 5);
  }
  expect(pushOf(ARRIVE + 0.4)).toBeGreaterThan(3);
});

test('tapping a tree finds rings from the centre outwards', () => {
  const poems = Array.from({ length: 25 }, (_, i) => ({
    title: `${i}`,
    author: '',
    text: '床前明月光疑是地上霜',
  }));
  for (const angle of [0, 1, 2.5, -2]) {
    const hits = [];
    for (let r = 0; r < 174; r += 0.5)
      hits.push(ringAt(poems, 172, Math.cos(angle) * r, Math.sin(angle) * r));
    const found = hits.filter((i) => i >= 0);
    expect(found).toEqual([...found].sort((a, b) => a - b));
    expect(new Set(found).size).toBe(25);
  }
  expect(ringAt(poems, 172, 260, 0)).toBe(-1);
});

test('pointing at a word wakes only its own effect', () => {
  const ctx = createCanvas(300, 200).getContext('2d') as unknown as CanvasRenderingContext2D;
  const arc = vi.spyOn(ctx, 'arc');
  const dots = [dot(200, 90, 'moon'), dot(9, 9, 'water')];
  const rest = { x: 0, y: 0, strength: 0 };
  paintDots(ctx, dots, 0, 200, 1, null, rest, () => still, {}, new Map([['moon', 1]]));
  const radius = Object.fromEntries(arc.mock.calls.map(([x, , r]) => [x, r]));
  expect(radius[200]).toBeGreaterThan(1);
  expect(radius[9]).toBe(1);
});
