import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Link } from 'react-router';
import { useDocumentTitle } from 'usehooks-ts';
import { catalogue, firstLine, type Filter } from '../poems/catalogue';
import { signature } from '../poems/types';
import { usePoems, type PoemSet } from '../poems/usePoems';
import { BackLink, SetTabs } from './controls';

interface Props {
  set: PoemSet;
  onSet: (set: PoemSet) => void;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  /** How far the list is scrolled. Kept outside, so a poem leads back to the same place. */
  scroll: RefObject<number>;
}

/** 目录: every poem in one list, narrowed by form, by poet and by what is in the poem. 名家 can also be searched. */
export function ListScreen({ set, onSet, filter, onFilter, scroll }: Props) {
  useDocumentTitle('目录 · 字生万物');
  const { poems: all, loading, failed } = usePoems(set);
  const { poems, forms, poets, scenes } = useMemo(() => catalogue(all, filter), [all, filter]);

  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = list.current!;
    el.scrollTop = scroll.current;
    // Read on the way out: a scroll event can still be waiting when a row is tapped.
    return () => {
      scroll.current = el.scrollTop;
    };
  }, [scroll]);

  const toTop = () => {
    list.current!.scrollTop = 0;
  };
  const narrow = (change: Partial<Filter>) => {
    toTop();
    onFilter({ ...filter, ...change });
  };

  return (
    <main className="screen list">
      <BackLink to="/" label="年轮，返回首页">
        年轮
      </BackLink>
      <SetTabs
        set={set}
        onSet={(next) => {
          toTop();
          onSet(next);
        }}
      />
      <header>
        <h1>目录</h1>
        {/* A handful of poems by 阿白 needs no search. */}
        {set === 'classics' && (
          <input
            type="search"
            aria-label="找诗：诗名、作者或诗句"
            placeholder="找诗"
            value={filter.query}
            onChange={(e) => narrow({ query: e.target.value })}
          />
        )}
      </header>
      {(forms.length > 0 || poets.length > 0 || scenes.length > 0) && (
        <div className="facets">
          <Facet
            name="体裁"
            label="按体裁找"
            options={forms}
            value={filter.form}
            onPick={(form) => narrow({ form })}
          />
          <Facet
            name="诗人"
            label="按诗人找"
            options={poets}
            value={filter.poet}
            onPick={(poet) => narrow({ poet })}
          />
          <Facet
            name="景物"
            label="按诗里的景物找"
            options={scenes}
            value={filter.scene}
            onPick={(scene) => narrow({ scene })}
          />
        </div>
      )}
      <div className="rows" ref={list}>
        <ul aria-busy={loading}>
          {poems.map((p) => (
            <li key={p.id}>
              <Link to={`/poem/${set}/${p.id}`} state={{ from: 'list' }}>
                <span className="row-title">{p.title}</span>
                <span className="row-more">
                  <span>{signature({ ...p, title: '' })}</span>
                  <span className="row-line">{firstLine(p)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-live="polite">
          {failed && <p className="error">诗没有取到，请再打开一次</p>}
          {!failed && !loading && !poems.length && <p className="nothing">没有找到</p>}
        </div>
      </div>
    </main>
  );
}

interface FacetProps {
  name: string;
  label: string;
  options: string[];
  /** Empty for 全部. */
  value: string;
  onPick: (value: string) => void;
}

/** One row of choices that scrolls sideways, or nothing when there is no choice. Tapping the current choice clears it. */
function Facet({ name, label, options, value, onPick }: FacetProps) {
  const row = useRef<HTMLDivElement>(null);
  // Coming back from a poem: the current choice may be far along the row.
  useLayoutEffect(() => {
    const el = row.current;
    const chosen = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && chosen)
      el.scrollLeft = chosen.offsetLeft - el.offsetLeft - (el.clientWidth - chosen.offsetWidth) / 2;
  }, []);

  if (!options.length) return null;
  return (
    <div className="facet" role="group" aria-label={label}>
      <span aria-hidden>{name}</span>
      <div ref={row}>
        {['', ...options].map((o) => (
          <button
            key={o}
            type="button"
            className="tab"
            aria-pressed={o === value}
            onClick={() => onPick(o === value ? '' : o)}
          >
            <span>{o || '全部'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
