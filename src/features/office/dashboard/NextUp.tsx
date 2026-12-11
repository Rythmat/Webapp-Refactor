import type { Feature } from 'geojson';
import { CalendarPlus, Pencil, Play, Radio } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { MicroLabel } from '@/components/kit';
import { cn } from '@/components/utilities';
import { TeacherRoutes } from '@/constants/routes';
import { Button, type ButtonVariant } from '@/daw/ui/Button';
import { FOCUS_RING } from '@/daw/ui/styles';
import { useGoLive } from '@/features/classroom/live/useGoLive';
import { StatusChip } from '@/features/classroom/plan/lessonStatus';
import type { Day } from '@/features/classroom/types';
import { useCanEditClassroom } from '@/hooks/data';
import { withInspect } from '../frame/useOfficeInspector';
import {
  isDraftDueSoon,
  leadVerb,
  relativeDay,
  type LessonVerb,
  type TodayLesson,
  type TodayModel,
} from '../today/todayModel';
import { ClassCover } from '../ui/ClassCover';
import { LessonStill } from '../ui/LessonStill';
import { StatusPill } from '../ui/StatusPill';
import { OFFICE_BUTTON, OFFICE_CARD, OFFICE_LIST_ROW } from '../ui/styles';

const HERO = cn(
  OFFICE_CARD,
  'flex flex-col gap-5 p-4 @container/hero @[36rem]/dash:p-5',
);
// The page's loudest line, sized by the hero's own width.
const HERO_TITLE =
  'text-balance text-[clamp(1.5rem,1.05rem+1.9cqi,2.25rem)] leading-[1.12] tracking-[-0.02em] text-daw-text';
// Picture beside words from 24rem: a laptop with the Inspector open leaves
// the hero about 28rem, and stacked there its picture filled the screen.
const HERO_ROW =
  'flex flex-col gap-5 @[24rem]/hero:flex-row @[24rem]/hero:items-center @[24rem]/hero:gap-6';
// The verbs in a row where they fit (about 18rem); under that, the lead verb
// across and the other two sharing the line below, as the Inspector has them.
const VERBS =
  'grid grid-cols-2 gap-2 [&>*:first-child]:col-span-2 @[18rem]/verbs:flex @[18rem]/verbs:flex-wrap';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Go Live for the hero's lesson: off for a viewer, who cannot start one. */
const GoLiveButton = ({
  classroomId,
  className,
  day,
  variant,
}: {
  classroomId: string;
  className: string;
  day: Day;
  variant: ButtonVariant;
}) => {
  const goLive = useGoLive(classroomId);
  const canEdit = useCanEditClassroom(classroomId);
  return (
    <Button
      variant={variant}
      size="lg"
      className={OFFICE_BUTTON}
      disabled={!canEdit}
      // Says which class: Go Live starts a session at once.
      aria-label={`Go Live: ${className}`}
      title={canEdit ? undefined : 'Viewers cannot start a live session'}
      onClick={() => void goLive(day)}
    >
      <Radio aria-hidden />
      Go Live
    </Button>
  );
};

/**
 * The same day's other lessons: the rest of the day's running order. Lessons
 * have a date and no period, so the hero cannot know which class is next;
 * these are one click from their own Go Live, in the Inspector. Not a second
 * week view — the week below is the only one.
 */
