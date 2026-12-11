import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { cn } from '@/components/utilities';
import { TeacherRoutes } from '@/constants/routes';
import { IconButton } from '@/daw/ui/IconButton';
import { PillGroup } from '@/daw/ui/Pill';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';
import {
  hasDragItem,
  readDragItem,
  setDragItem,
} from '@/features/classroom/annual/calendarDnd';
import { stepWeek } from '@/features/classroom/annual/calendarMath';
import { toIsoDate } from '@/features/classroom/annual/schoolCalendar';
import { useAnnualPlan } from '@/features/classroom/annual/useAnnualPlan';
import { useWeekGridData } from '@/features/classroom/annual/useWeekGridData';
import type { LessonStatus } from '@/features/classroom/plan/lessonStatus';
import { useLocalPlan } from '@/features/classroom/plan/useLocalPlan';
import type { Day } from '@/features/classroom/types';
import { useCanEditClassroom } from '@/hooks/data';
import { SectionHead } from '../dashboard/SectionHead';
import { officeSectionId } from '../frame/officeNav';
import { useOfficeInspector, withInspect } from '../frame/useOfficeInspector';
import type { TodayLesson } from '../today/todayModel';
import { ClassCover } from '../ui/ClassCover';
import { officeToast } from '../ui/officeToast';
import { OFFICE_LIST_ITEM, OFFICE_LIST_ROW } from '../ui/styles';
import {
  afterEmptyWeek,
  agendaDays,
  plannerDays,
  plannerForm,
  plannerLabel,
  weekFromParam,
  weekParamFor,
  type PlannerDay,
  type PlannerForm,
} from './plannerWeek';

/**
 * The week's columns. Five school days share the width; a weekend day takes
 * half a column, unless a class has a lesson on it this week, when it gets a
 * whole one (a title broke mid-word in half a column). Beside them, the
 * class column; or, on a narrower week, each class's name on its own line
 * above its days.
 */
const weekColumns = (
  form: Exclude<PlannerForm, 'agenda'>,
  busy: readonly boolean[],
): string =>
  [
    ...(form === 'grid' ? ['minmax(8rem, 11rem)'] : []),
    'repeat(5, minmax(0, 1fr))',
    ...busy.slice(5).map((b) => `minmax(0, ${b ? 1 : 0.5}fr)`),
  ].join(' ');

const HATCH =
  'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 7px)';

const STATUS_WORD: Record<LessonStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  assigned: 'Assigned',
  live: 'Live now',
};

const addDay = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  return toIsoDate(new Date(y, m - 1, d + n));
};

/**
 * How a lesson's state shows in the week. By shape first (a draft is a
 * dashed outline, a published lesson a filled chip) and in a word, so no
 * reading of it leans on colour. Colour is kept for the two states that ask
 * something of the teacher: a class that is live, and a draft due to be
 * taught today or tomorrow.
 */
const lessonLook = (status: LessonStatus, date: string, todayIso: string) => {
  const soon = date >= todayIso && date <= addDay(todayIso, 1);
  const draft = status === 'draft';
  return {
    word: STATUS_WORD[status],
    draft,
    tone:
      status === 'live'
        ? 'text-rose-200'
        : draft && soon
          ? 'text-amber-200'
          : // On a chip's fill the dimmest text falls under AA (3.4:1 when
            // the chip is open); a draft has no fill until it is open.
            draft
            ? 'text-daw-text-3'
            : 'text-daw-text-2',
  };
};

const longDay = (d: Date) =>
  d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

const shortDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * What a class with nothing in the shown week says instead: the way to its
 * next lesson's week, or that nothing is planned. The old page left such a
 * row blank, and a "Nothing planned" line sat far away in Needs you.
 */
const EmptyWeekNote = ({
  next,
  className,
}: {
  /** The class's next lesson after this week, if it has one. */
  next: string | null;
  className?: string;
}) => {
  const { pathname, search } = useLocation();
  if (!next) {
    return (
      <span className={cn('text-[0.8125rem] text-daw-text-3', className)}>
        Nothing planned
      </span>
    );
  }
  const params = new URLSearchParams(search);
  params.set('week', weekParamFor(next));
  return (
    <Link
      to={`${pathname}?${params}`}
      replace
      className={cn(
        'inline-flex scroll-mt-14 items-center gap-0.5 rounded-full py-1 text-[0.8125rem] leading-[1.125rem] text-daw-text-3 hover:text-daw-text',
        TRANSITION,
        FOCUS_RING,
        className,
      )}
    >
      Next: {shortDay(next)}
      <ChevronRight aria-hidden className="size-3.5" />
    </Link>
  );
};

