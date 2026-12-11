import { Pencil, Play, Radio, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MicroLabel } from '@/components/kit';
import { cn } from '@/components/utilities';
import { OFFICE_LESSONS_SCOPE } from '@/constants/officeScopes';
import { TeacherRoutes } from '@/constants/routes';
import { Button } from '@/daw/ui/Button';
import { EmptyState } from '@/daw/ui/EmptyState';
import { FOCUS_RING, TYPE_CLASS } from '@/daw/ui/styles';
import { useWeekGridData } from '@/features/classroom/annual/useWeekGridData';
import { useGoLive } from '@/features/classroom/live/useGoLive';
import { StatusChip } from '@/features/classroom/plan/lessonStatus';
import { useLocalPlan } from '@/features/classroom/plan/useLocalPlan';
import {
  SECTIONS,
  SECTION_LABEL,
  groupSlidesBySection,
  sectionNumber,
} from '@/features/classroom/slides/sections';
import type { Day } from '@/features/classroom/types';
import { useCanEditClassroom, useClassroom } from '@/hooks/data';
import { useBuiltInLessons } from '../lessons/useBuiltInLessons';
import { leadVerb, relativeDay } from '../today/todayModel';
import { LessonStill } from '../ui/LessonStill';
import { officeToast } from '../ui/officeToast';
import { TeachLessonForm } from './TeachLessonForm';

/** "Thursday, Dec 10", with the year when it is not this one. */
const longDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    ...(y !== new Date().getFullYear() && { year: 'numeric' }),
  });
};

/** The field takes dates in this window: it only stops nonsense (year 2). */
const MIN_DATE = '2000-01-01';
const maxDate = () => `${new Date().getFullYear() + 5}-12-31`;

/**
 * The lesson's day, changed here (owner, 2026-12-09): the week's drag has no
 * touch, and the Inspector opens on any tap. Cleared, the lesson leaves the
 * calendar.
 *
 * A date field reports every keystroke and every arrow press as a date:
 * saved as they came, typing "14" sent the lesson to the 1st and then the
 * 14th, and one arrow moved it a month. So the field keeps what is typed and
 * the lesson moves once the typing has stopped, or on Enter or Escape, or
 * when the field is left; and the move says where it went, with Undo, as a
 * drag does. Only a whole date moves it: a part cleared or a year half typed
 * is waited out, and put back if the field is left that way. A field
 * cleared on purpose takes the lesson off the calendar on Enter or on
 * leaving it, never on a pause.
 */
const ScheduledField = ({
  day,
  onMove,
}: {
  day: Day;
  onMove: (date: string | null) => void;
}) => {
  const saved = day.scheduledDate ?? '';
  const [draft, setDraft] = useState(saved);
  const input = useRef<HTMLInputElement>(null);
  // Moved from elsewhere (a drag in the week, Undo): the field follows.
  useEffect(() => setDraft(saved), [saved]);

  // A part cleared reads as '' and badInput; year 2 is under the minimum.
  const whole = () => !input.current || input.current.validity.valid;
  const commit = (value: string) => {
    if (value !== saved && whole()) onMove(value || null);
  };
  useEffect(() => {
    if (draft === saved || !draft) return;
    const timer = window.setTimeout(() => commit(draft), 700);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, saved]);

  return (
    <label className="flex items-center justify-between gap-3">
      <MicroLabel>Scheduled</MicroLabel>
      <input
        ref={input}
        type="date"
        min={MIN_DATE}
        max={maxDate()}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (whole()) {
            commit(draft);
            return;
          }
          // Left half typed: the date it had comes back. (Set on the field
          // too: React would not write '' over a field that already reads ''.)
          if (input.current) input.current.value = saved;
          setDraft(saved);
        }}
        // Escape goes on to close the Inspector; what was typed is kept.
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') commit(draft);
        }}
        className={cn(
          'h-8 min-w-0 rounded-[var(--daw-radius-md)] border border-white/10 bg-white/[0.03] px-2.5 text-[0.8125rem] text-daw-text [color-scheme:dark]',
          FOCUS_RING,
        )}
      />
    </label>
  );
};

/**
 * A lesson in the Inspector, as Common Planner's lesson drawer: a still of
 * it, when and where it's taught, its state, its six sections, and its verbs
 * (Go Live, Present, Edit) without leaving the page it was opened
 * from. A lesson from the Lessons tab belongs to no class: in place of Go
 * Live it is taught to a class, and an edited one can be restored.
 *
 * Its white pill is the verb that fits the moment, as the Office's hero has
 * it (`leadVerb`; owner, 2026-12-09): Go Live on the day itself or for a
 * lesson with no date, and on any other day Edit (a draft) or Present. Go
 * Live starts a session at once, so it is not the lit button on Thursday's
 * lesson, nor on Monday's that has gone by.
 */
