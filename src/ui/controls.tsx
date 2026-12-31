import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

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
