import { Pencil, Play, Radio, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MicroLabel } from '@/components/kit';
import { cn } from '@/components/utilities';
import { OFFICE_LESSONS_SCOPE } from '@/constants/officeScopes';
import { TeacherRoutes } from '@/constants/routes';
import { Button } from '@/daw/ui/Button';
import { EmptyState } from '@/daw/ui/EmptyState';
import { TYPE_CLASS } from '@/daw/ui/styles';
import { useWeekGridData } from '@/features/classroom/annual/useWeekGridData';
import { useGoLive } from '@/features/classroom/live/useGoLive';
import { LessonThumb } from '@/features/classroom/plan/LessonThumb';
import { StatusChip } from '@/features/classroom/plan/lessonStatus';
import { useLocalPlan } from '@/features/classroom/plan/useLocalPlan';
import { publishDay } from '@/features/classroom/publish/publishDay';
import { SlideRenderer } from '@/features/classroom/slides/SlideRenderer';
import { interactionsForSlide } from '@/features/classroom/slides/deck';
import {
  SECTIONS,
  SECTION_LABEL,
  groupSlidesBySection,
  sectionNumber,
} from '@/features/classroom/slides/sections';
import { useCanEditClassroom, useClassroom } from '@/hooks/data';
import { useBuiltInLessons } from '../lessons/useBuiltInLessons';
import { relativeDay } from '../today/todayModel';
import { TeachLessonForm } from './TeachLessonForm';

/**
 * A lesson in the Inspector, as Common Planner's lesson drawer: its opening
 * slide, when and where it's taught, its state, its six sections, and its verbs
 * (Go Live, Present, Edit) without leaving the page it was opened
 * from. A lesson from the Lessons tab belongs to no class: in place of Go
 * Live it is taught to a class, and an edited one can be restored.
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
  // The student-safe projection the class would get: what the slides draw.
  const snapshot = useMemo(() => (day ? publishDay(day) : null), [day]);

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
  const firstSlide = day.deck?.slides[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3 [scrollbar-width:thin] [&>*]:shrink-0">
      {firstSlide && snapshot ? (
        // The lesson's real opening slide, drawn by the renderer the class
        // sees, not a cover standing in for it.
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/[0.06]">
          <SlideRenderer
            still
            slide={firstSlide}
            surface="present"
            language="en"
            interactions={interactionsForSlide(snapshot, firstSlide)}
          />
        </div>
      ) : (
        <div className="mx-auto w-full max-w-48">
          <LessonThumb
            day={day}
            countryFeatures={grid.countryFeatures}
            songsReady={grid.songsReady}
          />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[1.125rem] font-semibold leading-6 text-daw-text">
          {day.label}
        </h3>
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

      {/* The lesson's day, changed here (owner, 2026-12-09): the week's
          drag has no touch and no keyboard on a phone, and the Inspector
          opens on any tap. Cleared, the lesson leaves the calendar. */}
      {!ownLesson && canEdit && (
        <label className="flex items-center justify-between gap-3">
          <MicroLabel>Scheduled</MicroLabel>
          <input
            type="date"
            value={day.scheduledDate ?? ''}
            onChange={(e) =>
              saveDay({ ...day, scheduledDate: e.target.value || null })
            }
            className="h-8 min-w-0 rounded-[var(--daw-radius-md)] border border-white/10 bg-white/[0.03] px-2.5 text-[0.8125rem] text-daw-text [color-scheme:dark] focus:border-white/25 focus:outline-none"
          />
        </label>
      )}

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
            variant="primary"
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
          <Button asChild size="lg">
            <Link to={TeacherRoutes.present({ classroomId, dayId })}>
              <Play aria-hidden />
              Present
            </Link>
          </Button>
          <Button asChild size="lg">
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
                <span className="ml-auto text-[0.75rem] tabular-nums text-daw-text-3">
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
    <span className="text-[1.125rem] tabular-nums text-daw-text">{value}</span>
  </div>
);

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
