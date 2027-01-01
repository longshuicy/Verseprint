import { SONG, type Face } from './fonts';
import { clamp, PI, type Rng } from './math';
import type { Dot } from './pen';

/** Seconds from the tap until the character's ink reaches its picture. */
export const ARRIVE = 0.85;
/** Seconds until a burst has completely died down. */
export const BURST_LENGTH = 7.5;
const WAVE_SPEED = 620;

/** What a tapped word sets off in the picture. */
export interface Burst {
  /** Effect id that was tapped. */
  id: string;
  /** Seconds since the tap. */
  age: number;
  /** Middle of the effect's dots. The ripple starts here. */
  x: number;
  y: number;
  flights: Flight[];
  color: string;
  /** The effect was not in the picture. These dots of it stay for a while, then leave. */
  guests: Dot[];
}

/** One fleck of ink on its way from the character to the picture. */
export interface Flight {
  from: [number, number];
  via: [number, number];
  to: [number, number];
  r: number;
  /** Seconds after the tap. */
  start: number;
  end: number;
}

export interface Letter {
  char: string;
  /** Centre of the character. */
  x: number;
  y: number;
  size: number;
  color: string;
  /** 宋体 if left out. */
  face?: Face;
}

const smooth = (t: number) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

/** How much harder the tapped effect moves: 1 at rest, up to 5. */
export const pushOf = (age: number) =>
  age < ARRIVE ? 1 : 1 + 4 * smooth((age - ARRIVE) / 0.35) * Math.pow(0.3, age - ARRIVE);

/** How far the rest of the picture steps back, 0..1. */
export const hushOf = (age: number, guest = false) =>
  smooth(age / 0.4) * (1 - smooth((age - (guest ? 5.4 : 2)) / 1.4));

/** How present a called-in effect is, 0..1. */
export const guestOf = (age: number) => smooth((age - ARRIVE + 0.25) / 0.6) * (1 - smooth((age - 5.6) / 1.5));

/** The ripple at `distance` px from the middle, 0..1. */
export function waveAt(age: number, distance: number): number {
  const t = age - ARRIVE;
  if (t < 0) return 0;
  return Math.exp(-(((t * WAVE_SPEED - distance) / 70) ** 2)) * Math.pow(0.35, t);
}

/** Points inside a character, relative to its centre. */
function inkOf({ char, size, face = SONG }: Letter): [number, number][] {
  const S = 2;
  const n = Math.ceil(size * 1.2 * S);
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.font = `${face.weight} ${size * S}px ${face.css}`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(char, n / 2, n / 2);
  const { data } = x.getImageData(0, 0, n, n);
  const step = Math.max(2, (size * S) / 26);
  const out: [number, number][] = [];
  for (let v = 0; v < n; v += step)
    for (let u = 0; u < n; u += step)
      if (data[(Math.floor(v) * n + Math.floor(u)) * 4 + 3] > 120)
        out.push([(u - n / 2) / S, (v - n / 2) / S]);
  return out;
}

/** Send a word's ink to the dots of its effect. Without any, it scatters and gathers again. */
export function startBurst(id: string, dots: Dot[], letters: Letter[], R: Rng, guests: Dot[] = []): Burst {
  const own = guests.length ? guests : dots.filter((d) => d.k === id);
  const around: { x: number; y: number }[] = own.length ? own : letters;
  const x = around.reduce((s, d) => s + d.x, 0) / (around.length || 1);
  const y = around.reduce((s, d) => s + d.y, 0) / (around.length || 1);
  if (!letters.length) return { id, age: ARRIVE, x, y, flights: [], color: '', guests };

  const flightsOf = (letter: Letter) =>
    inkOf(letter).map(([u, v]): Flight => {
      const from: [number, number] = [letter.x + u, letter.y + v];
      const goal = own.length ? own[Math.floor(R() * own.length)] : null;
      const to: [number, number] = goal ? [goal.x, goal.y] : from;
      // Every fleck first bursts away from the character, then bends towards its goal.
      const a = Math.atan2(v, u) + (R() - 0.5) * 1.4;
      const far = letter.size * (goal ? 1 : 1.6) * (0.8 + R() * 2);
      const start = 0.08 + R() * 0.22;
      return {
        from,
        via: [from[0] + Math.cos(a) * far, from[1] + Math.sin(a) * far],
        to,
        r: letter.size / 40 + R() * 0.7,
        start,
        end: ARRIVE + (R() - 0.3) * 0.35,
      };
    });
  return { id, age: 0, x, y, flights: letters.flatMap(flightsOf), color: letters[0].color, guests };
}

/** Where a fleck is, or null before it leaves and after it lands. */
export function flightAt(f: Flight, age: number): { x: number; y: number; a: number } | null {
  if (age > f.end) return null;
  const t = clamp((age - f.start) / (f.end - f.start), 0, 1);
  const e = t * t * (3 - 2 * t);
  const u = 1 - e;
  const at = (i: 0 | 1) => u * u * f.from[i] + 2 * u * e * f.via[i] + e * e * f.to[i];
  return { x: at(0), y: at(1), a: Math.min(1, age / 0.08) * (0.55 + 0.45 * Math.cos((PI / 2) * e)) };
}
