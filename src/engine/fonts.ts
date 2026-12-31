export const SERIF = '"Noto Serif SC Variable","Noto Serif SC","Songti SC",STSong,"Noto Serif CJK SC",serif';

/** Characters the 梦 散 归 醉 effects draw as shapes, whatever the poem says. */
const EFFECT_GLYPHS = '梦散归醉';

/** Fetch only the font chunks that this text needs. */
export async function loadSerif(text: string): Promise<void> {
  if (!document.fonts?.load) return;
  await Promise.all(
    [500, 700].map((w) => document.fonts.load(`${w} 20px "Noto Serif SC Variable"`, text + EFFECT_GLYPHS)),
  );
}
