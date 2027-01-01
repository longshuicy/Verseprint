import { flightAt, guestOf, hushOf, pushOf, waveAt, type Burst } from './burst';
import { clamp, PI, TAU } from './math';
import type { Dot } from './pen';

/** The moving copy of a dot. Motions change x, y, a and r. */
export interface Mote {
  x: number;
  y: number;
  a: number;
  r: number;
  /** Fixed per dot: random phase as an angle. */
  phase: number;
  dot: Dot;
}

/**
 * Offsets a dot for time `t` (seconds) on a canvas `h` tall.
 * `push` is 1 at rest and rises to 5 just after the visitor taps this effect's character.
 */
export type Motion = (m: Mote, t: number, h: number, push: number) => void;

export const shimmer: Motion = (m, t, _h, push) => {
  m.x += Math.cos(t * 0.6 + m.phase) * 0.5 * push;
  m.y += Math.sin(t * 0.6 + m.phase) * 0.5 * push;
};

export const still: Motion = () => {};

/** Waves and ripples. */
export const roll: Motion = (m, t, _h, push) => {
  m.x += Math.cos(t * 0.9 + m.y * 0.05 + m.x * 0.006) * 2.4 * push;
  m.y += Math.sin(t * 0.9 + m.x * 0.017 + m.y * 0.04) * 3 * push;
};

/** Clouds, mist and smoke. */
export const drift: Motion = (m, t, _h, push) => {
  m.x += Math.sin(t * 0.28 + m.y * 0.008) * 9 * push;
  m.y += Math.sin(t * 0.4 + m.x * 0.012) * 2 * push;
};

/** Stars, frost and dew. */
export const twinkle: Motion = (m, t, _h, push) => {
  const calm = 0.62 + 0.38 * Math.sin(t * (1 + m.dot.p) * 0.7 + m.phase + m.x * 0.05);
  const lively = 0.55 + 0.45 * Math.sin(t * 9 + m.phase * 3);
  const k = (push - 1) / 4;
  m.a *= calm + (lively - calm) * k;
  m.r *= 1 + k * lively;
};

/** Moon, sun and mirror. */
export const glow: Motion = (m, t, _h, push) => {
  m.x += Math.cos(t * 0.5 + m.phase) * 0.9 * push;
  m.y += Math.sin(t * 0.5 + m.phase) * 0.9 * push;
  m.a *= 0.88 + 0.12 * Math.sin(t * 0.8 + m.phase);
};

/** Small winged things. */
export const flit: Motion = (m, t, _h, push) => {
  m.x += Math.sin(t * 0.7) * 10 * push;
  m.y += Math.sin(t * 1.3) * 6 * push;
};

/** Things that float. */
export const bob =
  (amount: number): Motion =>
  (m, t, _h, push) => {
    m.y += Math.sin(t * 0.9) * 3.4 * amount * push;
    m.x += Math.sin(t * 0.45) * 5 * amount;
  };

/** Things that are rooted. */
export const sway =
  (amount: number): Motion =>
  (m, t, _h, push) => {
    m.x += Math.sin(t * 0.75 + m.y * 0.009) * 3.2 * amount * push;
    m.y += Math.cos(t * 0.6 + m.x * 0.01) * 1.2 * push;
  };

/** Motes falling from the moon. */
export const dust: Motion = (m, t, h) => {
  const u = h * 0.34;
  const v = (m.dot.p * u + t * 16) % u;
  m.y += v * 0.25;
  m.a *= Math.sin((PI * v) / u);
  m.x += Math.sin(t + m.phase) * 3;
};

/** The visitor's finger or pointer, parting the ink like a stick in water. */
export interface Stir {
  x: number;
  y: number;
  /** 0 when still, up to 1 when moving fast. */
  strength: number;
}

const STIR_REACH = 84;

/** How a page of a long poem follows the one before. */
export interface Entrance {
  /** Effects that were there already and stay where they are. */
  kept?: ReadonlySet<string>;
  /** Where the dots of a new effect come from. Others gather from around their places. */
  origins?: ReadonlyMap<string, readonly [number, number]>;
}

const NONE_ROUSED: ReadonlyMap<string, number> = new Map();

/**
 * Paint all dots at time `t`, batched by colour and strength so thousands stay cheap.
 * `roused` says how awake an effect is, 0..1, while the pointer rests on its word.
 */
