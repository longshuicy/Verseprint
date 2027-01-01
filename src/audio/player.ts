import { findEffect } from '../effects';
import { bedsFor, isBed, NOTES, noteOf, pitchOf, type Sound } from './sound';
import { bed, bell, drop, pluck, room, tick, type Bed } from './synth';

const KEY = 'verseprint.sound';
const MASTER = 0.8;
/** Noise needs no more than this, and it is much quicker to make. */
const BED_RATE = 22050;
/** How loud each bed lies under a scene. */
const LEVEL: Record<Bed, number> = { rain: 0.1, waves: 0.15, water: 0.1, wind: 0.11 };
/** A tapped bed rises to this many times its level. */
const SWELL = 2.6;

interface Graph {
  ctx: AudioContext;
  /** Everything passes here, so one fade silences it all. */
  master: GainNode;
  /** Into the echo. */
  echo: AudioNode;
}

let on = read();
let graph: Graph | null = null;
let sleeping = 0;
let scene: Bed[] = [];
const beds = new Map<Bed, GainNode>();
const buffers = new Map<string, AudioBuffer>();
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

/** Kept, so a string or a bed is worked out only once. */
function buffer(ctx: AudioContext, key: string, rate: number, make: (rate: number) => Float32Array) {
  let b = buffers.get(key);
  if (!b) {
    const samples = make(rate);
    b = ctx.createBuffer(1, samples.length, rate);
    b.getChannelData(0).set(samples);
    buffers.set(key, b);
  }
  return b;
}

/**
 * An iPhone on silent mutes web audio unless the page says it plays media. That also pauses the visitor's
 * own music, so it is asked for only while the sound is on.
 */
function claimSpeaker(claim: boolean) {
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) audioSession.type = claim ? 'playback' : 'auto';
}

/** The audio graph, or null while the sound is off. */
function open(): Graph | null {
  if (!on) return null;
  if (graph) return graph;
  if (typeof AudioContext === 'undefined') return null;
  claimSpeaker(true);
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = MASTER;
  const limit = ctx.createDynamicsCompressor();
  master.connect(limit).connect(ctx.destination);

  const echo = ctx.createConvolver();
  const tail = ctx.createBuffer(2, Math.round(ctx.sampleRate * 1.9), ctx.sampleRate);
  for (const side of [0, 1]) tail.getChannelData(side).set(room(ctx.sampleRate, 7 + side));
  echo.buffer = tail;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  echo.connect(wet).connect(master);
  graph = { ctx, master, echo };
  return graph;
}

/** Browsers keep audio asleep until the visitor taps or presses a key. */
function wake() {
  if (on && !document.hidden) void open()?.ctx.resume();
}

function strike(key: string, make: (rate: number) => Float32Array, level: number, delay = 0) {
  const g = open();
  if (!g) return;
  const source = g.ctx.createBufferSource();
  source.buffer = buffer(g.ctx, key, g.ctx.sampleRate, make);
  const gain = g.ctx.createGain();
  gain.gain.value = level;
  source.connect(gain);
  gain.connect(g.master);
  gain.connect(g.echo);
  source.start(g.ctx.currentTime + delay);
}

const string = (note: number, level = 0.42, delay = 0) =>
  strike(`pluck${note}`, (rate) => pluck(pitchOf(note), rate), level, delay);

/** The volume of one bed. It starts silent. */
function bedGain({ ctx, master }: Graph, name: Bed): GainNode {
  let gain = beds.get(name);
  if (!gain) {
    gain = ctx.createGain();
    gain.gain.value = 0;
    const source = ctx.createBufferSource();
    source.buffer = buffer(ctx, name, BED_RATE, (rate) => bed(name, rate));
    source.loop = true;
    source.connect(gain).connect(master);
    source.start();
    beds.set(name, gain);
  }
  return gain;
}

const restOf = (name: Bed) => (scene.includes(name) ? LEVEL[name] : 0);

/** Bring every bed to where this scene wants it. */
function settle() {
  const g = open();
  if (!g) return;
  for (const name of new Set([...scene, ...beds.keys()])) {
    const { gain } = bedGain(g, name);
    gain.cancelScheduledValues(g.ctx.currentTime);
    gain.setTargetAtTime(restOf(name), g.ctx.currentTime, 0.9);
  }
}

/** One bed rises, then sinks back. Outside its scene it sinks back to silence. */
function swell(name: Bed, strength = 1, delay = 0) {
  const g = open();
  if (!g) return;
  const { gain } = bedGain(g, name);
  const now = g.ctx.currentTime + delay;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(LEVEL[name] * (1 + (SWELL - 1) * strength), now, 0.25);
  gain.setTargetAtTime(restOf(name), now + 0.9, 0.9);
}

function voice(sound: Sound, delay = 0) {
  if (isBed(sound)) swell(sound, 1, delay);
  else if (sound === 'bell') strike('bell', (rate) => bell(196, rate), 0.3, delay);
  else if (sound === 'strum') [0, 2, 3, 5, 7].forEach((n, i) => string(NOTES[n], 0.3, delay + i * 0.09));
  else strike('drop', (rate) => drop(620, rate), 0.16, delay);
}

export const sound = {
  isOn: () => on,

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },

  set(next: boolean) {
    on = next;
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
    clearTimeout(sleeping);
    if (next) {
      const g = open();
      if (g) {
        claimSpeaker(true);
        void g.ctx.resume();
        g.master.gain.cancelScheduledValues(g.ctx.currentTime);
        g.master.gain.setTargetAtTime(MASTER, g.ctx.currentTime, 0.05);
        settle();
        voice('strum');
      }
    } else if (graph) {
      const { ctx, master } = graph;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      sleeping = window.setTimeout(() => {
        void ctx.suspend();
        claimSpeaker(false);
      }, 400);
    }
    for (const listener of listeners) listener();
  },

  /** The effects now in view. An empty list lets the background fade away. */
  scene(ids: string[]) {
    scene = bedsFor(ids.map((id) => findEffect(id)?.sound));
    settle();
  },

  /** A character or its picture was tapped. `lands` is when its ink arrives, in seconds. */
  tap(id: string, key = id, lands = 0) {
    string(noteOf(key));
    voice(findEffect(id)?.sound ?? 'drop', lands);
  },

  /** A finger moved `px` through the ink. */
  stir(px: number) {
    if (px > 2) swell('wind', Math.min(1, px / 40) * 0.6);
  },

  bell: () => voice('bell'),
  note: (key: string) => string(noteOf(key), 0.3),
  tick: () => strike('tick', tick, 0.09),
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  for (const e of ['pointerup', 'click', 'keydown'] as const)
    window.addEventListener?.(e, wake, { capture: true, passive: true });
  document.addEventListener?.('visibilitychange', () => {
    if (document.hidden) void graph?.ctx.suspend();
    else wake();
  });
}
