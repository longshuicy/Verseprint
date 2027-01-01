import type { Layout } from './layout';

export const SERIF = '"Noto Serif SC Variable","Noto Serif SC","Songti SC",STSong,"Noto Serif CJK SC",serif';

/** A typeface for the poem and its title. Everything else keeps its own type. */
export interface Face {
  id: string;
  name: string;
  /** The font stack. Brush faces lack some rare characters, and those fall back to 宋体. */
  css: string;
  /** Size against 宋体, because brush faces are drawn smaller. */
  scale: number;
  /** Brush faces have no bold, and a browser's imitation of it blurs the strokes. */
  weight: number;
}

const brush = (id: string, name: string, family: string, scale: number): Face => ({
  id,
  name,
  css: `"${family}",${SERIF}`,
  scale,
  weight: 400,
});

export const SONG: Face = { id: 'song', name: '宋体', css: SERIF, scale: 1, weight: 700 };

/** The choices under 字体. The first is the default. */
export const FACES: readonly Face[] = [
  brush('long', '龙藏', 'Long Cang', 1.36),
  SONG,
  brush('kai', '楷书', 'Ma Shan Zheng', 1.25),
  brush('xing', '行书', 'Zhi Mang Xing', 1.4),
  brush('cao', '草书', 'Liu Jian Mao Cao', 1.44),
];

export const faceOf = (id: string | null): Face => FACES.find((f) => f.id === id) ?? FACES[0];

/** The size of the poem's characters in a face. They stay centred on the places the layout gives them. */
export const faceSize = (face: Face, L: Pick<Layout, 'fontSize' | 'pitch'>): number =>
  Math.round(Math.min(L.fontSize * face.scale, L.pitch * 0.98));

/** The title beside the poem: its size and weight, and the distance from one character to the next. */
export const titleType = (face: Face, size: number) => ({
  size: size * (face === SONG ? 1 : 1.27),
  weight: face === SONG ? 500 : face.weight,
  adv: size * 1.22,
});

/** Characters the 梦 散 归 醉 effects draw as shapes, whatever the poem says. */
const EFFECT_GLYPHS = '梦散归醉';

/** Fetch only the font chunks that this text needs. */
export async function loadSerif(text: string): Promise<void> {
  if (!document.fonts?.load) return;
  await Promise.all(
    [500, 700].map((w) => document.fonts.load(`${w} 20px "Noto Serif SC Variable"`, text + EFFECT_GLYPHS)),
  );
}

/** The same for the chosen face. */
export async function loadFace(face: Face, text: string): Promise<void> {
  if (text) await document.fonts?.load?.(`${face.weight} 20px ${face.css}`, text);
}
