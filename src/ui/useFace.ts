import { useSyncExternalStore } from 'react';
import { faceOf, SONG, type Face } from '../engine/fonts';

const KEY = 'zswu-font';

function saved(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

let face = faceOf(saved());
const listeners = new Set<() => void>();

/** styles.css sets the poem and its title in these. */
function apply() {
  const { style } = document.documentElement;
  style.setProperty('--poem', face.css);
  style.setProperty('--poem-weight', `${face.weight}`);
  style.setProperty('--name-scale', face === SONG ? '1' : '1.21');
}
apply();

export function setFace(next: Face) {
  face = next;
  apply();
  try {
    localStorage.setItem(KEY, next.id);
  } catch {
    // Private browsing: the choice lasts for this visit only.
  }
  listeners.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

/** The typeface the visitor chose for poems. */
export const useFace = (): Face => useSyncExternalStore(subscribe, () => face);
