import { defineEffect } from '../engine/effect';
import { sway } from '../engine/motion';
import { blossom, petals } from '../engine/shapes';

export default defineEffect({
  id: 'flower',
  label: '花',
  group: '木',
  order: 1,
  chars: '花芳英蕊葩',
  phrases: [
    '海棠',
    '杨花',
    '落红',
    '桃李',
    '牡丹',
    '芍药',
    '蔷薇',
    '紫薇',
    '丁香',
    '玫瑰',
    '茉莉',
    '水仙',
    '木兰',
    '石榴',
    '荼蘼',
    '酴醾',
    '豆蔻',
    '丹桂',
    '桂子',
    '残红',
    '乱红',
    '飞红',
    '嫣红',
    '落英',
  ],
  tone: 'pink',
  slot: 'sky',
  slotOrder: 9,
  lead: 20,
  motion: sway(1.2),
  draw(g, b, ctx) {
    const s = Math.min(b.w, b.h);
    blossom(g, b.x + b.w * 0.4, b.y + b.h * 0.42, s * 0.2, 0.2);
    blossom(g, b.x + b.w * 0.66, b.y + b.h * 0.62, s * 0.13, 1);
    blossom(g, b.x + b.w * 0.24, b.y + b.h * 0.7, s * 0.09, 2);
    petals(g, b, ctx?.wind ? 26 : 9);
  },
});
