import { defineEffect } from '../engine/effect';
import wind from './wind';

/** Drawn when nothing in the poem triggers an effect. */
export default defineEffect({
  id: 'none',
  label: '无',
  tone: 'silver',
  draw(g, b) {
    wind.draw(g, b);
  },
});