export const LessonInspector = ({
  classroomId,
  dayId,
}: {
  classroomId: string;
  dayId: string;
}) => {
  const { getDay, saveDay } = useLocalPlan(classroomId);
  const { data: classroom } = useClassroom(classroomId);
  const grid = useWeekGridData(classroomId);
  const canEdit = useCanEditClassroom(classroomId);
  const goLive = useGoLive(classroomId);
  const day = getDay(dayId);
  const ownLesson = classroomId === OFFICE_LESSONS_SCOPE;

  if (!day) {
    return (
      <EmptyState
        title="This lesson isn't here"
        description="It may have been deleted, or it was made on another device."
      />
    );
  }

  const { status, assignment } = grid.statusFor(day);
  const slides = day.deck?.slides.length ?? 0;
  const groups = groupSlidesBySection(day.deck?.slides ?? []);
  const sectionsUsed = groups.filter((g) => g.slides.length > 0).length;
  // A Lessons-tab lesson has its own lit button (Teach to a class).
  const lead = ownLesson
    ? null
    : day.scheduledDate
      ? leadVerb({ date: day.scheduledDate, status }, grid.todayIso)
      : 'live';

  // A move says where the lesson went and can be taken back, as in the week.
  // Undo puts back the date only, on the lesson as it is by then.
  const move = (date: string | null) => {
    const from = day.scheduledDate ?? null;
    saveDay({ ...day, scheduledDate: date });
    const name = day.label || 'Untitled lesson';
    officeToast(
      date
        ? `${name} moved to ${longDate(date)}`
        : `${name} taken off the calendar`,
      {
        undo: () => {
          const now = getDay(day.id);
          if (now) saveDay({ ...now, scheduledDate: from });
        },
      },
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3 [scrollbar-width:thin] [&>*]:shrink-0">
      {/* The lesson as the hero shows it: its first slide of its own, not
          the check-in every lesson opens on (owner, 2026-12-09). */}
      <LessonStill
        day={day}
        countryFeatures={grid.countryFeatures}
        songsReady={grid.songsReady}
      />
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[1.125rem] leading-6 text-daw-text">{day.label}</h3>
        <p className={cn(TYPE_CLASS.body, 'text-daw-text-2')}>
          {ownLesson
            ? 'Lesson'
            : `${classroom?.name ?? 'Class'}${
                day.scheduledDate
                  ? ` · ${capitalize(relativeDay(day.scheduledDate, grid.todayIso))}`
                  : ' · Not scheduled'
              }`}
        </p>
        {!ownLesson && (
          <div>
            <StatusChip status={status} dueAt={assignment?.dueAt} />
          </div>
        )}
      </div>

      {!ownLesson && canEdit && <ScheduledField day={day} onMove={move} />}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06]">
        <Fact label="Slides" value={slides > 0 ? String(slides) : '—'} />
        <Fact
          label="Sections"
          value={`${sectionsUsed} of ${SECTIONS.length}`}
        />
      </div>

      <div className="flex flex-col gap-2">
        {ownLesson ? (
          <TeachLessonForm day={day} />
        ) : (
          <Button
            variant={lead === 'live' ? 'primary' : 'secondary'}
            size="lg"
            disabled={!canEdit}
            title={canEdit ? undefined : 'Viewers cannot start a live session'}
            onClick={() => void goLive(day)}
          >
            <Radio aria-hidden />
            Go Live
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button
            asChild
            size="lg"
            variant={lead === 'present' ? 'primary' : 'secondary'}
          >
            <Link to={TeacherRoutes.present({ classroomId, dayId })}>
              <Play aria-hidden />
              Present
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant={lead === 'edit' ? 'primary' : 'secondary'}
          >
            <Link to={TeacherRoutes.dayEditor({ classroomId, dayId })}>
              <Pencil aria-hidden />
              Edit
            </Link>
          </Button>
        </div>
        {ownLesson && <RestoreOriginal dayId={dayId} />}
      </div>

      {groups.length > 0 && slides > 0 && (
        <ol
          aria-label="The lesson's sections"
          className="flex flex-col gap-2.5"
        >
          {groups.map((g) => (
            <li
              key={g.section}
              className={cn(
                'flex flex-col gap-0.5',
                g.slides.length === 0 && 'opacity-50',
              )}
            >
              <span className="flex items-baseline gap-2">
                <MicroLabel>
                  {sectionNumber(g.section)} · {SECTION_LABEL[g.section].en}
                </MicroLabel>
                <span className="ml-auto text-[0.75rem] text-daw-text-3">
                  {g.slides.length}
                </span>
              </span>
              <span className="truncate text-[0.8125rem] text-daw-text-2">
                {g.slides.length === 0
                  ? 'Nothing yet'
                  : g.slides
                      .map(({ slide }) => slide.title.en || 'Untitled')
                      .join(' · ')}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

/** Puts the code's lesson back over a Lessons-tab lesson the teacher edited. */
const RestoreOriginal = ({ dayId }: { dayId: string }) => {
  const { lessons, restore } = useBuiltInLessons();
  const edited = lessons.find((l) => l.day.id === dayId)?.edited;
  if (!edited) return null;
  return (
    <Button
      size="lg"
      variant="ghost"
      title="Undo your changes to this lesson on this device"
      onClick={() => restore(dayId)}
    >
      <RotateCcw aria-hidden />
      Restore original
    </Button>
  );
};

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5 bg-daw-surface-1 px-3 py-2.5">
    <MicroLabel>{label}</MicroLabel>
    <span className="text-[1.125rem] text-daw-text">{value}</span>
  </div>
);

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
