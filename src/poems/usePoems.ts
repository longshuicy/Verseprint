import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchClassics } from './classicsApi';
import { loadPoemFile } from './files';
import type { Poem } from './types';

export type PoemSet = 'abai' | 'classics';

export interface PoemList {
  poems: Poem[];
  /** True until every source has answered or failed. */
  loading: boolean;
  /** Nothing to show at all. */
  failed: boolean;
}

/**
 * 阿白: her poem file.
 * 名家: a small local file first, so there is always something to read, then the API's poems.
 */
export function usePoems(set: PoemSet): PoemList {
  const file = useQuery({
    queryKey: ['poems', set],
    queryFn: ({ signal }) => loadPoemFile(set, signal),
  });
  const local = file.data;
  const api = useQuery({
    queryKey: ['classics-api'],
    queryFn: ({ signal }) => fetchClassics(local!, signal),
    enabled: set === 'classics' && !!local,
  });
  const more = set === 'classics' ? api.data : undefined;
  const poems = useMemo(() => [...(local ?? []), ...(more ?? [])], [local, more]);
  return {
    poems,
    loading: file.isPending || (set === 'classics' && file.isSuccess && api.isPending),
    failed: file.isError,
  };
}
