import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { useMediaQuery } from 'usehooks-ts';
import type { Lens } from '../engine/lens';
import type { Painting, Spin } from '../engine/painting';

/** Radians away from rest after `t` seconds. */
type Swing = (t: number) => number;
/** The tree rolls in, goes a little too far and settles. */
const rollIn: Swing = (t) => -0.8 * Math.exp(-1.7 * t) * Math.cos(2.6 * t);
/** A small shake, as if someone had knocked on the wood. */
const nudge: Swing = (t) => 0.06 * Math.exp(-1.8 * t) * Math.sin(7 * t);

const ROLL_S = 4;
const NUDGE_S = 3;
/** Rest between two shakes. */
const PAUSE_MS = 6000;

/** The glass crosses the outer words in this time, growing out of the paper and sinking back into it. */
const GLASS_S = 4.5;
const GLASS_GROW_S = 0.5;
const GLASS_R = 76;

const smooth = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};

/** Once per visit: the visitor has taken hold of the tree, so it need not ask any more. */
let held = false;
/** Once per visit: the visitor has used the magnifying glass, or watched it pass. */
let looked = false;

interface Place {
  cx: number;
  cy: number;
  radius: number;
}

/**
 * The tree rolls into place when it opens. Then the magnifying glass passes over its words once, and the
 * tree shakes now and then until the visitor takes hold of it. With reduced motion all stays still, and
 * `hint` asks for a line of text about the glass instead.
 */
export function useSway(
  spin: Spin,
  lens: Lens,
  place: Place,
  painting: RefObject<Painting | null>,
  ready: boolean,
) {
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [done, setDone] = useState(looked);
  const stop = useRef(() => {});
  const endGlass = useRef(() => {});
  // A new window size must not start the show again.
  const latest = useRef(place);
  useLayoutEffect(() => {
    latest.current = place;
  });

  // Before the first picture is painted, so it starts from the right angle.
  useLayoutEffect(() => {
    if (!ready || calm) return;
    let raf = 0;
    let timer = 0;
    let passing = false;

    const play = (seconds: number, draw: (t: number, over: boolean) => void, then: () => void) => {
      const start = performance.now();
      const frame = (now: number) => {
        const t = Math.max(0, now - start) / 1000;
        const over = t >= seconds;
        draw(t, over);
        painting.current?.redraw();
        if (over) then();
        else raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const swing = (by: Swing, seconds: number, then: () => void) => {
      const rest = spin.angle;
      spin.angle = rest + by(0);
      play(seconds, (t, over) => (spin.angle = rest + (over ? 0 : by(t))), then);
    };

    const pause = () => {
      if (!held) timer = window.setTimeout(shake, PAUSE_MS);
    };
    const shake = () => {
      // Nobody can read through the glass while the tree shakes.
      if (lens.on || document.hidden) pause();
      else swing(nudge, NUDGE_S, pause);
    };

    const glass = () => {
      if (looked || lens.on || document.hidden) return pause();
      looked = passing = true;
      for (const e of ['pointerdown', 'keydown'] as const) window.addEventListener(e, putAway, true);
      play(
        GLASS_S,
        (t) => {
          const { cx, cy, radius } = latest.current;
          // Clockwise from the top, the way the words run.
          const a = spin.angle - Math.PI / 2 + 0.15 + 1.3 * smooth(t / GLASS_S);
          lens.r = GLASS_R * smooth(Math.min(t, GLASS_S - t) / GLASS_GROW_S);
          lens.on = lens.r > 1;
          lens.x = lens.cx = cx + Math.cos(a) * radius * 0.84;
          lens.y = lens.cy = cy + Math.sin(a) * radius * 0.84;
        },
        putAway,
      );
    };
    const drop = () => {
      if (!passing) return false;
      passing = lens.on = false;
      for (const e of ['pointerdown', 'keydown'] as const) window.removeEventListener(e, putAway, true);
      cancelAnimationFrame(raf);
      painting.current?.redraw();
      return true;
    };
    const putAway = () => {
      if (drop()) pause();
    };

    swing(rollIn, ROLL_S, glass);
    endGlass.current = putAway;
    return (stop.current = () => {
      drop();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    });
  }, [spin, lens, painting, ready, calm]);

  return {
    hint: calm && !done,
    /** The visitor has taken hold of the tree. */
    takeHold() {
      held = true;
      stop.current();
    },
    /** The visitor is about to look through the glass. */
    pickUp() {
      looked = true;
      setDone(true);
      endGlass.current();
    },
  };
}
