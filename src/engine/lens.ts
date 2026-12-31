import { SERIF } from './fonts';
import { PI, TAU } from './math';
import type { Palette } from './palette';
import type { Sheet } from './pen';

/** A round magnifying glass over the tree. */
export interface Lens {
  on: boolean;
  /** The point being looked at. */
  x: number;
  y: number;
  /** Where the glass itself is: above a finger, on the pointer for a mouse. */
  cx: number;
  cy: number;
  r: number;
}

/** Characters come out about this large. */
const READABLE = 25;

/** How much to enlarge: enough to read the ordinary characters of this tree. */
function zoomOf(sheet: Sheet): number {
  const sizes = (sheet.glyphs ?? []).map((g) => g.size).sort((a, b) => a - b);
  const middle = sizes[sizes.length >> 1] ?? 8;
  return Math.min(4.6, Math.max(2.2, READABLE / middle));
}

/**
 * Draw the part of the tree under the glass again, larger. It is drawn afresh, so it stays sharp, and turned
 * so the characters stand upright wherever they are on the ring.
 */
export function drawLens(
  x: CanvasRenderingContext2D,
  lens: Lens,
  sheet: Sheet,
  P: Palette,
  spin?: { x: number; y: number; angle: number },
): void {
  const zoom = zoomOf(sheet);
  const middle = spin ?? { x: 0, y: 0, angle: 0 };
  // The point under the glass, on the tree as it was drawn.
  const dx = lens.x - middle.x;
  const dy = lens.y - middle.y;
  const [cos, sin] = [Math.cos(-middle.angle), Math.sin(-middle.angle)];
  const px = middle.x + dx * cos - dy * sin;
  const py = middle.y + dx * sin + dy * cos;
  const upright = -(Math.atan2(py - middle.y, px - middle.x) + PI / 2);
  const reach = lens.r / zoom;

  x.save();
  x.globalAlpha = 1;
  x.beginPath();
  x.arc(lens.cx, lens.cy, lens.r, 0, TAU);
  x.fillStyle = P.bg;
  x.fill();
  x.clip();
  x.translate(lens.cx, lens.cy);
  x.rotate(upright);
  x.scale(zoom, zoom);
  x.translate(-px, -py);
  for (const d of sheet.dots) {
    if (Math.abs(d.x - px) > reach + d.r || Math.abs(d.y - py) > reach + d.r) continue;
    // Quieter than on the tree, so the words lead.
    x.globalAlpha = d.a * 0.5;
    x.fillStyle = d.c;
    x.beginPath();
    x.arc(d.x, d.y, d.r * 0.7, 0, TAU);
    x.fill();
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (const g of sheet.glyphs ?? []) {
    if (Math.abs(g.x - px) > reach + g.size || Math.abs(g.y - py) > reach + g.size) continue;
    x.save();
    x.globalAlpha = Math.min(1, g.a + 0.35);
    x.fillStyle = g.c;
    x.translate(g.x, g.y);
    x.rotate(g.rot);
    x.font = `${g.weight} ${g.size}px ${SERIF}`;
    x.fillText(g.char, 0, 0);
    x.restore();
  }
  x.restore();

  // The rim is a ring of ink dots.
  x.fillStyle = P.ink;
  x.globalAlpha = 0.85;
  const beads = Math.round((TAU * lens.r) / 5);
  for (let i = 0; i < beads; i++) {
    const a = (i / beads) * TAU;
    x.beginPath();
    x.arc(lens.cx + Math.cos(a) * lens.r, lens.cy + Math.sin(a) * lens.r, 1.5, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
}
