import { useMemo, useRef } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';
import { sound } from '../audio/player';
import { hintOf } from '../effects';
import type { Effect } from '../engine/effect';
import { hash } from '../engine/math';
import { effectColor } from '../engine/dictionary';
import type { Painting, PaintingOptions } from '../engine/painting';
import { InkCanvas } from './InkCanvas';
import { answer, sendInk } from './wordMotion';

const W = 144;
const H = 150;
/** The canvas reaches under the name, so ink can fly out of it. */
const NAME = 40;
/** Room around the picture for dots that swing out. The same number is in styles.css. */
const EDGE = 20;
const NAME_SIZE = 22;

/** One effect on its own, with the characters that trigger it. It moves and answers taps as in a poem. */
export function EffectTile({ effect }: { effect: Effect }) {
  // Only the tiles on screen are painted, because every one of them moves.
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: '200px' });
  const canvas = useRef<HTMLCanvasElement>(null);
  const painting = useRef<Painting>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const { id } = effect;
  const options = useMemo<PaintingOptions>(
    () => ({
      w: W + EDGE * 2,
      h: H + NAME + EDGE,
      dot: 1.55,
      transparent: true,
      live: true,
      intro: true,
      seed: hash(id) % 9999,
      accent: effectColor(id),
      paint(g) {
        g.sheet.tag = id;
        effect.draw(g, { x: EDGE + 10, y: EDGE + 6, w: W - 20, h: H - 12 });
      },
    }),
    [effect, id],
  );
  // A shortcut for pointers. The name is the button for everyone else.
  const tapPicture = () => {
    painting.current?.touch(id);
    sound.tap(id);
    name.current?.querySelectorAll('button').forEach(answer);
  };
  return (
    <li ref={ref} className="tile">
      <div style={{ width: W, height: H }} onClick={tapPicture}>
        {isIntersecting && <InkCanvas options={options} canvasRef={canvas} paintingRef={painting} />}
      </div>
      <h3 ref={name}>
        {[...effect.label].map((char, i) => (
          <button
            key={i}
            type="button"
            aria-label={`看“${char}”动起来`}
            onClick={(e) => sendInk(e.currentTarget, char, id, NAME_SIZE, canvas.current, painting.current)}
          >
            {char}
          </button>
        ))}
      </h3>
      <span>{hintOf(effect)}</span>
    </li>
  );
}
