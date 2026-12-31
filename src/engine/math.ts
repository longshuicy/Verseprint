export const TAU = Math.PI * 2;
export const PI = Math.PI;

export type Rng = () => number;
export type Point = [number, number];

/** FNV-1a. Seeds every drawing from its text, so the same poem always gives the same picture. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32: small, fast, seedable. Changing it changes every picture. */
export function rng(seed: number): Rng {
  let a = seed;
  return () => {
    a = ((a | 0) + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}

/** Smoothstep. Works with a > b too, which gives a falling edge. */
export function smooth(a: number, b: number, v: number): number {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Slow organic wobble around a ring or along a line. */
export function wobble(seed: number): (angle: number, z: number) => number {
  const R = rng(seed);
  const waves: [number, number, number][] = [];
  for (let k = 2; k < 14; k++) waves.push([k, R() * TAU, (0.5 + R()) / Math.pow(k, 0.82)]);
  return (a, z) => {
    let s = 0;
    for (let i = 0; i < waves.length; i++)
      s += Math.sin(waves[i][0] * a + waves[i][1] + z * (0.35 + i * 0.12)) * waves[i][2];
    return s;
  };
}
