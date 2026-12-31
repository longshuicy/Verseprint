import { defineEffect } from '../engine/effect';
import { drift } from '../engine/motion';
import { drawCloud } from './cloud';

export default defineEffect({
  id: 'net',
  label: '云上',
  group: '天',
  order: 6,
  phrases: ['云上'],
  tone: 'blue',
  slot: 'sky',
  slotOrder: 8,
  lead: 23,
  motion: drift,
  draw(g, b) {
    drawCloud(g, b, true);
  },
});
