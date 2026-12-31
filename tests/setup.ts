import { createCanvas } from '@napi-rs/canvas';

/** The engine only needs `document.createElement('canvas')`. */
Object.assign(globalThis, {
  document: { createElement: () => createCanvas(1, 1) },
});
