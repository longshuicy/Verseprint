import { hash, PI, rng, TAU, type Rng } from '../engine/math';

/*
 * Every sound is computed here, so the site ships no recordings. These functions only return samples:
 * they need no browser, and the same input always gives the same sound.
 */

/** Sounds that lie under a scene, in the order they win when a scene has too many. */
export const BEDS = ['rain', 'waves', 'water', 'wind'] as const;
export type Bed = (typeof BEDS)[number];

/** Length of a bed before it repeats, in seconds. */
export const BED_SECONDS = 14;
/** Both ends of a bed are blended over this long, so the repeat cannot be heard. */
const BLEND_SECONDS = 1.5;

/** Scale to a peak of 1. */
function normalize(s: Float32Array): Float32Array {
  let peak = 0;
  for (const v of s) peak = Math.max(peak, Math.abs(v));
  if (peak) for (let i = 0; i < s.length; i++) s[i] /= peak;
  return s;
}

/** Bring the last stretch down to silence, so a sound does not end with a click. */
function release(s: Float32Array, rate: number, seconds = 0.05): Float32Array {
  const n = Math.min(s.length, Math.round(rate * seconds));
  for (let i = 0; i < n; i++) s[s.length - 1 - i] *= i / n;
  return s;
}

/** 拨弦: a plucked silk string (Karplus-Strong: a burst of noise going round a tuned, leaky loop). */
export function pluck(freq: number, rate: number, seconds = 3.2): Float32Array {
  const random = rng(hash(`pluck${freq}`));
  const out = new Float32Array(Math.round(rate * seconds));
  const period = rate / freq;
  const soften = 0.36;
  const size = Math.floor(period - soften - 0.1);
  // The all-pass supplies the part of the period that is not a whole number of samples.
  const rest = period - soften - size;
  const c = (1 - rest) / (1 + rest);
  const loss = 10 ** (-3 / (freq * seconds * 0.95));

  const noise = new Float32Array(size);
  let smooth = 0;
  let mean = 0;
  for (let i = 0; i < size; i++) {
    smooth += (random() * 2 - 1 - smooth) * 0.42;
    noise[i] = smooth;
    mean += smooth / size;
  }
  // Plucked about a fifth of the way along, which thins some overtones.
  const at = Math.max(1, Math.round(size * 0.21));
  const loop = noise.map((v, i) => v - mean - (noise[(i + size - at) % size] - mean) * 0.8);

  let last = 0;
  let passIn = 0;
  let passOut = 0;
  for (let i = 0; i < out.length; i++) {
    const v = loop[i % size];
    out[i] = v;
    const damped = loss * ((1 - soften) * v + soften * last);
    last = v;
    passOut = c * damped + passIn - c * passOut;
    passIn = damped;
    loop[i % size] = passOut;
  }
  return release(normalize(out), rate, 0.3);
}

/** Partials of a temple bell: pitch, strength, and how long each rings. */
const PARTIALS = [
  [0.5, 0.55, 1],
  [1, 1, 0.8],
  [1.19, 0.5, 0.6],
  [1.51, 0.28, 0.45],
  [2.01, 0.42, 0.38],
  [2.67, 0.2, 0.22],
  [3.03, 0.14, 0.16],
  [4.17, 0.1, 0.08],
];

/** 钟. Each partial is a pair slightly out of tune, which gives the slow beating. */
export function bell(freq: number, rate: number, seconds = 6): Float32Array {
  const out = new Float32Array(Math.round(rate * seconds));
  for (const [ratio, strength, ring] of PARTIALS) {
    const w = (TAU * freq * ratio) / rate;
    const fall = 5.5 / (seconds * ring * rate);
    for (let i = 0; i < out.length; i++)
      out[i] += strength * Math.exp(-i * fall) * (Math.sin(w * i) + 0.7 * Math.sin(w * 1.0028 * i));
  }
  const attack = rate * 0.004;
  for (let i = 0; i < attack; i++) out[i] *= i / attack;
  return release(normalize(out), rate, 0.5);
}

/** Add one drop: a bubble whose pitch rises as it closes. */
function addDrop(out: Float32Array, start: number, rate: number, freq: number, size: number, fall: number) {
  let angle = 0;
  const n = Math.min(out.length - start, Math.round((rate * 6) / fall));
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    angle += (TAU * freq * (1 + t * fall * 0.16)) / rate;
    out[start + i] += size * Math.min(1, t * 700) * Math.exp(-t * fall) * Math.sin(angle);
  }
}

