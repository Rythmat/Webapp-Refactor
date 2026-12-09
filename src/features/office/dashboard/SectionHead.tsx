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
  meta,
  children,
}: {
  title: string;
  /** A live count beside the title: only one a teacher acts on. */
  count?: number;
  /** A quiet line beside the title (the week's dates). */
  meta?: string;
  /** The section's controls, at the far end. */
  children?: ReactNode;
}) => (
  <header className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
    <h2 className={OFFICE_SECTION_TITLE}>{title}</h2>
    {count !== undefined && count > 0 && (
      <span className="text-[0.875rem] text-daw-text-3">
        <FixedDigits text={String(count)} />
      </span>
    )}
    {meta && <span className="text-[0.875rem] text-daw-text-3">{meta}</span>}
    {children && (
      <div className="ml-auto flex items-center gap-1">{children}</div>
    )}
  </header>
);
