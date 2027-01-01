import { useEffectEvent, useLayoutEffect, useMemo, useRef } from 'react';
import { readPoem } from '../engine/pages';
import type { TreeOptions } from '../engine/tree';
import { startUnroll } from '../engine/unroll';
import { useFace } from './useFace';

interface Props extends TreeOptions {
  w: number;
  h: number;
  angle: number;
  onDone: () => void;
}

/** The tap that started this must not also skip it. */
const SETTLE_MS = 300;

/** 展卷: the way from the tree to a poem. A tap anywhere skips it. */
export function Unroll({ w, h, cx, cy, radius, poems, selected, angle, onDone }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const opened = useRef(0);
  const face = useFace();
  const page = useMemo(() => readPoem(poems[selected], w, h)[0], [poems, selected, w, h]);
  const done = useEffectEvent(onDone);

  useLayoutEffect(() => {
    opened.current = performance.now();
    skip.current?.focus({ preventScroll: true });
    return startUnroll(canvas.current!, {
      ...{ w, h, cx, cy, radius, poems, selected, angle, page, face },
      done: () => done(),
    });
  }, [w, h, cx, cy, radius, poems, selected, angle, page, face]);

  return (
    <main className="screen">
      <canvas
        ref={canvas}
        className="ink"
        role="img"
        aria-label="展卷：一圈字离开年轮，落成诗行"
        style={{ width: w, height: h }}
      />
      <button
        ref={skip}
        type="button"
        className="skip"
        aria-label="跳过展卷，直接读诗"
        onClick={() => performance.now() - opened.current > SETTLE_MS && onDone()}
      />
    </main>
  );
}
