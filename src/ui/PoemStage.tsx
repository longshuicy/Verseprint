import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { useDocumentTitle } from 'usehooks-ts';
import { sound } from '../audio/player';
import { effectColor, runsOf } from '../engine/dictionary';
import type { Clearing, Painting } from '../engine/painting';
import { readPoem, type Page } from '../engine/pages';
import { poemPainting } from '../engine/poemPainting';
import { snapshot } from '../engine/snapshot';
import type { PoemText } from '../poems/types';
import { Arrow } from './controls';
import { InkCanvas } from './InkCanvas';
import { SaveButton } from './SaveButton';
import { SoundButton } from './SoundButton';
import type { Stage } from './useStage';
import { answer, sendInk } from './wordMotion';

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

/**
 * 诗境: the painting with the poem's words over it. Tap a coloured word and its ink flies into the
 * picture. Tap the picture and its words answer. A long poem opens one sentence at a time, each adding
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

  const heard = an.ids.join();
  useEffect(() => sound.scene(heard.split(',')), [heard]);
  useEffect(() => () => sound.scene([]), []);

  const save = () => {
    painting.current?.settle();
    return snapshot(canvas.current!, page, w);
  };

  // A shortcut for pointers. The words themselves are the buttons for everyone else.
  const pressed = useRef([0, 0]);
  const trail = useRef([0, 0]);
  /** Drawing a finger through the ink raises a little wind. */
  const stir = (e: PointerEvent<HTMLElement>) => {
    const [x, y] = trail.current;
    trail.current = [e.clientX, e.clientY];
    if (e.buttons && !(e.target as Element).closest('button, a, .desk, .save'))
      sound.stir(Math.hypot(e.clientX - x, e.clientY - y));
  };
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
    sound.tap(id);
    e.currentTarget.querySelectorAll(`.words [data-effect="${id}"]`).forEach(answer);
  };

  /** A whole word, even when it runs on into the next column. */
  const wordText = (word: number | null) =>
    lines.map((line, i) => [...line].filter((_, j) => an.words[i][j] === word).join('')).join('');
  const tapWord = (e: MouseEvent<HTMLElement>, id: string) => {
    const { word } = e.currentTarget.dataset;
    const parts = e.currentTarget.closest('.words')!.querySelectorAll(`[data-word="${word}"]`);
    sendInk([...parts], id, L.fontSize, canvas.current, painting.current);
  };

  return (
    <main
      className="screen poem"
      onPointerDown={(e) => (pressed.current = trail.current = [e.clientX, e.clientY])}
      onPointerMove={stir}
      onClick={tapPicture}
    >
      <InkCanvas options={options} label="由这首诗生成的墨点画" canvasRef={canvas} paintingRef={painting} />
      <article aria-label={poem.title || '无题'}>
        <div
          key={step}
          className={!long ? 'words' : step < last ? 'words scene' : 'words full'}
          aria-live={long ? 'polite' : undefined}
          style={{ right: w - L.right, top: L.top, gap: L.pitch - L.fontSize, fontSize: L.fontSize }}
        >
          {lines.map((line, i) => (
            <p key={i} style={{ letterSpacing: L.adv - L.fontSize, animationDelay: `${i * 0.16}s` }}>
              {runsOf(line, an.marks[i], an.words[i]).map(({ text, id, word }, j) =>
                id ? (
                  <button
                    key={j}
                    type="button"
                    data-effect={id}
                    data-word={word}
                    aria-label={`看“${wordText(word)}”动起来`}
                    style={{ color: effectColor(id) }}
                    onClick={(e) => tapWord(e, id)}
                  >
                    {text}
                  </button>
                ) : (
                  <span key={j}>{text}</span>
                ),
              )}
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
      <SaveButton take={save} alt="这首诗的图片" wide={wide} />
      <SoundButton />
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
    </main>
  );
}
