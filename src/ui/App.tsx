import { useRef, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { NO_FILTER } from '../poems/catalogue';
import type { PoemSet } from '../poems/usePoems';
import { LibraryScreen } from './LibraryScreen';
import { ListScreen } from './ListScreen';
import { PoemScreen } from './PoemScreen';
import { TreeScreen, type Selection } from './TreeScreen';
import { MyPoemScreen, TryScreen, type Draft } from './TryScreen';

export function App() {
  const [selection, setSelection] = useState<Selection>({ set: 'abai', index: 0 });
  // Pasted poems live here only: never stored, never sent, gone after a reload.
  const [draft, setDraft] = useState<Draft | null>(null);

  // Where we are in the 目录, so a poem leads back to it. Opening it from the tree starts afresh.
  const [filter, setFilter] = useState(NO_FILTER);
  const scroll = useRef(0);
  const freshList = () => {
    setFilter(NO_FILTER);
    scroll.current = 0;
  };
  const select = (set: PoemSet, index: number) => {
    // One set's poets and scenes mean nothing in the other.
    if (set !== selection.set) freshList();
    setSelection({ set, index });
  };

  return (
    <Routes>
      <Route path="/" element={<TreeScreen selection={selection} onSelect={select} onList={freshList} />} />
      <Route
        path="/list"
        element={
          <ListScreen
            set={selection.set}
            onSet={(set) => select(set, 0)}
            filter={filter}
            onFilter={setFilter}
            scroll={scroll}
          />
        }
      />
      <Route path="/poem/:set/:id" element={<PoemScreen onSelect={select} />} />
      <Route path="/try" element={<TryScreen draft={draft} onDraft={setDraft} />} />
      <Route path="/try/read" element={<MyPoemScreen draft={draft} />} />
      <Route path="/library" element={<LibraryScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