export function paintDots(
  x: CanvasRenderingContext2D,
  dots: Dot[],
  t: number,
  h: number,
  intro: number,
  burst: Burst | null,
  stir: Stir,
  motionOf: (tag: string) => Motion,
  { kept, origins }: Entrance = {},
  roused: ReadonlyMap<string, number> = NONE_ROUSED,
): void {
  const batches = new Map<string, number[]>();
  const m: Mote = { x: 0, y: 0, a: 0, r: 0, phase: 0, dot: dots[0] };
  const guests = burst?.guests ?? [];
  const push = burst ? pushOf(burst.age) : 1;
  const hush = burst ? 1 - (guests.length ? 0.86 : 0.62) * hushOf(burst.age, guests.length > 0) : 1;
  const presence = burst ? guestOf(burst.age) : 1;
  for (const d of guests.length ? [...dots, ...guests] : dots) {
    m.x = d.x;
    m.y = d.y;
    m.a = d.a;
    m.r = d.r;
    m.phase = d.p * TAU;
    m.dot = d;
    const mine = burst?.id === d.k;
    const awake = roused.get(d.k) ?? 0;
    motionOf(d.k)(m, t, h, (mine ? push : 1) + awake * 1.4);
    m.r *= 1 + awake * 0.45;
    if (burst) {
      const dx = m.x - burst.x;
      const dy = m.y - burst.y;
      const far = Math.hypot(dx, dy) || 1;
      const wave = waveAt(burst.age, far) * (mine ? 1 : 0.4);
      // The tapped picture swells as well, but a wide one must not leave the screen.
      const reach = wave * 42 + (mine ? Math.min(far * 0.24, 34) * ((push - 1) / 4) : 0);
      m.x += (dx / far) * reach;
      m.y += (dy / far) * reach;
      m.r *= 1 + wave * 1.3 + (push > 1 && mine ? (push - 1) * 0.12 : 0);
      m.a = mine ? Math.min(1, m.a * (1 + (push - 1) * 0.15) + wave * 0.5) : m.a * hush;
    }
    if (guests.length && mine) m.a *= presence;
    if (stir.strength > 0.01) {
      const dx = m.x - stir.x;
      const dy = m.y - stir.y;
      const far = Math.hypot(dx, dy) || 1;
      if (far < STIR_REACH) {
        const f = (1 - far / STIR_REACH) ** 2 * 46 * stir.strength;
        // Part, with a little swirl.
        m.x += (dx / far) * f - (dy / far) * f * 0.45;
        m.y += (dy / far) * f + (dx / far) * f * 0.45;
      }
    }
    if (intro < 1 && !kept?.has(d.k)) {
      const e = 1 - Math.pow(1 - clamp(intro * 1.7 - d.p * 0.7, 0, 1), 3);
      const q = (1 - e) * (50 + 90 * d.p);
      const w = d.p * 40 + (1 - e) * 2;
      const from = origins?.get(d.k);
      if (from) {
        m.x += (from[0] - m.x) * (1 - e);
        m.y += (from[1] - m.y) * (1 - e);
      }
      m.x += Math.cos(w) * q;
      m.y += Math.sin(w) * q;
      m.a *= e;
    }
    if (m.a < 0.04) continue;
    if (d.x2 != null && d.y2 != null) {
      x.globalAlpha = m.a;
      x.strokeStyle = d.c;
      x.lineWidth = 0.6;
      x.beginPath();
      x.moveTo(m.x, m.y);
      x.lineTo(m.x + d.x2 - d.x, m.y + d.y2 - d.y);
      x.stroke();
      continue;
    }
    const key = d.c + (Math.round(m.a * 9) || 1);
    let batch = batches.get(key);
    if (!batch) batches.set(key, (batch = []));
    batch.push(m.x, m.y, m.r);
  }
  for (const [key, l] of batches) {
    x.fillStyle = key.slice(0, 7);
    x.globalAlpha = +key.slice(7) / 9;
    x.beginPath();
    for (let i = 0; i < l.length; i += 3) {
      x.moveTo(l[i] + l[i + 2], l[i + 1]);
      x.arc(l[i], l[i + 1], l[i + 2], 0, TAU);
    }
    x.fill();
  }
  if (!burst?.flights.length) return;
  x.fillStyle = burst.color;
  for (const f of burst.flights) {
    const p = flightAt(f, burst.age);
    if (!p) continue;
    x.globalAlpha = p.a;
    x.beginPath();
    x.arc(p.x, p.y, f.r, 0, TAU);
    x.fill();
  }
}
