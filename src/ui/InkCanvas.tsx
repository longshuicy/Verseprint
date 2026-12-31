import { useEffect, useRef, type RefObject } from 'react';
import { startPainting, type Painting, type PaintingOptions } from '../engine/painting';

interface Props {
  /** Memoise this: a new object restarts the painting. */
  options: PaintingOptions;
  /** What the picture shows. Leave out if it is only decoration. */
  label?: string;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  paintingRef?: RefObject<Painting | null>;
}

/** A canvas that shows one painting. */
export function InkCanvas({ options, label, canvasRef, paintingRef }: Props) {
  const own = useRef<HTMLCanvasElement>(null);
  const ref = canvasRef ?? own;

  useEffect(() => {
    const painting = startPainting(ref.current!, options);
    if (paintingRef) paintingRef.current = painting;
    return () => {
      painting.stop();
      if (paintingRef) paintingRef.current = null;
    };
  }, [options, ref, paintingRef]);

  return (
    <canvas
      ref={ref}
      className="ink"
      style={{ width: options.w, height: options.h }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}
