import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import type { PoemSet } from '../poems/usePoems';
import { LibraryScreen } from './LibraryScreen';
import { PoemScreen } from './PoemScreen';
import { TreeScreen, type Selection } from './TreeScreen';
import { MyPoemScreen, TryScreen, type Draft } from './TryScreen';

export function App() {
  const [selection, setSelection] = useState<Selection>({ set: 'abai', index: 0 });
  // Pasted poems live here only: never stored, never sent, gone after a reload.
  const [draft, setDraft] = useState<Draft | null>(null);
  const select = (set: PoemSet, index: number) => setSelection({ set, index });

  return (
    <Routes>
      <Route path="/" element={<TreeScreen selection={selection} onSelect={select} />} />
      <Route path="/poem/:set/:id" element={<PoemScreen onSelect={select} />} />
      <Route path="/try" element={<TryScreen draft={draft} onDraft={setDraft} />} />
      <Route path="/try/read" element={<MyPoemScreen draft={draft} />} />
      <Route path="/library" element={<LibraryScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
