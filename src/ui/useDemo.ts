import { useEffect, useState, type RefObject } from 'react';
import { useMediaQuery } from 'usehooks-ts';
import type { Face } from '../engine/fonts';
import type { Painting, PaintingOptions } from '../engine/painting';
import { answer, sendInk } from './wordMotion';

/** After the picture has gathered, and a moment to look at it. */
const WORD_AT = 3200;
/** After the word has soaked back into the paper and the picture is at rest again. */
const PICTURE_AT = WORD_AT + 4200;

/** Once per visit: the visitor has tapped the ink, or watched it happen. */
let learned = false;

/**
 * The poem shows by itself that it can be tapped: one word's ink flies into the picture, then the picture
 * stirs and its word answers. Silent, and over as soon as the visitor touches anything. With reduced
 * motion nothing plays, and `hint` asks for a line of text instead.
 */
export function useDemo(
  words: RefObject<HTMLElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
  painting: RefObject<Painting | null>,
  options: PaintingOptions,
  size: number,
  face: Face,
) {
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [done, setDone] = useState(learned);

  useEffect(() => {
    if (learned || calm) return;
    const timers = [
      window.setTimeout(() => {
        const all = [...(words.current?.querySelectorAll<HTMLElement>('[data-word]') ?? [])];
        // Only a word with a place in the picture can show where its ink goes.
        const first = all.find((el) => painting.current?.shows(el.dataset.effect!));
        if (!first || document.hidden) return stop();
        learned = true;
        const id = first.dataset.effect!;
        const parts = all.filter((el) => el.dataset.word === first.dataset.word);
        sendInk(parts, id, size, face, canvas.current, painting.current, true);
        timers.push(
          window.setTimeout(() => {
            stop();
            painting.current?.touch(id);
            all.filter((el) => el.dataset.effect === id).forEach(answer);
          }, PICTURE_AT - WORD_AT),
        );
      }, WORD_AT),
    ];
    const stop = () => {
      timers.forEach(clearTimeout);
      for (const e of ['pointerdown', 'keydown'] as const) window.removeEventListener(e, stop, true);
    };
    for (const e of ['pointerdown', 'keydown'] as const) window.addEventListener(e, stop, true);
    return stop;
  }, [words, canvas, painting, options, size, face, calm]);

  return {
    hint: calm && !done,
    /** The visitor tapped a word or the picture, so there is nothing left to show. */
    learn() {
      learned = true;
      setDone(true);
    },
  };
}
