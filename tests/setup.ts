import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';

/** Load the site's own font, because not every computer that runs the tests has a Chinese one. */
const DIR = 'node_modules/@fontsource-variable/noto-serif-sc';
for (const block of fs.readFileSync(`${DIR}/index.css`, 'utf8').split('@font-face').slice(1)) {
  const file = /files\/[^)]+\.woff2/.exec(block)?.[0];
  const ranges = /unicode-range:([^;}]+)/.exec(block)?.[1] ?? '';
  const has = (char: string) =>
    ranges.split(',').some((r) => {
      const [from, to = from] = r.trim().replace('U+', '').split('-');
      const code = char.codePointAt(0)!;
      return code >= parseInt(from, 16) && code <= parseInt(to, 16);
    });
  // Only the characters the tests draw.
  if (file && [...'月梦散归醉'].some(has))
    GlobalFonts.registerFromPath(path.join(DIR, file), 'Noto Serif SC Variable');
}

/** The engine only needs `document.createElement('canvas')`. */
Object.assign(globalThis, {
  document: { createElement: () => createCanvas(1, 1) },
});