/** 滴: ink landing on wet paper. */
export function drop(freq: number, rate: number): Float32Array {
  const out = new Float32Array(Math.round(rate * 0.5));
  addDrop(out, 0, rate, freq, 1, 17);
  addDrop(out, Math.round(rate * 0.085), rate, freq * 1.5, 0.3, 30);
  return release(normalize(out), rate);
}

/** A small wooden click. */
export function tick(rate: number): Float32Array {
  const random = rng(5);
  const out = new Float32Array(Math.round(rate * 0.06));
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    out[i] =
      Math.exp(-t * 110) * (Math.sin(TAU * 840 * t) + 0.5 * Math.sin(TAU * 1930 * t)) +
      Math.exp(-t * 600) * (random() - 0.5);
  }
  return release(normalize(out), rate, 0.01);
}

/** The echo of a quiet room, for a ConvolverNode. */
export function room(rate: number, seed: number, seconds = 1.9): Float32Array {
  const random = rng(seed);
  let smooth = 0;
  return new Float32Array(Math.round(rate * seconds)).map((_, i) => {
    smooth += (random() * 2 - 1 - smooth) * 0.35;
    return smooth * Math.exp((-5.5 * i) / (rate * seconds));
  });
}

/** A filter that can move while it runs. Returns the low and the middle band. */
function filter(rate: number, q: number) {
  let low = 0;
  let band = 0;
  return (v: number, freq: number) => {
    const f = 2 * Math.sin((PI * freq) / rate);
    low += f * band;
    band += f * (v - low - q * band);
    return { low, band };
  };
}

type Maker = (random: Rng, n: number, rate: number) => Float32Array;

const MAKERS: Record<Bed, Maker> = {
  wind(random, n, rate) {
    const f = filter(rate, 0.5);
    return new Float32Array(n).map((_, i) => {
      const t = i / rate;
      const gust = 0.5 + 0.3 * Math.sin(t * 0.52) + 0.2 * Math.sin(t * 1.23 + 1);
      return f(random() * 2 - 1, 230 + 420 * gust).band * (0.25 + 0.75 * gust * gust);
    });
  },
  rain(random, n, rate) {
    const f = filter(rate, 1.2);
    const out = new Float32Array(n).map(() => {
      const v = random() * 2 - 1;
      return (v - f(v, 1500).low) * 0.1;
    });
    // Single drops over the hiss: many far away, few close by.
    for (let k = 0; k < (n / rate) * 55; k++)
      addDrop(
        out,
        Math.floor(random() * n),
        rate,
        900 + 2300 * random(),
        0.03 + 0.3 * random() ** 5,
        90 + 120 * random(),
      );
    return out;
  },
  water(random, n, rate) {
    const f = filter(rate, 1);
    const out = new Float32Array(n).map((_, i) => {
      const flow = 0.75 + 0.25 * Math.sin((i / rate) * 0.9);
      return f(random() * 2 - 1, 620).band * 0.1 * flow;
    });
    for (let k = 0; k < (n / rate) * 26; k++)
      addDrop(
        out,
        Math.floor(random() * n),
        rate,
        320 + 900 * random() ** 1.6,
        0.05 + 0.22 * random() ** 3,
        22 + 40 * random(),
      );
    return out;
  },
  waves(random, n, rate) {
    const f = filter(rate, 1.3);
    return new Float32Array(n).map((_, i) => {
      // Two waves per loop. Each comes in faster than it draws back.
      const u = ((i / rate) * 2) / BED_SECONDS;
      const p = u % 1;
      const surge =
        p < 0.36 ? Math.sin((p / 0.36) * (PI / 2)) ** 2 : Math.cos(((p - 0.36) / 0.64) * (PI / 2)) ** 2;
      const size = Math.floor(u) % 2 ? 0.75 : 1;
      return f(random() * 2 - 1, 260 + 1100 * surge * size).low * (0.16 + 0.84 * surge * size);
    });
  },
};

/** One loop of a background sound. */
export function bed(name: Bed, rate: number): Float32Array {
  const n = Math.round(rate * BED_SECONDS);
  const blend = Math.round(rate * BLEND_SECONDS);
  const long = MAKERS[name](rng(hash(name)), n + blend, rate);
  const out = long.slice(0, n);
  // The start fades in over what would have come after the end.
  for (let i = 0; i < blend; i++) {
    const a = ((i / blend) * PI) / 2;
    out[i] = long[i] * Math.sin(a) + long[n + i] * Math.cos(a);
  }
  return normalize(out);
}
