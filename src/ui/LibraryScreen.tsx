import { effectsIn, GROUPS } from '../effects';
import { librarySheet } from '../engine/librarySheet';
import { BackLink } from './controls';
import { EffectTile } from './EffectTile';
import { useDocumentTitle } from 'usehooks-ts';
import { SaveButton } from './SaveButton';
import { SoundButton } from './SoundButton';
import { useStage } from './useStage';

/** 字库: every effect and the characters that trigger it. */
export function LibraryScreen() {
  useDocumentTitle('字库 · 字生万物');
  const { wide } = useStage();
  return (
    <main className="library">
      <BackLink to="/" label="年轮，返回全部诗">
        年轮
      </BackLink>
      <SaveButton take={librarySheet} alt="字库的图片" wide={wide} />
      <SoundButton />
      <h1>字库</h1>
      {GROUPS.map((group) => (
        <section key={group} aria-label={group}>
          <h2>{group}</h2>
          <ul>
            {effectsIn(group).map((e) => (
              <EffectTile key={e.id} effect={e} />
            ))}
          </ul>
        </section>
      ))}
      <p className="library-note">
        词先于字。「鬓雪」化作银丝，不落雪；「花甲」「三月」「司马」不动，因为说的不是花、月、马。
      </p>
      <p className="library-credit">
        名家诗词来自 <a href="https://github.com/chinese-poetry/chinese-poetry">chinese-poetry</a> ·{' '}
        <a href={`${import.meta.env.BASE_URL}licenses.txt`}>许可</a>
      </p>
    </main>
  );
}