const AlsoThatDay = ({
  lessons,
  when,
}: {
  lessons: readonly TodayLesson[];
  /** "today", "tomorrow", "Thursday". */
  when: string;
}) => {
  const { pathname, search } = useLocation();
  return (
    <div className="col-span-full flex min-w-0 flex-col gap-1 border-t border-daw-hairline pt-4 @[56rem]/hero:col-span-1 @[56rem]/hero:border-l @[56rem]/hero:border-t-0 @[56rem]/hero:pl-6 @[56rem]/hero:pt-0">
      <MicroLabel className="pb-1 font-normal">Also {when}</MicroLabel>
      <ul className="grid gap-x-6 @[34rem]/hero:grid-cols-2 @[56rem]/hero:grid-cols-1">
        {lessons.map((l) => (
          <li key={`${l.classroomId}/${l.day.id}`} className="min-w-0">
            <Link
              to={`${pathname}${withInspect(search, {
                kind: 'lesson',
                classroomId: l.classroomId,
                id: l.day.id,
              })}`}
              className={cn(OFFICE_LIST_ROW, 'py-1.5')}
            >
              <ClassCover
                classroomId={l.classroomId}
                className="size-8 rounded-lg"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[0.9375rem] leading-[1.375rem] text-daw-text">
                  {l.day.label || 'Untitled lesson'}
                </span>
                <span className="truncate text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
                  {l.className}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

/**
 * The top of the Office (owner, 2026-12-09; the logic is Today's
 * NextUpCard): the class that's live (resume it), or the next lesson to
 * teach with its verbs (Go Live, Present, Edit), or — when nothing is
 * scheduled — the way to plan one. The lesson shows as a still of itself.
 *
 * It holds the page's one white pill: the verb that fits the moment
 * (`leadVerb`). While the Inspector shows a white pill of its own (a
 * lesson's, or "Reviewed — next"), the hero's steps down to an outline: two
 * on screen is one too many.
 */
export const NextUp = ({
  model,
  todayIso,
  firstClassroomId,
  countryFeatures,
  songsReady,
  steppedDown,
}: {
  model: TodayModel;
  todayIso: string;
  /** Where "plan a lesson" goes when nothing is scheduled. */
  firstClassroomId: string | null;
  countryFeatures: Feature[] | null;
  songsReady: boolean;
  /** The Inspector holds the white pill just now. */
  steppedDown: boolean;
}) => {
  const { pathname, search } = useLocation();
  const lead: ButtonVariant = steppedDown ? 'secondary' : 'primary';

  if (model.live) {
    const { classroomId, className, sessionId } = model.live;
    return (
      <section aria-label="Live now" className={cn(HERO, 'border-rose-400/25')}>
        <div className={HERO_ROW}>
          <ClassCover
            classroomId={classroomId}
            className="w-24 rounded-2xl @[34rem]/hero:w-32 @[72rem]/hero:w-44"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <MicroLabel className="flex items-center gap-1.5 font-normal text-rose-300">
              <span
                aria-hidden
                className="size-1.5 animate-pulse rounded-full bg-rose-400 motion-reduce:animate-none"
              />
              Live now
            </MicroLabel>
            <h2 className={HERO_TITLE}>{className} is in session</h2>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Button
                asChild
                variant={lead}
                size="lg"
                className={OFFICE_BUTTON}
              >
                <Link to={TeacherRoutes.session({ classroomId, sessionId })}>
                  <Radio aria-hidden />
                  Back to the session
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const next = model.next;
  if (!next) {
    return (
      <section aria-label="Next up" className={HERO}>
        <div className={HERO_ROW}>
          <div className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-white/[0.04] text-daw-text-3 @[34rem]/hero:size-32">
            <CalendarPlus aria-hidden className="size-8" strokeWidth={1.25} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <MicroLabel className="font-normal">Next up</MicroLabel>
            <h2 className={HERO_TITLE}>Nothing on the calendar yet</h2>
            <p className="max-w-[52ch] text-[0.9375rem] leading-[1.375rem] text-daw-text-2">
              Give a lesson a date and it will be waiting here, ready to
              present.
            </p>
            {firstClassroomId && (
              <div className="mt-1.5 flex flex-wrap gap-2">
                <Button
                  asChild
                  variant={lead}
                  size="lg"
                  className={OFFICE_BUTTON}
                >
                  <Link
                    to={TeacherRoutes.plan({ classroomId: firstClassroomId })}
                  >
                    <CalendarPlus aria-hidden />
                    Plan a lesson
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  const { classroomId, day } = next;
  const when = relativeDay(next.date, todayIso);
  const also = model.week
    .filter(
      (l) =>
        l.date === next.date &&
        !l.taught &&
        !(l.classroomId === classroomId && l.day.id === day.id),
    )
    .slice(0, 4);

  // The lead verb first, as the white pill; then the other two, quieter.
  const first = leadVerb(next, todayIso);
  const order: LessonVerb[] = [
    first,
    ...(['live', 'present', 'edit'] as const).filter((v) => v !== first),
  ];
  const LOOK: ButtonVariant[] = [lead, 'secondary', 'ghost'];
  const verbs: Record<LessonVerb, (variant: ButtonVariant) => JSX.Element> = {
    live: (variant) => (
      <GoLiveButton
        key="live"
        classroomId={classroomId}
        className={next.className}
        day={day}
        variant={variant}
      />
    ),
    present: (variant) => (
      <Button
        key="present"
        asChild
        size="lg"
        variant={variant}
        className={OFFICE_BUTTON}
      >
        <Link to={TeacherRoutes.present({ classroomId, dayId: day.id })}>
          <Play aria-hidden />
          Present
        </Link>
      </Button>
    ),
    edit: (variant) => (
      <Button
        key="edit"
        asChild
        size="lg"
        variant={variant}
        className={OFFICE_BUTTON}
      >
        <Link to={TeacherRoutes.dayEditor({ classroomId, dayId: day.id })}>
          <Pencil aria-hidden />
          Edit
        </Link>
      </Button>
    ),
  };

  return (
    <section aria-label="Next up" className={HERO}>
      <div
        className={cn(
          'grid gap-5 @[24rem]/hero:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] @[24rem]/hero:items-center @[24rem]/hero:gap-x-6 @[34rem]/hero:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]',
          // The day's other lessons take a third column once there is room
          // for the title beside them; until then they sit underneath. On a
          // wide screen the picture takes the room, not empty card.
          also.length > 0
            ? '@[56rem]/hero:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,16rem)] @[72rem]/hero:grid-cols-[minmax(0,24rem)_minmax(0,1fr)_minmax(0,19rem)]'
            : '@[52rem]/hero:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] @[72rem]/hero:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]',
        )}
      >
        <Link
          to={`${pathname}${withInspect(search, { kind: 'lesson', classroomId, id: day.id })}`}
          aria-label={`${day.label || 'Untitled lesson'}: details`}
          className={cn('group/still rounded-xl', FOCUS_RING)}
        >
          <LessonStill
            day={day}
            countryFeatures={countryFeatures}
            songsReady={songsReady}
            className="transition-colors duration-150 group-hover/still:border-white/20 motion-reduce:transition-none"
          />
        </Link>
        <div className="flex min-w-0 flex-col gap-2.5">
          <MicroLabel className="font-normal">Next up</MicroLabel>
          <h2 className={HERO_TITLE}>{day.label || 'Untitled lesson'}</h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.9375rem] leading-[1.375rem] text-daw-text-2">
            <span>
              {capitalize(when)} · {next.className}
            </span>
            {isDraftDueSoon(next, todayIso) ? (
              // The model keeps the hero's own lesson out of the heads-ups,
              // so the hero is where a draft about to be taught says so.
              <StatusPill tone="warning">Still a draft</StatusPill>
            ) : (
              <StatusChip status={next.status} />
            )}
          </div>
          {/* Only the verbs measure the column: the title above keeps sizing
              itself by the hero's width. */}
          <div className="mt-1.5 @container/verbs">
            <div className={VERBS}>
              {order.map((verb, i) => verbs[verb](LOOK[i]))}
            </div>
          </div>
        </div>
        {also.length > 0 && <AlsoThatDay lessons={also} when={when} />}
      </div>
    </section>
  );
};
