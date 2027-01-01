import { EFFECTS, effect, findEffect } from '../effects';
import type { Analysis } from './dictionary';
import type { Box, DrawContext, Slot } from './effect';
import { hash } from './math';
import { TONES } from './palette';
import type { Pen } from './pen';

/** Scenes stop here so they stay uncrowded. */
const MAX_EFFECTS = 5;

/** Tag for the motes falling from the moon. They belong to the scene, not to an effect. */
export const DUST = 'dust';

/** The boxes a scene is made of. */
function places(W: number, H: number, words: Box, ground = false) {
  const port = W < H;
  const top = port ? H * 0.08 : H * 0.07;
  const wordsTop = port ? words.y : 0;
  const wordsEnd = port ? words.y + words.h : 0;
  const FULL: Box = { x: 0, y: H * 0.04, w: W, h: H * 0.92 };
  const SKY: Box = port
    ? { x: W * 0.04, y: top, w: W * 0.92, h: wordsTop - top - 14 }
    : { x: W * 0.05, y: H * 0.1, w: Math.min(W * 0.44, words.x - W * 0.05 - 24), h: H * 0.5 };
  const GROUND: Box = port
    ? { x: 0, y: wordsEnd + 10, w: W, h: H - wordsEnd - 10 }
    : { x: 0, y: H * 0.66, w: W, h: H * 0.34 };
  const FAR: Box = port
    ? { x: 0, y: wordsEnd - 20, w: W, h: (H - wordsEnd) * 0.75 }
    : { x: 0, y: H * 0.3, w: W, h: H * 0.5 };
  const OBJECT: Box = port
    ? { x: W * 0.08, y: wordsEnd + 16, w: W * 0.5, h: Math.min(W * 0.5, H - wordsEnd - 40) }
    : words.x > W * 0.56
      ? { x: W * 0.34, y: H * (ground ? 0.5 : 0.46), w: W * 0.2, h: H * 0.3 }
      : { x: W * 0.37, y: Math.max(H * 0.66, words.y + words.h + 24), w: W * 0.17, h: H * 0.26 };
  const WING: Box = port
    ? { x: W * 0.5, y: top + (wordsTop - top) * 0.06, w: W * 0.42, h: (wordsTop - top) * 0.5 }
    : { x: W * 0.32, y: H * 0.1, w: W * 0.2, h: H * 0.28 };
  return { port, top, wordsTop, FULL, SKY, GROUND, FAR, OBJECT, WING };
}

/** Where an effect goes when it is called into a picture that has no place left for it. */
export function guestPlace(id: string, W: number, H: number, words: Box): Box {
  const p = places(W, H, words);
  // The square things look best large and in the open.
  const open: Box = p.port ? p.SKY : { x: W * 0.06, y: H * 0.14, w: p.SKY.w, h: H * 0.56 };
  const slot = findEffect(id)?.slot;
  if (slot === 'far') return p.FAR;
  if (slot === 'ground') return p.GROUND;
  if (slot === 'air') return p.FULL;
  return open;
}

