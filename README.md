# 字生万物 Verseprint

Turns a Chinese poem into a moving picture made of ink dots. The characters decide what is drawn: 月 becomes a moon, 浪 becomes waves, 舟 becomes a boat. The same mapping serves every poem, so a new one is drawn without any setup.

**Open it: https://longshuicy.github.io/Verseprint/**

![静夜思 on a wide screen: a moon of ink dots over frosted ground](docs/screenshots/desktop.jpg)

<p>
  <img src="docs/screenshots/tree.jpg" width="24%" alt="The tree of poems, with the magnifying glass over its rings" />
  <img src="docs/screenshots/spring-dawn.jpg" width="24%" alt="春晓: rain and falling blossom" />
  <img src="docs/screenshots/long-poem-scene.jpg" width="24%" alt="One sentence of 水调歌头: a dancer under the moon" />
  <img src="docs/screenshots/long-poem-whole.jpg" width="24%" alt="The whole text of 水调歌头 with its scene" />
</p>

## What you can do

- **年轮:** each ring is a poem. The tree rolls in, a magnifying glass passes over its words, and it shakes now and then until you take hold of it. Drag to turn the tree, and tap a ring to open its poem. Its words leave the ring and land as the poem (展卷); tap anywhere to skip that. Hover, or hold a finger on it, for a magnifying glass.
- **目录:** every poem in one list. Search 名家 by title, author or any line, or narrow it by form (五绝, 七绝, 五律, 七律, 古体, 词), by poet and by what is in the poem, such as 月 or 舟.
- **Read:** tap a coloured word and its ink flies into the picture. Tap the picture and its words answer. Drag through the dots to stir them. The first poem of a visit shows this by itself, and with a mouse, pointing at a word or the picture enlarges its other half.
- **Long poems:** more than 62 characters or 18 lines opens one sentence at a time, and each sentence adds to the scene. The last page shows the whole text.
- **试墨:** paste your own poem. It stays in the browser tab and is never stored or sent.
- **字库:** see all 58 effects and the characters that trigger them. Tap one to stir it, or save the whole chart as a PNG.
- **字体:** read the poems in 龙藏, 宋体, 楷书, 行书 or 草书. The choice is remembered in the browser.
- **Sound:** off until you turn it on. Each coloured character plucks its own string, and 风, 雨, 水 and 浪 lie quietly under the picture.
- **Save** any page as a PNG.

## Run it

Needs Node 20.19 or later.

```bash
npm install
npm run dev
```

`npm test` runs the checks. `npm run build` writes the static site to `dist/`.

## Where things are

| Path            | What it holds                                                                    |
| --------------- | -------------------------------------------------------------------------------- |
| `src/effects/`  | The effect library: one self-contained file per effect                           |
| `src/engine/`   | Dictionary, scene composer, pages of long poems, pen, motion, layout, PNG export |
| `src/audio/`    | Sounds made in code, with no recordings, and the player                          |
| `src/poems/`    | Loading poem files and the classics API                                          |
| `src/ui/`       | React screens and components                                                     |
| `public/poems/` | Poems as JSON, fetched when needed and never bundled into the code               |

[docs/design.md](docs/design.md) explains how words become a picture.

## Add an effect

Create one file in `src/effects/`. It registers itself and appears in the 字库.

```ts
import { defineEffect } from '../engine/effect';
import { sway } from '../engine/motion';

export default defineEffect({
  id: 'reed',
  label: '芦',
  group: '木',
  order: 13,
  chars: '芦苇', // characters that trigger it
  phrases: ['蒹葭'], // matched before single characters
  tone: 'green',
  slot: 'ground', // where it goes in a scene
  slotOrder: 8, // who wins the slot; lower wins
  motion: sway(1.5),
  sound: 'wind', // optional; `src/audio/sound.ts` lists them
  draw(g, b) {
    // Draw inside the box b with g.br (stroke), g.wash (stipple) or g.dot.
  },
});
```

A character can belong to only one effect, and the tests check this. One test also counts the effects, so update its number in `tests/dictionary.test.ts`.

Map characters, not one poem's lines, so that new poems get the same drawing. 朝 draws 日 and 夕 draws 霞 in any poem, while 今朝 and 朝廷 stay still.

To silence a wrong match everywhere, add the phrase to `src/engine/quiet.ts`. To silence it in one poem, add the effect id to that poem's `disabledEffects`.

## Add a poem

Append it to `public/poems/abai.json` with the next `order`. It becomes the outermost ring. `src/poems/types.ts` lists every field. The form (体裁) is worked out from the number and length of the lines; set `form` when that is wrong.

名家 opens with the 25 poems in `public/poems/classics.json`, then adds several hundred from 唐诗三百首 and 宋词三百首 in [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry). They load through jsDelivr, with GitHub as a second source. If neither answers, the 25 still work. The version is pinned in `src/poems/classicsApi.ts`, so poems and their pictures do not change between visits.

## Deploy

`.github/workflows/pages.yml` tests, builds and deploys every push to `main`. In a fork, first set **Settings → Pages → Source** to **GitHub Actions**.

## License

The code is under the [MIT License](LICENSE). The poems by 阿白 in `public/poems/abai.json` are not covered by it: they belong to their author.

The classics come from chinese-poetry (MIT), and the fonts are Noto Serif SC, Long Cang, Ma Shan Zheng, Zhi Mang Xing and Liu Jian Mao Cao (SIL Open Font License). Their notices are in [`public/licenses.txt`](public/licenses.txt).
