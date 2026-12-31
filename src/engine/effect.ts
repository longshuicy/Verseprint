import type { Sound } from '../audio/sound';
import type { Motion } from './motion';
import type { Tone } from './palette';
import type { Pen } from './pen';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What else is in the scene, for effects that react to it. */
export interface DrawContext {
  /** 风 is in the poem: rain slants and more petals scatter. */
  wind?: boolean;
  /** Water fills the lower band: snow does not settle. */
  overWater?: boolean;
}

/** Where an effect lives in a scene. The composer fills slots in turn. */
export type Slot = 'far' | 'sky' | 'ground' | 'obj' | 'wing' | 'air' | 'mind';

/** Section of the 字库 page. */
export type Group = '天' | '地' | '木' | '生' | '器' | '情';

export interface Effect {
  id: string;
  /** Name shown in the 字库. */
  label: string;
  /** Second line in the 字库. Defaults to the other trigger characters. */
  hint?: string;
  /** Leave out to keep the effect off the 字库 page. */
  group?: Group;
  /** Position within the group. */
  order?: number;
  /** Single characters that trigger this effect. */
  chars?: string;
  /** Multi-character triggers. These are matched before any single character. */
  phrases?: string[];
  tone: Tone;
  /** Leave out for effects the composer places by hand. */
  slot?: Slot;
  /** Who wins when several effects want the same slot. Lower wins. */
  slotOrder?: number;
  /** Who gives the whole poem its colour. Lower wins; without it the effect ranks after those that have one. */
  lead?: number;
  /** Draw inside the box, using only the pen. */
  draw(g: Pen, b: Box, ctx?: DrawContext): void;
  /** How the dots move. Without it they shimmer in place. */
  motion?: Motion;
  /** What it sounds like when tapped. Without it, a drop of ink. */
  sound?: Sound;
}

/** Identity helper that gives effect files type checking and completion. */
export function defineEffect(effect: Effect): Effect {
  return effect;
}