/** Compose a whole scene around the words, which occupy `words`. */
export function scene(g: Pen, W: number, H: number, an: Analysis, words: Box): void {
  const has = (id: string) => an.ids.includes(id);
  const isFresh = (id: string) => !!an.fresh?.includes(id);
  const inSlot = (s: Slot) =>
    EFFECTS.filter((e) => e.slot === s && has(e.id))
      .sort(
        (a, b) => Number(isFresh(b.id)) - Number(isFresh(a.id)) || (a.slotOrder ?? 0) - (b.slotOrder ?? 0),
      )
      .map((e) => e.id);

  const [far] = inSlot('far');
  const [hero] = inSlot('sky');
  let [ground] = inSlot('ground');
  let [object] = inSlot('obj');
  let [wing] = inSlot('wing');
  let air = inSlot('air');
  const [mind] = inSlot('mind');

  const ctx: DrawContext = { wind: has('wind'), overWater: ground === 'wave' || ground === 'water' || !!far };

  // Water favours what belongs on water, and a boat or lotus needs water under it.
  if ((ground === 'water' || ground === 'wave') && !isFresh(object))
    object = ['boat', 'bridge', 'lotus', 'fish', 'crane'].find(has) ?? object;
  if ((object === 'boat' || object === 'lotus') && ground !== 'wave') ground = 'water';
  if (far && ['rock', 'sand', 'dew'].includes(ground)) ground = '';

  const boxes = places(W, H, words, !!(ground || far));
  const { port, top, wordsTop, FULL, SKY, GROUND, OBJECT, WING } = boxes;
  let { FAR } = boxes;

  let count = 0;
  function put(id: string | undefined, b: Box) {
    if (!id || count >= MAX_EFFECTS) return;
    count++;
    draw(id, b);
  }
  function draw(id: string, b: Box) {
    const e = effect(id);
    if (an.steady) g.reseed(hash(id));
    g.fresh();
    g.sheet.tag = id;
    e.draw(g.tint(TONES[e.tone]), b, ctx);
  }
  /** Thin whatever lies behind an object so it reads as solid. */
  function veil(b: Box) {
    g.cut((q) => {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h * 0.52;
      const r = Math.min(b.w, b.h) * 0.62;
      const fade = q.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
      fade.addColorStop(0, 'rgba(0,0,0,.94)');
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = fade;
      q.fillRect(cx - r, cy - r, r * 2, r * 2);
    });
  }

  if (has('cloud')) air = air.filter((id) => id !== 'smoke');
  if (has('star')) put('star', port ? SKY : { x: W * 0.03, y: H * 0.03, w: W * 0.94, h: H * 0.5 });
  if (air[0] === 'snow') {
    put('snow', FULL);
    air.shift();
  }

  if (far && !hero && port) FAR = { x: 0, y: top, w: W, h: wordsTop - top + 10 };
  if (hero === 'moon' || hero === 'sun') {
    if (hero === 'sun' && has('rosy')) {
      // Clouds above the horizon, thinning out towards the sun, which stays whole.
      put('rosy', { ...SKY, h: SKY.h * 0.8 });
      g.cut((q) => {
        const cx = SKY.x + SKY.w / 2;
        const cy = SKY.y + SKY.h * 0.58;
        const r = Math.min(SKY.w, SKY.h) * 0.3;
        const fade = q.createRadialGradient(cx, cy, r * 1.02, cx, cy, r * 1.3);
        fade.addColorStop(0, '#000');
        fade.addColorStop(1, 'rgba(0,0,0,0)');
        q.fillStyle = fade;
        q.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
      });
    }
    put(hero, SKY);
    put(far, FAR);
  } else {
    put(far, FAR);
    put(hero, SKY);
  }

  // With an empty sky, the next best thing moves up into it.
  if (!hero && !far) {
    if (wing) {
      put(wing, SKY);
      wing = '';
    }
    if (object && port) {
      put(object, SKY);
      object = '';
    }
  }

  put(ground, GROUND);
  if (object && count < MAX_EFFECTS) veil(OBJECT);
  put(object, OBJECT);
  if (!hero || ['moon', 'cloud', 'rosy', 'sun'].includes(hero)) put(wing, WING);

  // Wind already shows in slanted rain and scattered petals.
  if (air[0] && !(air[0] === 'wind' && (has('flower') || has('rain')))) {
    const middle: Box = { x: 0, y: H * 0.5, w: W, h: H * 0.24 };
    const box =
      air[0] === 'rain' || air[0] === 'leaf' ? FULL : hero || far ? (ground ? middle : GROUND) : SKY;
    put(air[0], box);
  }
  if (mind && isFresh(mind)) {
    // This sentence is about it, so it only needs a free spot.
    if (!hero && !far && !count) put(mind, SKY);
    else if (!object) put(mind, OBJECT);
    else if (!wing) put(mind, WING);
  } else if (mind && count < 2) put(mind, count ? OBJECT : SKY);

  g.sheet.tag = DUST;
  if (an.steady) g.reseed(hash(DUST));
  if (hero === 'moon') {
    const y0 = SKY.y + SKY.h * 0.5 + Math.min(SKY.w, SKY.h) * 0.36;
    const y1 = port ? GROUND.y + GROUND.h * 0.45 : H * 0.8;
    for (let i = 0; i < 420; i++) {
      const t = Math.pow(g.R(), 1.3);
      g.sp(
        SKY.x + SKY.w / 2 + (g.R() + g.R() - 1) * (34 * (1 - t) + 9 + 40 * t * t),
        y0 + (y1 - y0) * t,
        0.4 + g.R() * 0.5,
        0.75 * (1 - t * 0.5),
      );
    }
  }
  if (!count) {
    put('none', SKY);
    draw('water', GROUND);
  }
}
