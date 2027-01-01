import { LayoutGrid } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useDocumentTitle, useMediaQuery } from 'usehooks-ts';
import { sound } from '../audio/player';
import { parse } from '../engine/dictionary';
import { loadFace } from '../engine/fonts';
import type { Lens } from '../engine/lens';
import type { Painting, PaintingOptions, Spin } from '../engine/painting';
import { drawTree, ringAt } from '../engine/tree';
import { signature, type Poem } from '../poems/types';
import { usePoems, type PoemSet } from '../poems/usePoems';
import { Arrow, SetTabs } from './controls';
import { FaceButton } from './FaceButton';
import { InkCanvas } from './InkCanvas';
import { SoundButton } from './SoundButton';
import { Unroll } from './Unroll';
import { useFace } from './useFace';
import { useStage, type Stage } from './useStage';
import { useSway } from './useSway';

export interface Selection {
  set: PoemSet;
  index: number;
}

/** More rings than this would be too thin to read. */
const RINGS = 25;

/** Movement under this many px is a tap, not a turn. */
const TAP = 7;
/** One wooden click for each turn of this many radians. */
const NOTCH = Math.PI / 15;
/** A finger resting this long picks up the magnifying glass. */
const HOLD_MS = 260;

const treePlace = ({ w, h, portrait }: Stage) => ({
  cx: portrait ? w / 2 : w * 0.389,
  cy: portrait ? h * 0.386 : h * 0.502,
  radius: portrait ? Math.min(w * 0.441, h * 0.21) : Math.min(w * 0.33, h * 0.413),
});

function treePainting(
  poems: Poem[],
  selected: number,
  stage: Stage,
  spin: Spin,
  lens: Lens,
): PaintingOptions {
  const { w, h } = stage;
  const { cx, cy, radius } = treePlace(stage);
  spin.x = cx;
  spin.y = cy;
  return {
    w,
    h,
    live: true,
    spin,
    lens,
    seed: 11,
    text: poems.map((p) => p.text).join(''),
    paint: (g) => drawTree(g, { cx, cy, radius, poems, selected }),
  };
}

/** 年轮: one ring per poem. Drag to turn, tap a ring to open its poem. A mouse over the
 * tree, or a finger held on it, is a magnifying glass. */
