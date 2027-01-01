import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { usePoems, type PoemSet } from '../poems/usePoems';
import { BackLink } from './controls';
import { PoemStage } from './PoemStage';
import { useStage } from './useStage';

/** One poem from either set, with previous and next. */
export function PoemScreen({ onSelect }: { onSelect: (set: PoemSet, index: number) => void }) {
  const params = useParams();
  const set: PoemSet = params.set === 'classics' ? 'classics' : 'abai';
  const { poems, loading } = usePoems(set);
  const stage = useStage();
  const navigate = useNavigate();
  const { state } = useLocation();
  const fromList = state?.from === 'list';

  const index = poems.findIndex((p) => p.id === params.id);

  const go = (d: number) => {
    const next = poems[(index + d + poems.length) % poems.length];
    navigate(`/poem/${set}/${next.id}`, { replace: true, state: fromList ? state : undefined });
  };

  // The tree opens on the poem we were reading.
  useEffect(() => {
    if (index >= 0) onSelect(set, index);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onSelect is recreated on every render
  }, [set, index]);

  if (index < 0) return loading ? <main className="screen" aria-busy /> : <Navigate to="/" replace />;

  return (
    <PoemStage poem={poems[index]} stage={stage} onTurn={go} landed={!!state?.landed}>
      {fromList ? (
        <BackLink to="/list" label="目录，返回挑诗">
          目录
        </BackLink>
      ) : (
        <BackLink to="/" label="年轮，返回全部诗">
          年轮
        </BackLink>
      )}
    </PoemStage>
  );
}
