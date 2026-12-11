import { ArrowUpRight, ChevronRight, Inbox } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/components/utilities';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';
import { officeSectionId } from '../frame/officeNav';
import { itemHref } from '../today/officeLinks';
import type { TodayItem, TodayItemKind } from '../today/todayModel';
import { ClassCover } from '../ui/ClassCover';
import { OFFICE_LIST_ITEM, OFFICE_LIST_ROW } from '../ui/styles';
import { SectionHead } from './SectionHead';

/** Past this many lines the rest fold away: the urgent ones come first. */
const SHOWN = 5;

// Colour for meaning only: late is rose, a draft due to be taught is amber.
// The dot repeats what the sentence beside it already says in words.
const URGENT: Partial<Record<TodayItemKind, string>> = {
  overdue: 'bg-rose-400',
  'draft-soon': 'bg-amber-300',
};

/** The kinds whose sentence doesn't say which class: it goes underneath. */
const NAMES_CLASS_BELOW: ReadonlySet<TodayItemKind> = new Set([
  'overdue',
  'due-soon',
  'to-review',
]);

/**
 * Needs you (owner, 2026-12-09): the one list of what's waiting on the
 * teacher — Today's "Needs you" and "Heads up" cards and the work to review,
 * merged and ranked (`attentionItems`). Every line starts with its class's
 * cover, as the inbox's and the week's rows do (or an inbox, for work from
 * several classes), says what's waiting in a plain sentence, and ends in its
 * action; the whole row is the link. A chevron opens the Inspector, an arrow
 * leaves for the class's own page.
 */
export const NeedsYou = ({
  items,
  isLoading,
}: {
  items: readonly TodayItem[];
  /** A class's assignments or roster are still on their way. */
  isLoading: boolean;
}) => {
  const { search } = useLocation();
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, SHOWN);

  return (
    <section
      id={officeSectionId('needs')}
      aria-label="Needs you"
      tabIndex={-1}
      className="flex min-w-0 scroll-mt-4 flex-col gap-2 outline-none"
    >
      <SectionHead title="Needs you" />
      {items.length === 0 && isLoading ? (
        <ul aria-busy aria-label="Loading" className="flex flex-col">
          {[0, 1, 2].map((i) => (
            <li
              key={i}
              aria-hidden
              className={cn(
                'flex h-[3.25rem] items-center gap-3',
                OFFICE_LIST_ITEM,
              )}
            >
              <span className="size-8 animate-pulse rounded-lg bg-white/[0.05] motion-reduce:animate-none" />
              <span className="h-3 w-3/5 animate-pulse rounded bg-white/[0.05] motion-reduce:animate-none" />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <p className="border-t border-daw-hairline py-4 text-[0.9375rem] leading-[1.375rem] text-daw-text-3">
          You’re all caught up.
        </p>
      ) : (
        <ul className="flex flex-col">
          {shown.map((item) => {
            const urgent = URGENT[item.kind];
            const inspects = item.target.page === 'work';
            const Arrow = inspects ? ChevronRight : ArrowUpRight;
            return (
              <li key={item.id} className={OFFICE_LIST_ITEM}>
                <Link
                  to={itemHref(item, search)}
                  // A named group: the cover inside zooms under a bare one.
                  className={cn(
                    OFFICE_LIST_ROW,
                    // py-1.5: a two-line row is 3.25rem, as the inbox's
                    // rows are, so their rules meet across the gutter.
                    'group/row min-h-[3.25rem] py-1.5',
                  )}
                >
                  <span className="relative shrink-0">
                    {item.classroomId ? (
                      <ClassCover
                        classroomId={item.classroomId}
                        className="size-8 rounded-lg"
                      />
                    ) : (
                      <span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.06] text-daw-text-2">
                        <Inbox aria-hidden className="size-4" />
                      </span>
                    )}
                    {urgent && (
                      <span
                        aria-hidden
                        className={cn(
                          'absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2 ring-daw-surface-1',
                          urgent,
                        )}
                      />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    {/* Never clamped: the number a teacher acts on ends it. */}
                    <span className="text-pretty text-[0.9375rem] leading-[1.375rem] text-daw-text">
                      {item.text}
                    </span>
                    {NAMES_CLASS_BELOW.has(item.kind) && (
                      <span className="truncate text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
                        {item.className}
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[0.8125rem] text-daw-text-3 group-hover/row:text-daw-text">
                    {item.action}
                    <Arrow aria-hidden className="size-3.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {items.length > SHOWN && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((v) => !v)}
          className={cn(
            '-ml-2 self-start rounded-full px-2 py-1 text-[0.8125rem] text-daw-text-3 hover:text-daw-text',
            TRANSITION,
            FOCUS_RING,
          )}
        >
          {all ? 'Show fewer' : `Show all ${items.length}`}
        </button>
      )}
    </section>
  );
};
