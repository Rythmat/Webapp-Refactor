import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/components/utilities';
import { Segmented } from '@/daw/ui/Segmented';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';
import { SectionHead } from '../dashboard/SectionHead';
import { officeSectionId } from '../frame/officeNav';
import {
  useOfficeInspector,
  withInspect,
  workTarget,
} from '../frame/useOfficeInspector';
import { ClassCover } from '../ui/ClassCover';
import { OFFICE_LIST_ITEM, OFFICE_LIST_ROW } from '../ui/styles';
import type { ReviewItem } from './reviewModel';

type Show = 'todo' | 'done';

/** On a phone, this many pieces show before "Show all". */
const SHOWN = 5;

/** "12m", "3h", "2d", then the date once it is over a week old. */
const ago = (iso: string) => {
  const then = new Date(iso);
  const mins = Math.round((Date.now() - then.getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h`;
  if (mins < 60 * 24 * 7) return `${Math.round(mins / 1440)}d`;
  return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

/**
 * The Office's inbox (owner, 2026-12-09; it was the Review page's left-hand
 * queue): every class's turned-in work, newest first. A piece opens in the
 * Inspector, where it is marked reviewed and the next one follows; a
 * reviewed piece leaves the list.
 *
 * A long queue must not push the week out of reach. Beside Needs you it
 * scrolls inside itself, a little over five rows tall, and fades at
 * whichever end has more (a row sliced through its words read as a bug).
 * In the rail of a very wide screen it has the height for nine. On a phone,
 * where a list that scrolls inside the page traps the thumb, it shows five
 * and "Show all".
 */
export const ReviewInbox = ({
  queue,
  isLoading,
}: {
  queue: readonly ReviewItem[];
  isLoading: boolean;
}) => {
  const { pathname, search } = useLocation();
  const { target } = useOfficeInspector();
  const reduceMotion = useReducedMotion();
  const [show, setShow] = useState<Show>('todo');
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  // Which ends of the list have rows beyond them: those ends fade.
  const [more, setMore] = useState({ above: false, below: false });
  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const above = el.scrollTop > 1;
    const below = el.scrollHeight - el.clientHeight - el.scrollTop > 1;
    setMore((prev) =>
      prev.above === above && prev.below === below ? prev : { above, below },
    );
  }, []);

  const waiting = queue.filter((i) => !i.reviewed);
  const reviewed = queue.length - waiting.length;
  // Nothing reviewed any more (a mark taken back): back to what is waiting,
  // so the list does not later open on the Reviewed side by itself.
  useEffect(() => {
    if (reviewed === 0) setShow('todo');
  }, [reviewed]);
  // With nothing reviewed there is nothing to switch to.
  const showing: Show = reviewed > 0 ? show : 'todo';
  const visible =
    showing === 'todo' ? waiting : queue.filter((i) => i.reviewed);
  const openKey =
    target?.kind === 'work' ? `${target.classroomId}/${target.id}` : null;
  // A piece past the fold opened (from Needs you, a link, a reload): the
  // list unfolds once, so the open row is not hidden; "Show fewer" still
  // folds it. Set while rendering, so no frame shows the row gone.
  const [seenKey, setSeenKey] = useState<string | null>(null);
  if (seenKey !== openKey) {
    setSeenKey(openKey);
    if (!all && visible.findIndex((i) => i.key === openKey) >= SHOWN) {
      setAll(true);
    }
  }

  useEffect(() => {
    measure();
    const el = list.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, visible.length, all]);
  const fade = `linear-gradient(to bottom, transparent, #000 ${
    more.above ? '1rem' : '0rem'
  }, #000 calc(100% - ${more.below ? '1.75rem' : '0rem'}), transparent)`;

  return (
    <section
      id={officeSectionId('review')}
      aria-label="Work to review"
      tabIndex={-1}
      className="flex min-w-0 scroll-mt-4 flex-col gap-2 outline-none"
    >
      <SectionHead title="Review" count={waiting.length} counts="to review">
        {reviewed > 0 && (
          <Segmented<Show>
            label="Show"
            className="[&_button]:font-normal"
            options={[
              { value: 'todo', label: 'To review' },
              { value: 'done', label: 'Reviewed' },
            ]}
            value={showing}
            onValueChange={setShow}
          />
        )}
      </SectionHead>

      {isLoading && queue.length === 0 ? (
        <ul aria-busy aria-label="Loading work" className="flex flex-col">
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
              <span className="h-3 w-2/5 animate-pulse rounded bg-white/[0.05] motion-reduce:animate-none" />
            </li>
          ))}
        </ul>
      ) : visible.length === 0 ? (
        <p className="border-t border-daw-hairline py-4 text-[0.9375rem] leading-[1.375rem] text-daw-text-3">
          {showing === 'done'
            ? 'Nothing reviewed yet.'
            : queue.length === 0
              ? 'No work turned in yet. When students finish an assignment, it lands here.'
              : 'You’re all caught up.'}
        </p>
      ) : (
        <ul
          ref={list}
          onScroll={measure}
          style={
            more.above || more.below
              ? { maskImage: fade, WebkitMaskImage: fade }
              : undefined
          }
          className={cn(
            // The wheel carries on to the page at the list's ends (no
            // overscroll containment), and a row tabbed to lands clear of
            // the fades (scroll padding).
            'flex flex-col @[40rem]/dash:-mx-2 @[40rem]/dash:max-h-[18.375rem] @[40rem]/dash:scroll-pb-8 @[40rem]/dash:scroll-pt-5 @[40rem]/dash:overflow-y-auto @[40rem]/dash:px-2 @[104rem]/dash:max-h-[31rem] @[40rem]/dash:[scrollbar-width:thin]',
            !all &&
              '[&>li:nth-child(n+6)]:hidden @[40rem]/dash:[&>li:nth-child(n+6)]:block',
          )}
        >
          <AnimatePresence initial={false}>
            {visible.map((item) => {
              const on = item.key === openKey;
              const to = workTarget(item.key);
              return (
                <motion.li
                  key={item.key}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { opacity: 0, height: 0, overflow: 'hidden' }
                  }
                  transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                  className={cn('shrink-0', OFFICE_LIST_ITEM)}
                >
                  <Link
                    to={`${pathname}${to ? withInspect(search, to) : search}`}
                    aria-current={on ? 'true' : undefined}
                    className={cn(
                      OFFICE_LIST_ROW,
                      'h-[3.25rem]',
                      on && 'bg-white/[0.08] hover:bg-white/[0.08]',
                    )}
                  >
                    <ClassCover
                      classroomId={item.classroomId}
                      className="size-8 rounded-lg"
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[0.9375rem] leading-[1.375rem] text-daw-text">
                        {item.studentName}
                      </span>
                      <span className="truncate text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
                        {item.assignmentTitle} · {item.className}
                      </span>
                    </span>
                    <span className="shrink-0 text-[0.8125rem] text-daw-text-3">
                      {item.reviewed ? (
                        <Check aria-label="Reviewed" className="size-3.5" />
                      ) : (
                        <time dateTime={item.turnedInAt}>
                          {ago(item.turnedInAt)}
                        </time>
                      )}
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
      {visible.length > SHOWN && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((v) => !v)}
          className={cn(
            '-ml-2 self-start rounded-full px-2 py-1 text-[0.8125rem] text-daw-text-3 hover:text-daw-text @[40rem]/dash:hidden',
            TRANSITION,
            FOCUS_RING,
          )}
        >
          {all ? 'Show fewer' : `Show all ${visible.length}`}
        </button>
      )}
    </section>
  );
};
