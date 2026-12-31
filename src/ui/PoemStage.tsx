import * as Dialog from '@radix-ui/react-dialog';
import { Camera } from 'lucide-react';
import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useDocumentTitle } from 'usehooks-ts';
import { effectColor } from '../engine/dictionary';
import { ARRIVE } from '../engine/burst';
import type { Clearing, Painting } from '../engine/painting';
import { readPoem, type Page } from '../engine/pages';
import { poemPainting } from '../engine/poemPainting';
import { snapshot } from '../engine/snapshot';
import type { PoemText } from '../poems/types';
import { Arrow } from './controls';
import { InkCanvas } from './InkCanvas';
import type { Stage } from './useStage';

interface Props {
  poem: PoemText;
  stage: Stage;
  /** Controls to keep free of dots. Must be stable between renders. */
  clear?: Clearing[];
  /** Go to another poem. Leave out when there is only this one. */
  onTurn?: (d: number) => void;
  /** Open a long poem at its whole text instead of its first sentence. */
  whole?: boolean;
  /** Middle of the player, as a share of the width. */
  playerAt?: number;
  children?: ReactNode;
}

const NO_CLEARINGS: Clearing[] = [];

const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The character breaks into ink, stays away while the ink flies, then soaks back into the paper. */
function dissolve(el: Element) {
  for (const a of el.getAnimations()) a.cancel();
  if (isCalm()) return void el.animate({ opacity: [1, 0.35, 1] }, 700);
  const total = ARRIVE * 1000 + 1300;
  const at = (ms: number) => ms / total;
  el.animate(
    [
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
      { opacity: 1, transform: 'scale(1.22)', filter: 'blur(0)', offset: at(90) },
      { opacity: 0, transform: 'scale(1.5)', filter: 'blur(3px)', offset: at(280) },
      { opacity: 0, transform: 'scale(1.12)', filter: 'blur(8px)', offset: at(ARRIVE * 1000 + 150) },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
    ],
    { duration: total, easing: 'ease-out' },
  );
}

/** The picture was tapped: show which characters drew it. */
function answer(el: Element) {
  for (const a of el.getAnimations()) a.cancel();
  if (isCalm()) return void el.animate({ opacity: [1, 0.35, 1] }, 700);
  el.animate(
    [
      { transform: 'scale(1)', textShadow: '0 0 0 currentColor' },
      { transform: 'scale(1.35)', textShadow: '0 0 16px currentColor', offset: 0.25 },
      { transform: 'scale(1)', textShadow: '0 0 0 currentColor' },
    ],
    { duration: 1300, easing: 'ease-in-out' },
  );
}

/**
 * 诗境: the painting with the poem's words over it. Tap a coloured character and its ink flies into the
 * picture. Tap the picture and its characters answer. A long poem opens one sentence at a time, each adding
 * to the scene, and ends with the whole text.
 */
