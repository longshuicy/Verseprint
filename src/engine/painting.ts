import { findEffect } from '../effects';
import { BURST_LENGTH, startBurst, type Burst, type Letter } from './burst';
import { DUST } from './composer';
import type { Box } from './effect';
import { loadSerif } from './fonts';
import { clamp, hash, rng } from './math';
import { dust, paintDots, shimmer, still, type Entrance, type Motion, type Stir } from './motion';
import { palette, TONES } from './palette';
import { drawLens, type Lens } from './lens';
import { createPen, erase, type Dot, type Pen, type Sheet } from './pen';
import { RING } from './tree';

const INTRO_MS = 2200;
/** The page before fades out this fast when a long poem moves on. */
const FADE_MS = 700;
/** With reduced motion, a called-in effect simply shows for this long. */
const GUEST_MS = 5000;
/** Motion stops this long after the last touch, pointer move or focus. */
const IDLE_MS = 25000;
const FRAME_MS = 30;
/** How close a tap must be to an effect's dots, in px. */
const TAP_REACH = 22;
/** Keeps very large windows from allocating huge canvases. */
const MAX_PIXELS = 6e6;

/** A box to keep clear of dots, with an optional soft margin in px. */
export type Clearing = Box & { soft?: number };

/** A picture that turns around a point. It moves only when the caller or the visitor moves it. */
export interface Spin {
  x: number;
  y: number;
  /** Radians. */
  angle: number;
  /** Radians per second, dying away after the visitor lets go. */
  speed: number;
}

export interface PaintingOptions extends Entrance {
  w: number;
  h: number;
  paint(g: Pen, w: number, h: number): void;
  /** Drawn after the clearings, so it may cross the words. */
  over?(g: Pen, w: number, h: number): void;
  clear?: Clearing[];
  accent?: string;
  seed?: number;
  /** Dot size multiplier. Defaults to 1.6 on phones and 2 on wide screens. */
  dot?: number;
  /** Leave the background to the page, for pictures smaller than the screen. */
  transparent?: boolean;
  /** Keep moving. */
  live?: boolean;
  /** Gather the dots into place on first show. */
  intro?: boolean;
  /** Turn around a point. The caller may change the angle and speed, then call redraw(). */
  spin?: Spin;
  /** A magnifying glass. The caller may move it, then call redraw(). */
  lens?: Lens;
  /** Where to draw an effect that is tapped but not in the picture. */
  guest?(id: string): Box;
  /** Characters the painting draws with real type. */
  text?: string;
}

export interface Painting {
  /** Stir one effect. With the letters of a word, their ink first flies into the picture. */
  touch(id: string, letters?: Letter[]): void;
  /** Keep one effect gently awake, while the pointer rests on its word. Null lets it settle. */
  rouse(id: string | null): void;
  /** Whether an effect has a place in the picture. */
  shows(id: string): boolean;
  /** The effect drawn at a point, if any. */
  effectAt(x: number, y: number): string | null;
  /** Show the current state now. */
  redraw(): void;
  /** Drop any burst, so a saved picture is at rest. */
  settle(): void;
  stop(): void;
}

function motionOf(tag: string): Motion {
  if (tag === RING) return still;
  if (tag === DUST) return dust;
  return findEffect(tag)?.motion ?? shimmer;
}

