/** Colours an effect can have. It uses one for both its dots and its characters. */
export const TONES = {
  gold: '#8A6A1F',
  red: '#AD4A26',
  blue: '#2C6478',
  slate: '#4F6272',
  green: '#4C6B2E',
  jade: '#3A6655',
  pink: '#AC4056',
  violet: '#675783',
  silver: '#7B7A78',
} as const;

export type Tone = keyof typeof TONES;

export interface Palette {
  bg: string;
  ink: string;
  acc: string;
}

export function palette(accent: string = TONES.blue): Palette {
  return { bg: '#F5F2EB', ink: '#262826', acc: accent };
}

/** The colours in styles.css that a saved picture needs too. */
export const PRINT = { soft: '#5F5D57', seal: '#B84638' };
