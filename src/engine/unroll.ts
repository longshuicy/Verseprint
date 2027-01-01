import { effectColor } from './dictionary';
import { faceSize, loadFace, type Face } from './fonts';
import { clamp, rng, smooth, TAU, type Point } from './math';
import { paintDots, still } from './motion';
import type { Page } from './pages';
import { palette } from './palette';
import { createPen, type Glyph, type Sheet } from './pen';
import { drawTree, type TreeOptions } from './tree';

/** The last character leaves the ring this long after the first. */
const LAG_MS = 1100;
/** Each character is in the air this long. */
const FLY_MS = 1350;
export const UNROLL_MS = LAG_MS + FLY_MS + 120;
/** Start without the font rather than keep the visitor waiting. */
const FONT_WAIT_MS = 500;
const MAX_PIXELS = 6e6;

export interface UnrollOptions extends TreeOptions {
  w: number;
  h: number;
  /** How far the tree is turned, in radians. */
  angle: number;
  /** The first page of the chosen poem. */
  page: Page;
  face: Face;
  done(): void;
}

/** One character on its way from the ring to its place in the poem. */
export interface Flyer {
  char: string;
  path: [Point, Point, Point, Point];
  /** Size and turn on the ring. In the poem it stands upright. */
  size: number;
  turn: number;
  from: string;
  to: string;
}

/** Pair the characters of the page with those of the ring. Both are in reading order. */
export function flyersOf(
  ring: Glyph[],
  { lines, an, L }: Page,
  o: Pick<UnrollOptions, 'w' | 'h' | 'cx' | 'cy' | 'radius' | 'angle'>,
): Flyer[] {
  if (!ring.length) return [];
  const [cos, sin] = [Math.cos(o.angle), Math.sin(o.angle)];
  const chars = lines.flatMap((line, col) => [...line].map((char, row) => ({ char, col, row })));
  return chars.map(({ char, col, row }, i): Flyer => {
    const g = ring[i % ring.length];
    const dx = g.x - o.cx;
    const dy = g.y - o.cy;
    const x = o.cx + dx * cos - dy * sin;
    const y = o.cy + dx * sin + dy * cos;
    const along = g.rot + o.angle;
    const X = L.right - L.fontSize / 2 - col * L.pitch;
    const Y = L.top + L.fontSize / 2 + row * L.adv;
    const id = an.marks[col][row];
    return {
      char,
      // It leaves along the ring, then drops into its column from the upper left.
      path: [
        [x, y],
        [x + Math.cos(along) * o.radius * 0.75, y + Math.sin(along) * o.radius * 0.75],
        [X - o.w * 0.16, Y - o.h * 0.12],
        [X, Y],
      ],
      size: g.size,
      turn: Math.atan2(Math.sin(along), Math.cos(along)),
      from: g.c,
      to: id ? effectColor(id) : palette().ink,
    };
  });
}

/** A point on a flyer's path, t from 0 to 1. */
export function pointOn(path: Flyer['path'], t: number): Point {
  const u = 1 - t;
  const at = (i: 0 | 1) =>
    u * u * u * path[0][i] + 3 * u * u * t * path[1][i] + 3 * u * t * t * path[2][i] + t * t * t * path[3][i];
  return [at(0), at(1)];
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mix(a: string, b: string, t: number): string {
  const at = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(at(a, i) * (1 - t) + at(b, i) * t)).join()})`;
}

/**
 * 展卷: the tree opens around us while the words of one ring leave it, fly along a curve and land as the
 * poem, exactly where the poem screen shows them. Returns a function that stops it.
 */
export function startUnroll(cv: HTMLCanvasElement, o: UnrollOptions): () => void {
  const { w: W, h: H, face, page } = o;
  const wide = W > 700;
  // The words end at full size, so they need every pixel of the screen.
  const S = Math.min(Math.max(1.6, window.devicePixelRatio || 1), Math.sqrt(MAX_PIXELS / (W * H)));
  const P = palette();
  const size = faceSize(face, page.L);
  const count = page.lines.join('').length;

  const art = document.createElement('canvas');
  cv.width = art.width = W * S;
  cv.height = art.height = H * S;
  const q = art.getContext('2d')!;
  q.scale(S, S);
  const sheet: Sheet = { dots: [], tag: '', w: W, h: H, glyphs: [] };
  // The same seed and dots as on the tree screen, so nothing changes as this begins.
  const ring = drawTree(createPen(q, rng(11), P, wide ? 2 : 1.6, sheet), { ...o, lift: count });
  paintDots(q, sheet.dots, 0, H, 1, null, { x: 0, y: 0, strength: 0 }, () => still, {});
  const flyers = flyersOf(ring, page, o);

  const x = cv.getContext('2d')!;
  function draw(ms: number) {
    x.setTransform(S, 0, 0, S, 0, 0);
    x.globalAlpha = 1;
    x.fillStyle = P.bg;
    x.fillRect(0, 0, W, H);

    const open = smooth(0, 2100, ms);
    x.save();
    x.translate(o.cx, o.cy);
    x.rotate(o.angle - open * 0.25);
    x.scale(1 + open * 1.5, 1 + open * 1.5);
    x.translate(-o.cx, -o.cy);
    x.globalAlpha = 1 - smooth(500, 1900, ms);
    x.drawImage(art, 0, 0, W, H);
    x.restore();

    x.textAlign = 'center';
    x.textBaseline = 'middle';
    flyers.forEach((f, i) => {
      const t = clamp((ms - (i / flyers.length) * LAG_MS) / FLY_MS, 0, 1);
      const e = ease(t);
      if (t > 0 && t < 1) {
        // A short tail of ink.
        x.fillStyle = f.from;
        for (let k = 1; k < 5; k++) {
          const [X, Y] = pointOn(f.path, Math.max(0, e - k * 0.035));
          x.globalAlpha = 0.5 * (1 - k / 5);
          x.beginPath();
          x.arc(X, Y, 1.9 - k * 0.25, 0, TAU);
          x.fill();
        }
      }
      const [X, Y] = pointOn(f.path, e);
      x.save();
      x.globalAlpha = 1;
      x.fillStyle = mix(f.from, f.to, smooth(0.5, 1, t));
      x.translate(X, Y);
      x.rotate(f.turn * (1 - e));
      x.font = `${face.weight} ${f.size + (size - f.size) * e}px ${face.css}`;
      x.fillText(f.char, 0, 0);
      x.restore();
    });
  }

  let raf = 0;
  let start = 0;
  let over = false;
  const frame = (now: number) => {
    start ||= now;
    draw(now - start);
    if (now - start < UNROLL_MS) raf = requestAnimationFrame(frame);
    else o.done();
  };
  const go = () => {
    if (!over && !raf) raf = requestAnimationFrame(frame);
  };
  draw(0);
  loadFace(face, page.lines.join('')).then(go, go);
  const wait = window.setTimeout(go, FONT_WAIT_MS);

  return () => {
    over = true;
    cancelAnimationFrame(raf);
    clearTimeout(wait);
  };
}
