import { sound } from '../audio/player';
import { ARRIVE, type Letter } from '../engine/burst';
import { effectColor } from '../engine/dictionary';
import type { Face } from '../engine/fonts';
import type { Painting } from '../engine/painting';

const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The word breaks into ink, stays away while the ink flies, then soaks back into the paper. */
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

/** The picture was tapped: show which words drew it. */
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

/** Every character inside an element, with the middle of its ink relative to `origin`. */
function lettersOf(el: Element, size: number, face: Face, color: string, origin: DOMRect): Letter[] {
  const text = el.firstChild;
  if (!text) return [];
  const range = document.createRange();
  let at = 0;
  return [...(text.textContent ?? '')].map((char) => {
    range.setStart(text, at);
    range.setEnd(text, (at += char.length));
    const box = range.getBoundingClientRect();
    return { char, x: box.x + box.width / 2 - origin.x, y: box.y + size / 2 - origin.y, size, color, face };
  });
}

/** A word was tapped: its ink flies into the picture. A word that runs on into the next column has two parts. */
export function sendInk(
  parts: Element[],
  id: string,
  size: number,
  face: Face,
  canvas: HTMLCanvasElement | null,
  painting: Painting | null,
  silent = false,
) {
  if (!canvas || !painting) return;
  // Measure at rest, not halfway through an earlier tap.
  for (const el of parts) for (const a of el.getAnimations()) a.cancel();
  const origin = canvas.getBoundingClientRect();
  const letters = parts.flatMap((el) => lettersOf(el, size, face, effectColor(id), origin));
  painting.touch(id, letters);
  parts.forEach(dissolve);
  if (!silent) sound.tap(id, letters.map((l) => l.char).join(''), isCalm() ? 0 : ARRIVE);
}
