import { effectsIn, GROUPS, hintOf } from '../effects';
import type { Effect } from './effect';
import { SERIF } from './fonts';
import { startPainting } from './painting';
import { palette, PRINT, TONES } from './palette';

const W = 1440;
const COLUMNS = 8;
const LEFT = 190;
const COLUMN = 150;
const ROW = 212;
const TOP = 170;
/** Extra space between groups. */
const GAP = 26;

/** The whole 字库 as one flat PNG, as a data URL. */
export function librarySheet(): string {
  const tiles: { effect: Effect; x: number; y: number }[] = [];
  const heads: { group: string; y: number }[] = [];
  let y = TOP;
  for (const group of GROUPS) {
    const effects = effectsIn(group);
    heads.push({ group, y });
    effects.forEach((effect, i) =>
      tiles.push({ effect, x: LEFT + (i % COLUMNS) * COLUMN, y: y + Math.floor(i / COLUMNS) * ROW }),
    );
    y += Math.ceil(effects.length / COLUMNS) * ROW + GAP;
  }

  const c = document.createElement('canvas');
  startPainting(c, {
    w: W,
    h: y,
    dot: 1.55,
    seed: 31,
    paint(g) {
      for (const { effect, x, y } of tiles) {
        g.fresh();
        g.sheet.tag = effect.id;
        effect.draw(g.tint(TONES[effect.tone]), { x: x + 10, y, w: 124, h: 138 });
      }
    },
  }).stop();

  const x = c.getContext('2d')!;
  x.setTransform(c.width / W, 0, 0, c.width / W, 0, 0);
  x.globalAlpha = 1;
  x.textBaseline = 'middle';
  const write = (text: string, X: number, Y: number, size: number, color: string) => {
    x.font = `500 ${size}px ${SERIF}`;
    x.fillStyle = color;
    x.fillText(text, X, Y);
    return x.measureText(text).width;
  };
  const { ink } = palette();
  write('字库', 60, 90, 40, ink);
  for (const { group, y } of heads) write(group, 60, y + 60, 44, ink);
  for (const { effect, x: X, y } of tiles) {
    const hint = hintOf(effect);
    x.font = `500 14px ${SERIF}`;
    const tail = hint ? x.measureText(hint).width + 8 : 0;
    const start = X + (144 - effect.label.length * 22 - tail) / 2;
    const end = start + write(effect.label, start, y + 166, 22, ink);
    if (hint) write(hint, end + 8, y + 168, 14, PRINT.soft);
  }
  return c.toDataURL('image/png');
}
