import { useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useDebounceValue, useDocumentTitle, useResizeObserver } from 'usehooks-ts';
import { drawLetterPaper } from '../engine/letterPaper';
import type { Clearing, PaintingOptions } from '../engine/painting';
import type { PoemText } from '../poems/types';
import { usePoems } from '../poems/usePoems';
import { BackLink } from './controls';
import { InkCanvas } from './InkCanvas';
import { PoemStage } from './PoemStage';
import { useStage, type Stage } from './useStage';

export type Draft = PoemText;

interface Props {
  draft: Draft | null;
  onDraft: (draft: Draft) => void;
}

const EMPTY: Draft = { title: '', author: '', text: '' };

const enough = (text: string) => (text.match(/[\u4e00-\u9fff]/g) ?? []).length > 1;

/** 试墨: write or paste a poem. Wide screens paint as you type; phones get a sheet of paper first. */
export function TryScreen(props: Props) {
  const stage = useStage();
  return stage.wide ? <TryDesk {...props} stage={stage} /> : <TryPaper {...props} />;
}

/** The visitor's poem on a phone. */
export function MyPoemScreen({ draft }: { draft: Draft | null }) {
  const stage = useStage();
  const poem = useMemo(() => draft && { ...draft, title: draft.title.trim() || '无题' }, [draft]);
  if (!poem || !enough(poem.text)) return <Navigate to="/try" replace />;
  return (
    <PoemStage poem={poem} stage={stage}>
      <BackLink to="/try" label="试墨，返回改一改">
        试墨
      </BackLink>
    </PoemStage>
  );
}

function TryPaper({ draft, onDraft }: Props) {
  const { title, text } = draft ?? EMPTY;
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const box = useRef<HTMLTextAreaElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const { width = 0, height = 0 } = useResizeObserver({
    ref: form as React.RefObject<HTMLDivElement>,
    box: 'border-box',
  });
  useDocumentTitle('试墨 · 字生万物');

  // The paper is drawn to fit the two fields, which fill the form.
  const paper = useMemo<PaintingOptions | null>(
    () =>
      width && height
        ? {
            w: width,
            h: height,
            seed: 17,
            transparent: true,
            paint: (g, w, h) =>
              drawLetterPaper(g, { x: 6, y: 0, w: w - 12, h: 54 }, { x: 6, y: 74, w: w - 12, h: h - 80 }),
          }
        : null,
    [width, height],
  );

  const change = (next: Partial<Draft>) => {
    setMessage('');
    onDraft({ title, text, ...next, author: '' });
  };

  const paste = async () => {
    try {
      const copied = await navigator.clipboard.readText();
      if (copied) return change({ text: copied });
    } catch {
      // Blocked or unsupported: fall through to pasting by hand.
    }
    box.current?.focus();
    setMessage('长按方框，再点“粘贴”');
  };

  const read = () => (enough(text) ? navigate('/try/read') : setMessage('先把诗贴进来'));

  return (
    <main className="try-paper">
      <BackLink to="/" label="年轮，返回全部诗">
        年轮
      </BackLink>
      <h1>试墨</h1>
      <div className="sheet" ref={form}>
        {paper && <InkCanvas options={paper} />}
        <input
          aria-label="诗名，可以不写"
          placeholder="诗名"
          maxLength={12}
          value={title}
          onChange={(e) => change({ title: e.target.value })}
        />
        <textarea
          ref={box}
          aria-label="把诗贴在这里"
          placeholder="把诗贴在这里"
          value={text}
          onChange={(e) => change({ text: e.target.value })}
        />
      </div>
      <div className="actions">
        <button type="button" className="button" aria-label="粘贴我复制好的诗" onClick={paste}>
          粘贴
        </button>
        <button type="button" className="button solid" aria-label="读诗，看看我的诗" onClick={read}>
          读诗
        </button>
      </div>
      <p className="error" aria-live="polite">
        {message}
      </p>
    </main>
  );
}

function TryDesk({ draft, onDraft, stage }: Props & { stage: Stage }) {
  const abai = usePoems('abai').poems;
  const classics = usePoems('classics').poems;
  const turn = useRef({ abai: 0, classics: 0 });
  const title = useRef<HTMLInputElement>(null);

  // Something to look at before the visitor writes anything.
  const shown: Draft = draft ?? classics[0] ?? EMPTY;
  const [painted] = useDebounceValue(shown, 250);

  const { w, h } = stage;
  const clear = useMemo<Clearing[]>(
    () => [{ x: 40, y: h - 400, w: Math.min(400, w * 0.4 - 40), h: 372, soft: 150 }],
    [w, h],
  );

  const change = (next: Partial<Draft>) =>
    onDraft({ title: shown.title, text: shown.text, ...next, author: '' });
  const show = (set: 'abai' | 'classics') => {
    const poems = set === 'abai' ? abai : classics;
    if (!poems.length) return;
    const p = poems[turn.current[set]++ % poems.length];
    onDraft({ ...p, text: p.text.replace(/([。！？])(?=.)/g, '$1\n') });
  };

  return (
    <PoemStage poem={painted} stage={stage} clear={clear} whole playerAt={0.64}>
      <BackLink to="/" label="年轮，返回全部诗">
        年轮
      </BackLink>
      <section className="desk" style={{ width: clear[0].w }}>
        <h1>试墨</h1>
        <input
          ref={title}
          aria-label="诗名，可以不写"
          placeholder="诗名"
          maxLength={24}
          value={shown.title}
          onChange={(e) => change({ title: e.target.value })}
        />
        <textarea
          aria-label="把诗贴在这里"
          placeholder="把诗贴在这里"
          value={shown.text}
          onChange={(e) => change({ text: e.target.value })}
        />
        <div className="actions">
          <button
            type="button"
            className="button"
            aria-label="清空，重新写"
            onClick={() => {
              onDraft(EMPTY);
              title.current?.focus();
            }}
          >
            清空
          </button>
          <button type="button" className="button" aria-label="看阿白的诗" onClick={() => show('abai')}>
            阿白
          </button>
          <button type="button" className="button" aria-label="看名家的诗" onClick={() => show('classics')}>
            名家
          </button>
        </div>
      </section>
    </PoemStage>
  );
}
