import type { ReactNode } from 'react';
import { FixedDigits } from '@/components/common/FixedDigits';
import { OFFICE_SECTION_TITLE } from '../ui/styles';

/**
 * A section's head on the Office dashboard: its name, the one figure that
 * belongs beside it (how many are waiting, which week), and its controls at
 * the far end. Hierarchy is size and colour only; nothing here is bold.
 */
export const SectionHead = ({
  title,
  count,
  counts,
  meta,
  children,
}: {
  title: string;
  /** A live count beside the title: only one a teacher acts on. */
  count?: number;
  /** What the count is of, for a screen reader ("to review"). */
  counts?: string;
  /** A quiet line beside the title (the week's dates). */
  meta?: string;
  /** The section's controls, at the far end. */
  children?: ReactNode;
}) => (
  <header className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
    <h2 className={OFFICE_SECTION_TITLE}>{title}</h2>
    {count !== undefined && count > 0 && (
      <span className="text-[0.9375rem] text-daw-text-3">
        {/* Each digit sits in its own cell, which a screen reader would
            spell out one by one: it gets the number in words instead. */}
        <FixedDigits aria-hidden text={String(count)} />
        <span className="sr-only">
          {count} {counts}
        </span>
      </span>
    )}
    {meta && <span className="text-[0.9375rem] text-daw-text-3">{meta}</span>}
    {children && (
      <div className="ml-auto flex items-center gap-1">{children}</div>
    )}
  </header>
);
