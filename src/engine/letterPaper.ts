import type { Box } from './effect';
import { wobble } from './math';
import type { Pen } from './pen';

/** A sheet of letter paper in dots: a line under the title, a double border around the poem. */
export function drawLetterPaper(g: Pen, title: Box, body: Box): void {
  const N = wobble(41);
  function side(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    r: number,
    a: number,
    amp: number,
    c?: string,
  ) {
    const L = Math.hypot(x1 - x0, y1 - y0);
    const nx = (y1 - y0) / L;
    const ny = (x1 - x0) / L;
    g.path(
      (t) => {
        const d = N(t * 2.6 + x0 * 0.01, y0 * 0.02) * amp;
        return [x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d];
      },
      (L * (r > 0.6 ? 0.46 : 0.6)) | 0,
      { r, a, c },
    );
  }
  function rect(b: Box, inset: number, r: number, a: number, amp: number, c?: string) {
    const x = b.x + inset;
    const y = b.y + inset;
    const X = b.x + b.w - inset;
    const Y = b.y + b.h - inset;
    side(x, y, X, y, r, a, amp, c);
    side(X, y, X, Y, r, a, amp, c);
    side(X, Y, x, Y, r, a, amp, c);
    side(x, Y, x, y, r, a, amp, c);
  }
  side(title.x, title.y + title.h, title.x + title.w, title.y + title.h, 0.66, 0.85, 0.7);
  rect(body, 0, 0.8, 0.95, 0.9);
  rect(body, 8, 0.42, 0.6, 0.6, '#2C6478');
}