/** One class's week: its lessons by day, droppable within the class. */
const PlannerRow = ({
  classroomId,
  name,
  form,
  columns,
  days,
  todayIso,
  dragging,
  onDragging,
  shared,
  onDaysOff,
}: {
  classroomId: string;
  name: string;
  form: Exclude<PlannerForm, 'agenda'>;
  /** The week's `grid-template-columns` (`weekColumns`). */
  columns: string;
  days: PlannerDay[];
  todayIso: string;
  /** The class whose lesson is being dragged, if one is. */
  dragging: string | null;
  onDragging: (classroomId: string | null) => void;
  /** The days off every class shares: the header names those, once. */
  shared: readonly string[];
  /** Hands up this class's days off this week, one label a day ('' = none). */
  onDaysOff: (classroomId: string, labels: string[]) => void;
}) => {
  const { pathname, search } = useLocation();
  const { scheduledDays, statusFor, getDay } = useWeekGridData(classroomId);
  const { nonSchoolMap } = useAnnualPlan(classroomId);
  const { saveDay } = useLocalPlan(classroomId);
  const canEdit = useCanEditClassroom(classroomId);
  const { target } = useOfficeInspector();
  const [dropIso, setDropIso] = useState<string | null>(null);
  const row = useRef<HTMLDivElement>(null);

  const byDate = useMemo(() => {
    const map = new Map<string, typeof scheduledDays>();
    for (const day of scheduledDays) {
      const iso = day.scheduledDate as string;
      map.set(iso, [...(map.get(iso) ?? []), day]);
    }
    return map;
  }, [scheduledDays]);

  const daysOff = days
    .map((d) => {
      const off = nonSchoolMap.get(d.iso);
      return off && off.kind !== 'weekend' ? off.label : '';
    })
    .join('\n');
  useEffect(
    () => onDaysOff(classroomId, daysOff.split('\n')),
    [classroomId, daysOff, onDaysOff],
  );

  // Moved by keyboard, the lesson is drawn afresh in its new day and the
  // focus would fall to the page: it goes with the lesson instead, so
  // Shift and the arrow can be pressed again (and after Undo, too).
  const refocus = (dayId: string) =>
    requestAnimationFrame(() =>
      row.current
        ?.querySelector<HTMLElement>(`[data-lesson="${CSS.escape(dayId)}"]`)
        ?.focus(),
    );
  // A move says where the lesson went (aloud too: the toast is a live
  // region) and can be taken back: its date only, on the lesson as it is
  // by then.
  const move = (day: Day, to: PlannerDay, byKey = false) => {
    const from = day.scheduledDate;
    if (from === to.iso) return;
    saveDay({ ...day, scheduledDate: to.iso });
    officeToast(
      `${day.label || 'Untitled lesson'} moved to ${longDay(to.date)}`,
      {
        undo: () => {
          const now = getDay(day.id);
          if (now) saveDay({ ...now, scheduledDate: from });
          if (byKey) refocus(day.id);
        },
      },
    );
  };
  const moveByKey = (day: Day, to: PlannerDay) => {
    move(day, to, true);
    refocus(day.id);
  };

  // A lesson stays in its class: while one is dragged, the other classes'
  // rows step back, so the rule shows before the drop does.
  const elsewhere = dragging !== null && dragging !== classroomId;
  const empty = afterEmptyWeek(
    scheduledDays.map((d) => d.scheduledDate as string),
    days,
  );

  return (
    <div
      ref={row}
      role="row"
      style={{ gridTemplateColumns: columns }}
      className={cn(
        'grid border-t border-daw-hairline transition-opacity duration-150 motion-reduce:transition-none',
        elsewhere && 'opacity-35',
      )}
    >
      <div
        role="rowheader"
        className={cn(
          'flex min-w-0',
          form === 'grid'
            ? 'flex-col items-start gap-0 py-1 pr-2'
            : 'col-span-full items-center justify-between gap-3 pb-1 pt-2',
        )}
      >
        <Link
          to={TeacherRoutes.plan({ classroomId })}
          title={`${name}: plan`}
          className={cn(
            // Its cover and its name keep the lists' two edges above it.
            '-ml-1.5 flex min-w-0 max-w-full scroll-mt-14 items-center gap-3 rounded-lg p-1.5 hover:bg-white/[0.05]',
            TRANSITION,
            FOCUS_RING,
          )}
        >
          <ClassCover
            classroomId={classroomId}
            className={form === 'grid' ? 'size-8 rounded-lg' : 'size-6 rounded'}
          />
          <span className="truncate text-[0.9375rem] leading-[1.375rem] text-daw-text">
            {name}
          </span>
        </Link>
        {empty !== undefined && (
          <EmptyWeekNote
            next={empty}
            className={form === 'grid' ? '-mt-1 pl-11' : 'shrink-0'}
          />
        )}
      </div>
      {days.map((d, at) => {
        const off = nonSchoolMap.get(d.iso);
        const holiday = off && off.kind !== 'weekend';
        const lessons = byDate.get(d.iso) ?? [];
        return (
          <div
            key={d.iso}
            role="cell"
            onDragOver={(e) => {
              if (!canEdit || !hasDragItem(e.dataTransfer)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              setDropIso(d.iso);
            }}
            onDragLeave={() => setDropIso(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDropIso(null);
              // The lesson's chip is drawn afresh in its new day, so the one
              // that was picked up never hears its own `dragend`.
              onDragging(null);
              const item = readDragItem(e.dataTransfer);
              const day = item ? getDay(item.id) : undefined;
              // A lesson stays in its class: only this row's lessons land.
              if (!canEdit || !day || day.classroomId !== classroomId) return;
              move(day, d);
            }}
            style={
              holiday || d.weekend ? { backgroundImage: HATCH } : undefined
            }
            className={cn(
              'flex min-w-0 flex-col gap-1 border-l border-daw-hairline p-0.5 @container/day',
              // Tall enough for a two-line lesson, so every row is one
              // height whether its lessons take one line or two.
              form === 'grid'
                ? 'min-h-[4.75rem]'
                : 'min-h-[3.5rem] [&:nth-child(2)]:border-l-0',
              TRANSITION,
              d.iso === todayIso && 'bg-white/[0.035]',
              dropIso === d.iso &&
                'bg-white/[0.09] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]',
            )}
          >
            {holiday && shared[at] !== off.label && (
              <span
                title={off.label}
                className="truncate px-1 pt-0.5 text-[0.6875rem] leading-4 text-daw-text-3"
              >
                {off.label}
              </span>
            )}
            {lessons.map((day) => {
              const open =
                target?.kind === 'lesson' &&
                target.classroomId === classroomId &&
                target.id === day.id;
              const look = lessonLook(statusFor(day).status, d.iso, todayIso);
              return (
                <Link
                  key={day.id}
                  to={`${pathname}${withInspect(search, { kind: 'lesson', classroomId, id: day.id })}`}
                  draggable={canEdit}
                  onDragStart={(e) => {
                    setDragItem(e.dataTransfer, { kind: 'day', id: day.id });
                    // A frame later, so the drag has begun before the other
                    // rows are redrawn (Chrome drops a drag whose page
                    // changes under it).
                    requestAnimationFrame(() => onDragging(classroomId));
                  }}
                  onDragEnd={() => onDragging(null)}
                  // The keyboard's drag: Shift and an arrow moves it a day.
                  // (Not Alt: Alt and an arrow is the browser's Back.)
                  onKeyDown={(e) => {
                    if (!canEdit || !e.shiftKey) return;
                    const step =
                      e.key === 'ArrowRight'
                        ? 1
                        : e.key === 'ArrowLeft'
                          ? -1
                          : 0;
                    const to = days[at + step];
                    if (!step || !to) return;
                    e.preventDefault();
                    moveByKey(day, to);
                  }}
                  data-lesson={day.id}
                  aria-keyshortcuts={
                    canEdit ? 'Shift+ArrowLeft Shift+ArrowRight' : undefined
                  }
                  aria-current={open ? 'true' : undefined}
                  title={day.label}
                  className={cn(
                    'flex min-w-0 scroll-mt-14 flex-col gap-0.5 rounded-md border px-1.5 py-1.5',
                    TRANSITION,
                    FOCUS_RING,
                    canEdit && 'cursor-grab active:cursor-grabbing',
                    look.draft
                      ? 'border-dashed border-white/20'
                      : 'border-transparent bg-white/[0.07]',
                    open
                      ? 'border-solid border-white/40 bg-white/[0.14]'
                      : look.draft
                        ? 'hover:border-white/35 hover:bg-white/[0.04]'
                        : 'hover:bg-white/[0.11]',
                  )}
                >
                  <span
                    className={cn(
                      'line-clamp-2 break-words text-[0.8125rem] leading-[1.125rem]',
                      d.iso < todayIso ? 'text-daw-text-2' : 'text-daw-text',
                    )}
                  >
                    {day.label || 'Untitled lesson'}
                  </span>
                  <span
                    className={cn(
                      'text-[0.6875rem] leading-4',
                      // Open, every chip is filled: the dimmest tone falls
                      // under AA there.
                      open && look.tone === 'text-daw-text-3'
                        ? 'text-daw-text-2'
                        : look.tone,
                      // Where the day is too narrow for the word (a half
                      // weekend column, a tight week), the chip's shape still
                      // says it, and a screen reader hears it.
                      'sr-only @[4.1rem]/day:not-sr-only @[4.1rem]/day:truncate',
                    )}
                  >
                    {look.word}
                  </span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/**
 * The week on a phone: read by day, each lesson a row that opens in the
 * Inspector (where its date can be changed — there is no dragging on
 * touch). Classes with nothing this week follow, each with the way to its
 * next lesson.
 */
const Agenda = ({
  classrooms,
  lessons,
  days,
  todayIso,
}: {
  classrooms: readonly { id: string; name: string }[];
  lessons: readonly TodayLesson[];
  days: PlannerDay[];
  todayIso: string;
}) => {
  const { pathname, search } = useLocation();
  const { target } = useOfficeInspector();
  const agenda = agendaDays(days, lessons, todayIso);
  const empties = classrooms.flatMap((c) => {
    const next = afterEmptyWeek(
      lessons.filter((l) => l.classroomId === c.id).map((l) => l.date),
      days,
    );
    return next === undefined ? [] : [{ ...c, next }];
  });

  return (
    <div className="flex flex-col">
      {agenda.length === 0 && (
        <p className="border-t border-daw-hairline py-4 text-[0.9375rem] leading-[1.375rem] text-daw-text-3">
          No lessons this week.
        </p>
      )}
      <ol className="flex flex-col">
        {agenda.map((d) => {
          const isToday = d.iso === todayIso;
          return (
            <li
              key={d.iso}
              className="flex flex-col border-t border-daw-hairline py-2"
            >
              <span
                aria-current={isToday ? 'date' : undefined}
                className={cn(
                  'flex items-baseline gap-1.5 py-1 text-[0.6875rem] leading-4',
                  isToday ? 'text-daw-text' : 'text-daw-text-3',
                )}
              >
                <span className="uppercase tracking-[0.08em]">
                  {d.date.toLocaleDateString('en-US', { weekday: 'long' })}
                </span>
                <span>{d.date.getDate()}</span>
                {isToday && <span className="text-daw-text-2">· Today</span>}
              </span>
              {d.lessons.length === 0 ? (
                <span className="py-1 text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
                  Nothing today
                </span>
              ) : (
                <ul className="flex flex-col">
                  {d.lessons.map((l) => {
                    const open =
                      target?.kind === 'lesson' &&
                      target.classroomId === l.classroomId &&
                      target.id === l.day.id;
                    const look = lessonLook(l.status, d.iso, todayIso);
                    return (
                      <li key={`${l.classroomId}/${l.day.id}`}>
                        <Link
                          to={`${pathname}${withInspect(search, { kind: 'lesson', classroomId: l.classroomId, id: l.day.id })}`}
                          aria-current={open ? 'true' : undefined}
                          className={cn(
                            OFFICE_LIST_ROW,
                            'min-h-[3.25rem] py-1.5',
                            open && 'bg-white/[0.08] hover:bg-white/[0.08]',
                          )}
                        >
                          <ClassCover
                            classroomId={l.classroomId}
                            className="size-8 rounded-lg"
                          />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="text-[0.9375rem] leading-[1.375rem] text-daw-text">
                              {l.day.label || 'Untitled lesson'}
                            </span>
                            <span className="truncate text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
                              {l.className} ·{' '}
                              <span className={look.tone}>{look.word}</span>
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      {empties.length > 0 && (
        <ul
          aria-label="Classes with nothing this week"
          className="flex flex-col"
        >
          {empties.map((c) => (
            <li
              key={c.id}
              className={cn(
                OFFICE_LIST_ITEM,
                'flex min-h-11 flex-wrap items-center justify-between gap-x-3',
              )}
            >
              <Link
                to={TeacherRoutes.plan({ classroomId: c.id })}
                className={cn(
                  '-ml-1.5 flex min-w-0 items-center gap-2.5 rounded-lg p-1.5 hover:bg-white/[0.05]',
                  TRANSITION,
                  FOCUS_RING,
                )}
              >
                <ClassCover classroomId={c.id} className="size-6 rounded" />
                <span className="truncate text-[0.9375rem] leading-[1.375rem] text-daw-text">
                  {c.name}
                </span>
              </Link>
              <EmptyWeekNote next={c.next} className="shrink-0" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/**
 * The week's form, from its own width: measured before paint, then kept.
 * A change of form draws the lessons afresh; a lesson that had the focus
 * keeps it, in its new place.
 */
const usePlannerForm = () => {
  const ref = useRef<HTMLElement>(null);
  const [form, setForm] = useState<PlannerForm | null>(null);
  const shown = useRef<PlannerForm | null>(null);
  const carried = useRef<string | null>(null);
  useLayoutEffect(() => {
    shown.current = form;
    const href = carried.current;
    carried.current = null;
    if (href) {
      ref.current
        ?.querySelector<HTMLElement>(`a[href="${CSS.escape(href)}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [form]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rem =
      parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const measure = () => {
      const next = plannerForm(el.clientWidth / rem);
      if (shown.current && shown.current !== next) {
        const active = document.activeElement;
        carried.current =
          active instanceof HTMLAnchorElement && el.contains(active)
            ? active.getAttribute('href')
            : null;
      }
      setForm(next);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, form] as const;
};

/**
 * The week across every class (owner, 2026-11-09; on the Office dashboard
 * since 2026-12-09, where it replaced the Planner page and Today's "This
 * week" shelf): one row a class, days lined up — Common Planner's view,
 * which teachers asked to keep their classes aligned day by day. A lesson
 * opens in the Inspector; drag it (or Shift and an arrow key) to another day
 * of its class to move it, and Undo takes the move back. `?week=` keeps the
 * week. It never scrolls sideways: a narrow week changes form instead (see
 * `plannerForm`).
 */
export const WeekPlanner = ({
  classrooms,
  lessons,
  today,
}: {
  classrooms: readonly { id: string; name: string }[];
  /** Every class's dated lessons (the digests'), for the agenda. */
  lessons: readonly TodayLesson[];
  today: Date;
}) => {
  const [params, setParams] = useSearchParams();
  const todayIso = toIsoDate(today);
  const anchor = weekFromParam(params.get('week'), today);
  const days = plannerDays(anchor);
  const thisWeek = weekFromParam(null, today).getTime() === anchor.getTime();
  const [dragging, setDragging] = useState<string | null>(null);
  const [daysOff, setDaysOff] = useState<Record<string, string[]>>({});
  const [ref, form] = usePlannerForm();
  // A weekend day with a lesson on it this week gets a whole column.
  const busy = days.map(
    (d) => d.weekend && lessons.some((l) => l.date === d.iso),
  );
  const columns = form && form !== 'agenda' ? weekColumns(form, busy) : '';

  const onDaysOff = useCallback(
    (classroomId: string, labels: string[]) =>
      setDaysOff((prev) =>
        prev[classroomId]?.join('\n') === labels.join('\n')
          ? prev
          : { ...prev, [classroomId]: labels },
      ),
    [],
  );
  // A day off that every class has, under the same name ("Winter break").
  const shared = days.map((_, at) => {
    const labels = classrooms.map((c) => daysOff[c.id]?.[at] ?? '');
    return labels.length > 0 && labels.every((l) => l && l === labels[0])
      ? labels[0]
      : '';
  });

  const goTo = (next: Date | null) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (next) p.set('week', toIsoDate(next));
        else p.delete('week');
        return p;
      },
      { replace: true },
    );

  const sorted = [...classrooms].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section
      ref={ref}
      id={officeSectionId('week')}
      aria-label="The week"
      tabIndex={-1}
      className="flex min-w-0 scroll-mt-4 flex-col gap-2 outline-none"
    >
      {/* "Week", not "This week": the lit pill beside it already says so. */}
      <SectionHead title="Week" meta={plannerLabel(days)}>
        <PillGroup label="Week" className="[&_button]:font-normal">
          <IconButton
            label="Previous week"
            icon={<ChevronLeft />}
            variant="bare"
            size="lg"
            onClick={() => goTo(stepWeek(anchor, -1))}
          />
          {/* Lit while it is the week shown; otherwise the way back to it. */}
          <button
            type="button"
            aria-pressed={thisWeek}
            onClick={() => goTo(null)}
            className={cn(
              'h-8 rounded-[var(--daw-radius-md)] px-3 text-[0.8125rem] text-daw-pill-text hover:bg-daw-chip hover:text-daw-text aria-pressed:bg-daw-pill-on aria-pressed:text-daw-text',
              TRANSITION,
              FOCUS_RING,
            )}
          >
            This week
          </button>
          <IconButton
            label="Next week"
            icon={<ChevronRight />}
            variant="bare"
            size="lg"
            onClick={() => goTo(stepWeek(anchor, 1))}
          />
        </PillGroup>
      </SectionHead>

      {form === 'agenda' && (
        <Agenda
          classrooms={sorted}
          lessons={lessons}
          days={days}
          todayIso={todayIso}
        />
      )}
      {(form === 'grid' || form === 'stacked') && (
        <div
          role="table"
          aria-label={`Week of ${plannerLabel(days)}`}
          // The day header carries the rule under it, so it still has an
          // edge when it sticks and the first class has scrolled away.
          className="flex flex-col border-b border-daw-hairline [&>[role=row]:nth-child(2)]:border-t-0"
        >
          {/* Stays in view while a long week of classes scrolls under it. */}
          <div
            role="row"
            style={{ gridTemplateColumns: columns }}
            className="sticky top-0 z-[2] grid border-b border-daw-hairline bg-daw-surface-1"
          >
            {/* Holds the class column; its name is for screen readers. */}
            <div
              role="columnheader"
              className={form === 'stacked' ? 'sr-only' : undefined}
            >
              <span className="sr-only">Class</span>
            </div>
            {days.map((d, at) => {
              const isToday = d.iso === todayIso;
              return (
                <div
                  key={d.iso}
                  role="columnheader"
                  aria-current={isToday ? 'date' : undefined}
                  className={cn(
                    'flex min-w-0 flex-col gap-0.5 overflow-hidden pb-2 pt-1.5 text-[0.6875rem] leading-4 @container/col',
                    d.weekend && !busy[at] ? 'px-1' : 'px-2',
                    isToday
                      ? 'rounded-t-md bg-white/[0.035] text-daw-text'
                      : 'text-daw-text-3',
                  )}
                >
                  {/* Weekday over date where the column is too narrow for
                      both on one line, so neither is cut. */}
                  <span className="flex min-w-0 flex-col items-start @[2.75rem]/col:flex-row @[2.75rem]/col:items-baseline @[2.75rem]/col:gap-1.5">
                    <span className="uppercase tracking-[0.08em]">
                      {d.date.toLocaleDateString('en-US', {
                        weekday: 'short',
                      })}
                    </span>
                    <span
                      className={cn(
                        'text-[0.8125rem]',
                        !isToday && 'text-daw-text-2',
                      )}
                    >
                      {d.date.getDate()}
                    </span>
                    {/* Only where it shows whole: the lit column and
                        aria-current already say it. */}
                    {isToday && (
                      <span className="ml-auto hidden text-daw-text-2 @[5rem]/col:inline">
                        Today
                      </span>
                    )}
                  </span>
                  {shared[at] && (
                    <span
                      title={shared[at]}
                      className="truncate text-daw-text-3"
                    >
                      {shared[at]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {sorted.map((c) => (
            <PlannerRow
              key={c.id}
              classroomId={c.id}
              name={c.name}
              form={form}
              columns={columns}
              days={days}
              todayIso={todayIso}
              dragging={dragging}
              onDragging={setDragging}
              shared={shared}
              onDaysOff={onDaysOff}
            />
          ))}
        </div>
      )}
    </section>
  );
};
