import { useWindowSize } from 'usehooks-ts';

export interface Stage {
  w: number;
  h: number;
  portrait: boolean;
  /** Room for the desktop layout: the picture beside a panel. */
  wide: boolean;
}

export function useStage(): Stage {
  const { width: w, height: h } = useWindowSize({ debounceDelay: 150, initializeWithValue: true });
  return { w, h, portrait: w < h, wide: w >= 1000 && h >= 600 && w > h };
}
