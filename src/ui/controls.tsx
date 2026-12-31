import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { PoemSet } from '../poems/usePoems';

interface ArrowProps {
  to: 'prev' | 'next';
  /** What it steps through: 首 for poems, 句 for the sentences of a long one. */
  unit?: '首' | '句';
  disabled?: boolean;
  onClick: () => void;
}

export function Arrow({ to, unit = '首', disabled, onClick }: ArrowProps) {
  const Icon = to === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={(to === 'prev' ? '上一' : '下一') + unit}
      aria-disabled={disabled}
      onClick={() => disabled || onClick()}
    >
      <Icon size={28} aria-hidden />
    </button>
  );
}

export function BackLink({ to, label, children }: { to: string; label: string; children: ReactNode }) {
  return (
    <Link to={to} className="back" aria-label={label}>
      <ChevronLeft size={26} aria-hidden />
      <span>{children}</span>
    </Link>
  );
}

const SETS: { set: PoemSet; name: string; label: string }[] = [
  { set: 'abai', name: '阿白', label: '阿白的诗' },
  { set: 'classics', name: '名家', label: '名家的诗' },
];

/** 阿白 or 名家. */
export function SetTabs({ set, onSet }: { set: PoemSet; onSet: (set: PoemSet) => void }) {
  return (
    <nav className="sets" aria-label="诗集">
      {SETS.map((s) => (
        <button
          key={s.set}
          type="button"
          className="tab"
          aria-label={s.label}
          aria-pressed={s.set === set}
          onClick={() => onSet(s.set)}
        >
          <span>{s.name}</span>
        </button>
      ))}
    </nav>
  );
}
