# From words to picture

A character suggests a drawing, the phrase around it can overrule that, and the drawing's kind decides where it goes. No rule knows which poem it is reading, so a new poem needs no extra work.

```
poem text → dictionary.ts → composer.ts → pen.ts → painting.ts
            which drawings   where, and     ink     every frame,
                             in what order  dots    taps
```

## 1. Word rules

| Rule                | Example              | Where                         |
| ------------------- | -------------------- | ----------------------------- |
| Character → drawing | 朝 → 日, 夕 → 霞     | `chars` in `src/effects/*.ts` |
| Phrase → drawing    | 夕阳 → 日, 朝雨 → 雨 | `phrases` in the same file    |
| Phrase → nothing    | 今朝, 南朝           | `src/engine/quiet.ts`         |

Each line is matched in this order (`src/engine/dictionary.ts`):

1. Phrases, longest first. A phrase claims its characters, and nothing else can use them.
2. At equal length, a phrase that draws beats a quiet one.
3. Remaining characters, one by one.
4. Anything else is plain text.

So 朝来夕往 gives 日 and 霞, 夕阳 gives only 日, and 今朝 gives nothing. A phrase is one word to tap. In a title only phrases count, because a single character there is often part of a name.

## 2. Placement

Every drawing except 星 has a `slot`. The slots are laid out around the words (`places` in `src/engine/composer.ts`).

| Slot                    | Examples, highest priority first | Phone                 | Wide screen                 |
| ----------------------- | -------------------------------- | --------------------- | --------------------------- |
| `sky`, the main picture | 月 梅 松 柳 桃 日 霞             | above the words       | upper left                  |
| `far`                   | 泉 山 城 林                      | just below the words  | middle band                 |
| `ground`                | 浪 水 霜 草                      | below the words       | bottom third                |
| `obj`                   | 舟 荷 马 鹤                      | lower left            | near the middle, lower down |
| `wing`                  | 雁 燕 蝶 莺                      | upper right           | top, left of centre         |
| `air`                   | 雪 雨 叶 风 烟                   | whole page, or a band | same                        |
| `mind`                  | 舞 醉 梦 归                      | a spare spot          | same                        |

Normally one drawing per slot is used, and about five per scene. `slotOrder` settles ties, except that the drawings of the current sentence come first. 星 is spread across the sky.

The composer then adjusts the scene:

- 舟 and 荷 bring water with them, and water prefers things that belong on it.
- With no `sky` or `far` drawing, a bird moves up into the sky. On a phone, an object can too.
- 日 and 霞 share the sky.
- `mind` drawings appear only in a nearly empty scene, or when the current sentence is about them.

A word whose drawing was left out can still be tapped. The drawing then appears for a moment in a place of its own (`guestPlace`).

## 3. Overlay

The picture is one canvas, and the poem is real text on top of it.

**Dots.** Almost everything drawn is a list of ink dots, and each dot remembers which drawing it belongs to. That is how a tap stirs one drawing, and how a tap on the picture finds the drawing under it.

**Order.** Later drawings go on top: stars, snow, sky and far, ground, object, birds, then other weather. Within a drawing, shading dots keep their distance so the ink never clots. Between drawings that check restarts, so they can overlap.

**Erasing.** `g.cut` paints an invisible mask and removes the dots under it, in proportion to the mask's opacity. Nothing is covered with a panel. It is used:

- around the words, fading out gradually;
- behind an object, so it reads as solid;
- around the sun, when 霞 is there too.

**日 with 霞.** 霞 is drawn first, a soft circle is erased from it, and the sun is drawn in the gap. With `r` as the sun's radius, dots within `1.02r` are removed, and those out to `1.3r` fade back in.

## 4. Making a change

| To                                             | Edit                                       |
| ---------------------------------------------- | ------------------------------------------ |
| Make a character draw something                | `chars`, plus its exceptions in `quiet.ts` |
| Handle a character that rarely means the image | `phrases` only                             |
| Silence a phrase in every poem                 | `quiet.ts`                                 |
| Silence a drawing in one poem                  | `disabledEffects` on that poem             |
| Move a drawing or change its priority          | `slot`, `slotOrder`                        |

Never add a rule to suit one poem. Fix the general mapping instead.

## 5. Known limits

- These are word lists, not understanding. 风雨夕 is a stormy night, but it still draws 霞.
- Placement ignores directions in the poem. In 床前明月光 the moon is still in the sky.
- The sun's position and radius are written in both `sun.ts` and `composer.ts`. Change them together, or the gap will not line up.
