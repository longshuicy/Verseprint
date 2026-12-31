import { effectColor } from './dictionary';
import { SERIF } from './fonts';
import type { Page } from './pages';
import { palette, PRINT } from './palette';

/** One flat PNG of the painting and the poem together, as a data URL. */
export function snapshot(cv: HTMLCanvasElement, { poem, lines, an, L }: Page, w: number): string {
  const ink = palette().ink;

  const c = document.createElement('canvas');
  c.width = cv.width;
  c.height = cv.height;
  const x = c.getContext('2d')!;
  x.drawImage(cv, 0, 0);
  x.scale(cv.width / w, cv.width / w);
  x.textAlign = 'center';
  x.textBaseline = 'middle';

  x.font = `700 ${L.fontSize}px ${SERIF}`;
  lines.forEach((line, i) =>
    [...line].forEach((char, j) => {
      const id = an.marks[i][j];
      x.fillStyle = id ? effectColor(id) : ink;
      x.fillText(char, L.right - L.fontSize / 2 - i * L.pitch, L.top + L.fontSize / 2 + j * L.adv);
    }),
  );

  const size = L.title.fontSize;
  x.fillStyle = PRINT.soft;
  x.font = `500 ${size}px ${SERIF}`;
  [...(poem.title + (poem.author ? '　' + poem.author : ''))].forEach((char, j) =>
    x.fillText(char, L.title.x, L.title.top + size / 2 + j * size * 1.22),
  );

  if (poem.seal) {
    const { x: X, y: Y, w: z, h: tall } = L.seal;
    x.strokeStyle = x.fillStyle = PRINT.seal;
    x.lineWidth = 2;
    x.strokeRect(X, Y, z, tall);
    x.font = `900 ${z * 0.64}px ${SERIF}`;
    [...poem.seal].forEach((char, i) => x.fillText(char, X + z / 2, Y + z * (0.5 + 0.74 * i)));
  }
  return c.toDataURL('image/png');
}