export function TreeScreen({
  selection: { set, index },
  onSelect,
  onList,
}: {
  selection: Selection;
  onSelect: (set: PoemSet, index: number) => void;
  /** The 目录 is about to open. */
  onList: () => void;
}) {
  const stage = useStage();
  const navigate = useNavigate();
  const { poems, failed } = usePoems(set);
  useDocumentTitle('字生万物');

  const painting = useRef<Painting>(null);
  // Kept across redraws, so choosing a ring does not turn the tree back.
  const [spin] = useState<Spin>({ x: 0, y: 0, angle: 0, speed: 0 });
  const [lens] = useState<Lens>({ on: false, x: 0, y: 0, cx: 0, cy: 0, r: 0 });
  const { w, h, portrait, wide } = stage;
  const first = Math.floor(index / RINGS) * RINGS;
  // The API can grow the list while we look at it. Redraw only if these rings change.
  const pageKey = poems
    .slice(first, first + RINGS)
    .map((p) => p.id)
    .join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- pageKey stands for the slice of poems
  const rings = useMemo(() => poems.slice(first, first + RINGS), [pageKey]);
  const options = useMemo(
    () => (pageKey ? treePainting(rings, index - first, { w, h, portrait, wide }, spin, lens) : null),
    [rings, pageKey, index, first, spin, lens, w, h, portrait, wide],
  );

  /** The poem that 展卷 is opening, and how far the tree was turned. */
  const [opening, setOpening] = useState<{ index: number; angle: number } | null>(null);
  const place = treePlace(stage);
  const { hint, takeHold, pickUp } = useSway(spin, lens, place, painting, !!options && opening === null);
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');
  const hovers = useMediaQuery('(hover: hover)');

  const poem = poems[index];
  const step = (d: number) => poems.length && onSelect(set, (index + d + poems.length) % poems.length);
  const face = useFace();
  // Ready before the words have to fly.
  useEffect(() => void loadFace(face, poem ? poem.title + poem.text : '').catch(() => {}), [face, poem]);

  const read = (i: number, landed: boolean) =>
    navigate(`/poem/${set}/${poems[i].id}`, { state: landed ? { landed } : undefined });
  const open = (i: number) => {
    if (!poems[i]) return;
    sound.bell();
    if (calm) read(i, false);
    else setOpening({ index: i, angle: spin.angle });
  };

  const reach = place.radius * 1.06;
  const drag = useRef<{
    a: number;
    time: number;
    x: number;
    y: number;
    speed: number;
    moved: boolean;
    looking: boolean;
  } | null>(null);
  /** The pointer relative to the centre of the tree. */
  const point = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2] as const;
  };
  const hold = useRef(0);
  useEffect(() => () => clearTimeout(hold.current), []);

  /** Look at a point given relative to the centre of the tree. */
  const look = (x: number, y: number, touch: boolean) => {
    pickUp();
    lens.on = Math.hypot(x, y) < place.radius * 1.02;
    lens.r = touch ? 72 : 84;
    lens.x = place.cx + x;
    lens.y = place.cy + y;
    // Above the finger, which would otherwise cover it, and never off the screen.
    lens.cx = Math.max(lens.r + 6, Math.min(w - lens.r - 6, lens.x));
    // On a phone it also stays below the row of buttons at the top.
    lens.cy = Math.max(lens.r + (touch && portrait ? 62 : 6), lens.y - (touch ? lens.r + 34 : 0));
    painting.current?.redraw();
  };
  const putDown = () => {
    clearTimeout(hold.current);
    if (!lens.on) return;
    lens.on = false;
    painting.current?.redraw();
  };

  const onDown = (e: PointerEvent<HTMLElement>) => {
    const [x, y] = point(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    takeHold();
    spin.speed = 0;
    drag.current = { a: Math.atan2(y, x), time: e.timeStamp, x, y, speed: 0, moved: false, looking: false };
    if (e.pointerType !== 'mouse')
      hold.current = window.setTimeout(() => {
        if (!drag.current || drag.current.moved) return;
        drag.current.looking = true;
        look(x, y, true);
      }, HOLD_MS);
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const [x, y] = point(e);
    if (!d) return void (e.pointerType === 'mouse' && look(x, y, false));
    if (d.looking) return look(x, y, true);
    if (!d.moved && Math.hypot(x - d.x, y - d.y) < TAP) return;
    putDown();
    const a = Math.atan2(y, x);
    const turn = Math.atan2(Math.sin(a - d.a), Math.cos(a - d.a));
    const dt = Math.max(8, e.timeStamp - d.time) / 1000;
    // Moving straight through the centre would otherwise whip the tree around.
    const speed = Math.max(-5, Math.min(5, d.speed * 0.6 + (turn / dt) * 0.4));
    if (Math.floor(spin.angle / NOTCH) !== Math.floor((spin.angle + turn) / NOTCH)) sound.tick();
    spin.angle += turn;
    drag.current = { ...d, a, speed, time: e.timeStamp, moved: true };
    painting.current?.redraw();
  };
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    clearTimeout(hold.current);
    if (!d) return;
    if (d.looking) return putDown();
    if (d.moved) {
      // Held still before letting go: no throw.
      if (e.timeStamp - d.time < 80) spin.speed = d.speed;
      return painting.current?.redraw();
    }
    if (e.type !== 'pointerup') return;
    const [cos, sin] = [Math.cos(-spin.angle), Math.sin(-spin.angle)];
    const ring = ringAt(rings, place.radius, d.x * cos - d.y * sin, d.x * sin + d.y * cos);
    if (ring < 0) return;
    open(first + ring);
  };

  if (opening)
    return (
      <Unroll
        w={w}
        h={h}
        {...place}
        poems={rings}
        selected={opening.index - first}
        angle={opening.angle}
        onDone={() => read(opening.index, true)}
      />
    );

  return (
    <main className={`screen tree ${portrait ? 'portrait' : 'landscape'}`}>
      {options && (
        <InkCanvas options={options} label="一圈墨点是一首诗，选中的一圈有颜色" paintingRef={painting} />
      )}
      <div
        className="turntable"
        aria-hidden
        style={{ left: place.cx - reach, top: place.cy - reach, width: reach * 2, height: reach * 2 }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={(e) => e.pointerType === 'mouse' && !drag.current && putDown()}
        onContextMenu={(e) => e.preventDefault()}
      />
      {hint && (
        <p
          className="hint"
          style={{ left: place.cx, top: Math.min(h - 32, place.cy + reach + 4), bottom: 'auto' }}
        >
          {hovers ? '指着年轮，细看诗句' : '按住年轮，细看诗句'}
        </p>
      )}
      <h1 className="wordmark">字生万物</h1>
      <SetTabs set={set} onSet={(next) => onSelect(next, 0)} />
      <div className="picker">
        <Arrow to="prev" onClick={() => step(-1)} />
        <div className="picked" aria-live="polite">
          {poem && (
            <>
              <p className={poem.title.length > 7 ? 'name long' : 'name'}>{poem.title}</p>
              <p className="by">{signature({ ...poem, title: '' })}</p>
            </>
          )}
          {failed && <p className="error">诗没有取到，请再打开一次</p>}
        </div>
        <Arrow to="next" onClick={() => step(1)} />
      </div>
      <div className="actions">
        <button
          type="button"
          className="button solid"
          aria-label="读诗，打开这首诗"
          onClick={() => open(index)}
        >
          读诗
        </button>
        <Link to="/list" className="button" aria-label="目录，直接挑一首诗" onClick={onList}>
          目录
        </Link>
        <Link to="/try" className="button" aria-label="试墨，放入我自己的诗">
          试墨
        </Link>
      </div>
      <div className="tools">
        <Link to="/library" className="icon-button" aria-label="字库，看每个字变成什么" title="字库">
          <LayoutGrid size={24} strokeWidth={1.4} aria-hidden />
        </Link>
        <FaceButton sample={poem ? parse(poem.text)[0]?.slice(0, 7) : ''} wide={wide} />
        <SoundButton />
      </div>
    </main>
  );
}