export function PoemStage({
  poem,
  stage: { w, h, wide },
  clear = NO_CLEARINGS,
  onTurn,
  whole = false,
  playerAt = 0.5,
  children,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const painting = useRef<Painting>(null);
  const [shot, setShot] = useState('');

  const pages = useMemo(() => readPoem(poem, w, h), [poem, w, h]);
  const last = pages.length - 1;
  const long = last > 0;
  // A new poem starts over, because the place is remembered together with its poem.
  const [place, setPlace] = useState<{ poem: PoemText; step: number; from?: number } | null>(null);
  const here = place?.poem === poem ? place : { step: whole ? last : 0, from: undefined };
  const step = Math.min(here.step, last);
  const page = pages[step];
  const before: Page | undefined = here.from === undefined ? undefined : pages[here.from];
  const { lines, an, L } = page;
  const goTo = (next: number) => setPlace({ poem, step: next, from: step });
  const go = (d: number) => (pages[step + d] ? goTo(step + d) : onTurn?.(d));

  const player = long || !!onTurn;
  const options = useMemo(() => {
    const width = long ? 250 : 150;
    const under = { x: w * playerAt - width / 2, y: h - 66, w: width, h: 40, soft: 46 };
    return poemPainting(page, w, h, player ? [...clear, under] : clear, before);
  }, [page, before, w, h, clear, player, long, playerAt]);
  useDocumentTitle(poem.title ? `${poem.title} · 字生万物` : '字生万物');

  const save = () => {
    painting.current?.settle();
    if (canvas.current) setShot(snapshot(canvas.current, page, w));
  };

  const tapWord = (e: MouseEvent<HTMLButtonElement>, char: string, id: string) => {
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const origin = canvas.current!.getBoundingClientRect();
    painting.current?.touch(id, {
      char,
      x: box.x + box.width / 2 - origin.x,
      y: box.y + L.fontSize / 2 - origin.y,
      size: L.fontSize,
      color: effectColor(id),
    });
    dissolve(el);
  };

  // A shortcut for pointers. The characters themselves are the buttons for everyone else.
  const pressed = useRef([0, 0]);
  const tapPicture = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as Element;
    const [x, y] = pressed.current;
    if (!e.currentTarget.contains(target) || target.closest('button, a, .desk')) return;
    if (Math.hypot(e.clientX - x, e.clientY - y) > 8) return;
    const origin = canvas.current!.getBoundingClientRect();
    const id = painting.current?.effectAt(e.clientX - origin.x, e.clientY - origin.y);
    // Blank paper turns the page of a long poem.
    if (!id) return void (step < last && go(1));
    painting.current?.touch(id);
    e.currentTarget.querySelectorAll(`.words [data-effect="${id}"]`).forEach(answer);
  };

  return (
    <main
      className="screen poem"
      onPointerDown={(e) => (pressed.current = [e.clientX, e.clientY])}
      onClick={tapPicture}
    >
      <InkCanvas options={options} label="由这首诗生成的墨点画" canvasRef={canvas} paintingRef={painting} />
      <article aria-label={poem.title || '无题'}>
        <div
          key={step}
          className={long ? 'words scene' : 'words'}
          aria-live={long ? 'polite' : undefined}
          style={{ right: w - L.right, top: L.top, gap: L.pitch - L.fontSize, fontSize: L.fontSize }}
        >
          {lines.map((line, i) => (
            <p key={i} style={{ letterSpacing: L.adv - L.fontSize, animationDelay: `${i * 0.16}s` }}>
              {[...line].map((char, j) => {
                const id = an.marks[i][j];
                return id ? (
                  <button
                    key={j}
                    type="button"
                    data-effect={id}
                    aria-label={`看“${char}”动起来`}
                    style={{ color: effectColor(id) }}
                    onClick={(e) => tapWord(e, char, id)}
                  >
                    {char}
                  </button>
                ) : (
                  <span key={j}>{char}</span>
                );
              })}
            </p>
          ))}
        </div>
        <p className="colophon" style={{ left: L.title.x, top: L.title.top, fontSize: L.title.fontSize }}>
          {poem.title}
          {poem.author && <span>　{poem.author}</span>}
        </p>
        {poem.seal && (
          <div
            className="seal"
            role="img"
            aria-label={`朱印：${poem.seal}`}
            style={{
              left: L.seal.x,
              top: L.seal.y,
              width: L.seal.w,
              height: L.seal.h,
              fontSize: L.seal.w * 0.64,
            }}
          >
            {[...poem.seal].map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </div>
        )}
      </article>
      <button type="button" className="icon-button camera" aria-label="保存图片" onClick={save}>
        <Camera size={24} strokeWidth={1.4} aria-hidden />
      </button>
      {children}
      {player && (
        <div className={long ? 'player long' : 'player'} style={{ left: `${playerAt * 100}%` }}>
          <Arrow
            to="prev"
            unit={step > 0 ? '句' : '首'}
            disabled={step === 0 && !onTurn}
            onClick={() => go(-1)}
          />
          {long && (
            <button
              type="button"
              className="whole"
              aria-label={step < last ? `全文，现在是第${step + 1}句，共${last}句` : '从头，回到第一句'}
              onClick={() => goTo(step < last ? last : 0)}
            >
              {step < last ? '全文' : '从头'}
              {step < last && (
                <small>
                  {step + 1} / {last}
                </small>
              )}
            </button>
          )}
          <Arrow
            to="next"
            unit={step < last ? '句' : '首'}
            disabled={step === last && !onTurn}
            onClick={() => go(1)}
          />
        </div>
      )}
      <Dialog.Root open={!!shot} onOpenChange={(open) => !open && setShot('')}>
        <Dialog.Portal>
          <Dialog.Content className="save" aria-describedby={undefined}>
            <Dialog.Title>{wide ? '右键点图片，另存为' : '长按图片保存'}</Dialog.Title>
            {shot && <img src={shot} alt="这首诗的图片" />}
            <Dialog.Close className="button">返回</Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
