import { useMemo } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';
import { hintOf } from '../effects';
import type { Effect } from '../engine/effect';
import { hash } from '../engine/math';
import { effectColor } from '../engine/dictionary';
import type { PaintingOptions } from '../engine/painting';
import { InkCanvas } from './InkCanvas';

const W = 144;
const H = 150;

/** One effect on its own, with the characters that trigger it. */
export function EffectTile({ effect }: { effect: Effect }) {
  const { ref, isIntersecting } = useIntersectionObserver({ freezeOnceVisible: true, rootMargin: '200px' });
  const options = useMemo<PaintingOptions>(
    () => ({
      w: W,
      h: H,
      dot: 1.55,
      transparent: true,
      seed: hash(effect.id) % 9999,
      accent: effectColor(effect.id),
      paint(g) {
        g.sheet.tag = effect.id;
        effect.draw(g, { x: 10, y: 6, w: W - 20, h: H - 12 });
      },
    }),
    [effect],
  );
  return (
    <li ref={ref} className="tile">
      <div style={{ width: W, height: H }}>{isIntersecting && <InkCanvas options={options} />}</div>
      <h3>{effect.label}</h3>
      <span>{hintOf(effect)}</span>
    </li>
  );
}
