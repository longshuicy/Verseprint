import { sound } from '../audio/player';
import { ARRIVE } from '../engine/burst';
import { effectColor } from '../engine/dictionary';
import type { Painting } from '../engine/painting';

const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The character breaks into ink, stays away while the ink flies, then soaks back into the paper. */
function dissolve(el: Element) {
  for (const a of el.getAnimations()) a.cancel();
  if (isCalm()) return void el.animate({ opacity: [1, 0.35, 1] }, 700);
  const total = ARRIVE * 1000 + 1300;
  const at = (ms: number) => ms / total;
  el.animate(
    [
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
      { opacity: 1, transform: 'scale(1.22)', filter: 'blur(0)', offset: at(90) },
      { opacity: 0, transform: 'scale(1.5)', filter: 'blur(3px)', offset: at(280) },
      { opacity: 0, transform: 'scale(1.12)', filter: 'blur(8px)', offset: at(ARRIVE * 1000 + 150) },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
    ],
    { duration: total, easing: 'ease-out' },
  );
}

/** The picture was tapped: show which characters drew it. */
export function answer(el: Element) {
  for (const a of el.getAnimations()) a.cancel();
  if (isCalm()) return void el.animate({ opacity: [1, 0.35, 1] }, 700);
  el.animate(
    [
      { transform: 'scale(1)', textShadow: '0 0 0 currentColor' },
      { transform: 'scale(1.35)', textShadow: '0 0 16px currentColor', offset: 0.25 },
      { transform: 'scale(1)', textShadow: '0 0 0 currentColor' },
    ],
    { duration: 1300, easing: 'ease-in-out' },
  );
}

/** A character was tapped: its ink flies into the picture. */
export function sendInk(
  el: Element,
  char: string,
  id: string,
  size: number,
  canvas: HTMLCanvasElement | null,
  painting: Painting | null,
) {
  if (!canvas || !painting) return;
  const box = el.getBoundingClientRect();
  const origin = canvas.getBoundingClientRect();
  painting.touch(id, {
    char,
    x: box.x + box.width / 2 - origin.x,
    y: box.y + size / 2 - origin.y,
    size,
    color: effectColor(id),
  });
  dissolve(el);
  sound.tap(id, char, isCalm() ? 0 : ARRIVE);
}