/** Draw into a canvas and, if live, keep it moving. Call stop() before drawing again. */
export function startPainting(cv: HTMLCanvasElement, o: PaintingOptions): Painting {
  const { w: W, h: H } = o;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wide = W > 700;
  const S = Math.min(o.live ? (wide ? 1.6 : 2.2) : wide ? 2 : 3, Math.sqrt(MAX_PIXELS / (W * H)));
  const P = palette(o.accent);

  let paper: HTMLCanvasElement;
  let type: HTMLCanvasElement;
  let sheet: Sheet;
  let raf = 0;
  let clock = 0;
  let last = 0;
  let born = 0;
  let until = 0;
  let burst: Burst | null = null;
  let rousing: string | null = null;
  /** How awake each effect is, 0..1. Those at rest are left out. */
  const roused = new Map<string, number>();
  const stir: Stir = { x: 0, y: 0, strength: 0 };
  let stopped = false;
  let stillGuests: Dot[] = [];
  let guestTimer = 0;
  /** The page before, until it has faded. */
  let past: HTMLCanvasElement | null = null;

  function layer() {
    const c = document.createElement('canvas');
    c.width = W * S;
    c.height = H * S;
    const x = c.getContext('2d')!;
    x.scale(S, S);
    return [c, x] as const;
  }

  function drawPaper() {
    const [c, x] = layer();
    if (!o.transparent) {
      x.fillStyle = P.bg;
      x.fillRect(0, 0, W, H);
    }
    // Faint fibres.
    const R = rng(3);
    x.strokeStyle = P.ink;
    for (let i = 0; i < (W * H) / 420; i++) {
      x.globalAlpha = 0.035 * R();
      x.lineWidth = 0.4 + R() * 0.6;
      const X = R() * W;
      const Y = R() * H;
      const l = 5 + R() * 22;
      x.beginPath();
      x.moveTo(X, Y);
      x.quadraticCurveTo(X + l / 2, Y + (R() - 0.5) * 8, X + l, Y + (R() - 0.5) * 6);
      x.stroke();
    }
    return c;
  }

  /** Thin the dots softly around each clearing. */
  function soften(c: CanvasRenderingContext2D) {
    const steps = 24;
    c.fillStyle = '#000';
    c.globalAlpha = 0.1;
    for (const b of o.clear ?? [])
      for (let i = 0; i < steps; i++) {
        const e = (b.soft ?? 44) * Math.pow(1 - i / (steps - 1), 1.35) - (b.soft ? 0 : 4);
        c.beginPath();
        c.roundRect(b.x - e, b.y - e, b.w + 2 * e, b.h + 2 * e, Math.max(0, e + 8));
        c.fill();
      }
  }

  function make() {
    const [c, x] = layer();
    sheet = { dots: [], tag: '', w: W, h: H, glyphs: o.lens && [] };
    const g = createPen(x, rng(o.seed ?? 7), P, o.dot ?? (wide ? 2 : 1.6), sheet);
    o.paint(g, W, H);
    if (o.clear?.length) {
      erase(sheet, soften);
      x.save();
      x.globalCompositeOperation = 'destination-out';
      soften(x);
      x.restore();
    }
    o.over?.(g, W, H);
    type = c;
  }

  /** An effect that found no place in the scene, drawn on a sheet of its own. */
  function callIn(id: string): Dot[] {
    const e = findEffect(id);
    if (!o.guest || !e || sheet.dots.some((d) => d.k === id)) return [];
    const own: Sheet = { dots: [], tag: id, w: W, h: H };
    const pen = createPen(layer()[1], rng(hash(id)), P, o.dot ?? (wide ? 2 : 1.6), own);
    e.draw(pen.tint(TONES[e.tone]), o.guest(id), {});
    if (o.clear?.length) erase(own, soften);
    return own.dots;
  }

  function frame(intro: number, fade = 0) {
    if (cv.width !== paper.width || cv.height !== paper.height) {
      cv.width = paper.width;
      cv.height = paper.height;
    }
    const x = cv.getContext('2d')!;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    if (o.transparent) x.clearRect(0, 0, cv.width, cv.height);
    x.drawImage(paper, 0, 0);
    x.setTransform(S, 0, 0, S, 0, 0);
    if (o.spin) {
      x.translate(o.spin.x, o.spin.y);
      x.rotate(o.spin.angle);
      x.translate(-o.spin.x, -o.spin.y);
    }
    x.globalAlpha = intro;
    x.drawImage(type, 0, 0, W, H);
    const dots = stillGuests.length ? [...sheet.dots, ...stillGuests] : sheet.dots;
    if (dots.length) paintDots(x, dots, clock, H, intro, burst, stir, motionOf, o, roused);
    if (past && fade > 0) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalAlpha = fade;
      x.drawImage(past, 0, 0);
      x.globalAlpha = 1;
    } else past = null;
    if (o.lens?.on) {
      x.setTransform(S, 0, 0, S, 0, 0);
      drawLens(x, o.lens, sheet, P, o.spin);
    }
  }

  function tick(now: number) {
    raf = 0;
    if (!cv.isConnected) return;
    if (calm.matches) return frame(1);
    if (now - last < FRAME_MS) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    clock += dt;
    if (!born) born = now;
    if (burst && (burst.age += dt) > BURST_LENGTH) burst = null;
    stir.strength *= Math.pow(0.12, dt);
    for (const [id, level] of roused) {
      const next = level + ((id === rousing ? 1 : 0) - level) * (1 - Math.pow(0.005, dt));
      if (id !== rousing && next < 0.01) roused.delete(id);
      else roused.set(id, next);
    }
    if (o.spin) {
      o.spin.angle += o.spin.speed * dt;
      o.spin.speed *= Math.pow(0.2, dt);
      if (Math.abs(o.spin.speed) < 0.01) o.spin.speed = 0;
    }
    frame(o.intro ? clamp((now - born) / INTRO_MS, 0, 1) : 1, 1 - (now - born) / FADE_MS);
    // A turning picture has nothing else that moves.
    if ((o.spin ? o.spin.speed : now < until) || now - born < INTRO_MS + 200)
      raf = requestAnimationFrame(tick);
  }

  function wake() {
    if (stopped || !o.live || calm.matches) return;
    until = performance.now() + IDLE_MS;
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function onMove(e: PointerEvent) {
    if (o.spin) return;
    const box = cv.getBoundingClientRect();
    const px = e.clientX - box.x;
    const py = e.clientY - box.y;
    const moved = stir.x || stir.y ? Math.hypot(px - stir.x, py - stir.y) : 0;
    stir.x = px;
    stir.y = py;
    // A finger landing somewhere new has not dragged through the ink in between.
    if (e.type === 'pointermove') stir.strength = Math.min(1, stir.strength + moved / 90);
  }

  function onCalmChange() {
    if (!calm.matches) return wake();
    cancelAnimationFrame(raf);
    raf = 0;
    frame(1);
  }

  const events = ['pointermove', 'pointerdown', 'focusin'] as const;
  paper = drawPaper();
  make();
  if (o.kept && !calm.matches && cv.width === paper.width && cv.height === paper.height) {
    past = document.createElement('canvas');
    past.width = cv.width;
    past.height = cv.height;
    past.getContext('2d')!.drawImage(cv, 0, 0);
  }
  frame(o.live && o.intro && !calm.matches ? 0 : 1, 1);
  if (o.live) {
    for (const e of events) window.addEventListener(e, wake, { passive: true });
    for (const e of ['pointermove', 'pointerdown'] as const)
      window.addEventListener(e, onMove, { passive: true });
    calm.addEventListener('change', onCalmChange);
    wake();
  }

  // Characters drawn before the font arrived are redrawn once it has.
  loadSerif(o.text ?? '').then(
    () => {
      if (stopped) return;
      make();
      if (!raf) frame(1);
    },
    () => {},
  );

  return {
    touch(id, letters = []) {
      const guests = callIn(id);
      if (calm.matches) {
        clearTimeout(guestTimer);
        stillGuests = guests;
        frame(1);
        guestTimer = window.setTimeout(() => {
          stillGuests = [];
          frame(1);
        }, GUEST_MS);
        return;
      }
      burst = startBurst(id, sheet.dots, letters, Math.random, guests);
      wake();
    },
    rouse(id) {
      if (id === rousing) return;
      rousing = id;
      if (calm.matches) return;
      if (id && !roused.has(id)) roused.set(id, 0);
      wake();
    },
    shows: (id) => sheet.dots.some((d) => d.k === id),
    effectAt(x, y) {
      const count = new Map<string, number>();
      for (const d of sheet.dots)
        if (d.k !== DUST && d.k !== RING && Math.hypot(d.x - x, d.y - y) < TAP_REACH)
          count.set(d.k, (count.get(d.k) ?? 0) + 1);
      return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    },
    redraw() {
      if (calm.matches) frame(1);
      else wake();
    },
    settle() {
      burst = null;
      stir.strength = 0;
      roused.clear();
      stillGuests = [];
      frame(1);
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(guestTimer);
      for (const e of events) window.removeEventListener(e, wake);
      for (const e of ['pointermove', 'pointerdown'] as const) window.removeEventListener(e, onMove);
      calm.removeEventListener('change', onCalmChange);
    },
  };
}
