import { Plus } from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useCountryFeatures } from '@/components/ClassroomLayout/globe/RegionPolygonThumb';
import { useTopRailStats } from '@/components/ClassroomLayout/useTopRailStats';
import { MicroLabel } from '@/components/kit';
import { cn } from '@/components/utilities';
import { OfficeRoutes } from '@/constants/routes';
import { Button } from '@/daw/ui/Button';
import { Kbd } from '@/daw/ui/Kbd';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';
import { useLocalPlan } from '@/features/classroom/plan/useLocalPlan';
import { useSongsReady } from '@/features/classroom/plan/useSongsReady';
import { CreateClassroomDialog } from '@/features/teacher/components/CreateClassroomDialog';
import { useMyClassrooms } from '@/hooks/data';
import { ClassesSection } from '../classes/ClassesSection';
import { useOnClassCreated } from '../classes/useOnClassCreated';
import {
  OFFICE_SECTIONS,
  officeSectionId,
  type OfficeSection,
} from '../frame/officeNav';
import { OfficeRailSlot, useOfficeSearch } from '../frame/railSlot';
import { useOfficeInspector } from '../frame/useOfficeInspector';
import { WeekPlanner } from '../planner/WeekPlanner';
import { ReviewInbox } from '../review/ReviewInbox';
import { useReviewQueue } from '../review/useReviewQueue';
import {
  attentionItems,
  buildTodayModel,
  isoDay,
  type ClassDigest,
  type TodayLesson,
} from '../today/todayModel';
import { useClassDigest, type DigestClassroom } from '../today/useClassDigest';
import { OFFICE_BUTTON, OFFICE_HOME_TITLE, OFFICE_TYPE } from '../ui/styles';
import { NeedsYou } from './NeedsYou';
import { NextUp } from './NextUp';
import { useAnchoredReflow } from './useAnchoredReflow';
import { useToday } from './useToday';
import './officeDashboard.css';

const isMac =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.platform);

/** Reads one class through its own hooks and hands its digest up. */
const DigestProbe = memo(function DigestProbe({
  classroom,
  onDigest,
}: {
  classroom: DigestClassroom;
  onDigest: (digest: ClassDigest) => void;
}) {
  const digest = useClassDigest(classroom);
  useEffect(() => onDigest(digest), [digest, onDigest]);
  return null;
});

const greeting = (now: Date) => {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const isSection = (value: string): value is OfficeSection =>
  (OFFICE_SECTIONS as readonly string[]).includes(value);

const SECTION_NAME: Record<OfficeSection, string> = {
  needs: 'Needs you',
  review: 'Review',
  week: 'Week',
  classes: 'Classes',
};

/**
 * The page's sections, on the bottom rail where its four tabs used to be
 * (from 1280 up: the slot is too short before then). Review, the week and
 * the classes are one click away from anywhere on the page, as they were
 * when each was a tab. Quieter than the tabs beside them: they scroll, they
 * don't change page. (1280 is written out: this app's `xl` is 1536.)
 */
const SectionJumps = () => {
  const { pathname, search } = useLocation();
  return (
    <OfficeRailSlot>
      <nav
        aria-label="On this page"
        className={cn(OFFICE_TYPE, 'hidden items-center min-[1280px]:flex')}
      >
        {OFFICE_SECTIONS.map((section) => (
          <Link
            key={section}
            // The week shown and anything open in the Inspector stay as they are.
            to={{ pathname, search, hash: section }}
            className={cn(
              'inline-flex h-8 items-center whitespace-nowrap rounded-full px-2.5 text-[0.8125rem] text-daw-pill-text hover:bg-daw-hover hover:text-daw-text',
              TRANSITION,
              FOCUS_RING,
            )}
          >
            {SECTION_NAME[section]}
          </Link>
        ))}
      </nav>
    </OfficeRailSlot>
  );
};

/**
 * Lands on the section the URL's hash names (`/office#week`: ⌘K's jumps and
 * the retired pages' redirects), once the page has its content. The stage
 * scrolls, not the window, so the browser will not do this by itself.
 */
const useSectionHash = (ready: boolean) => {
  const { hash, key } = useLocation();
  useEffect(() => {
    const section = hash.slice(1);
    if (!ready || !isSection(section)) return;
    // After the frame has put the stage back at its top for the new page.
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(officeSectionId(section));
      el?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
      // The keyboard goes with it: Tab carries on from the section, not
      // from the link that jumped there.
      el?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key, ready]);
};

/**
 * The Office (owner, 2026-12-09): one dashboard where there were four pages.
 * Top to bottom it is the order a teacher's morning asks for — the class
 * that's live or the next lesson to teach; what's waiting on them, beside
 * the turned-in work to review; the week across every class; and the classes
 * themselves. Today, Classes, the Planner and Review live on as its
 * sections (their old URLs land on them), and anything selected — a lesson,
 * a piece of work — opens in the Inspector, so the page never navigates away
 * to show a detail. `?new=1` opens New class; `?week=` keeps the week.
 */
export const OfficePage = () => {
  const { classrooms, isLoading, coTaughtAvailable } = useMyClassrooms();
  const { userName } = useTopRailStats();
  const countryFeatures = useCountryFeatures();
  const songsReady = useSongsReady();
  const openSearch = useOfficeSearch();
  const onCreated = useOnClassCreated();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [digests, setDigests] = useState<Record<string, ClassDigest>>({});
  const now = useToday();
  const todayIso = isoDay(now);
  const work = useReviewQueue();
  const root = useRef<HTMLDivElement>(null);
  useAnchoredReflow(root);

  const onDigest = useCallback(
    (d: ClassDigest) =>
      setDigests((prev) =>
        prev[d.classroomId] === d ? prev : { ...prev, [d.classroomId]: d },
      ),
    [],
  );

  // ⌘K, the Lessons tab and old /office/classes?new=1 links open New class
  // here; the param is consumed so Back and a reload don't reopen it. The
  // hash stays: an old link still lands on Classes behind the dialog.
  useEffect(() => {
    if (params.get('new') !== '1') return;
    setCreateOpen(true);
    const next = new URLSearchParams(params);
    next.delete('new');
    navigate({ search: next.toString(), hash }, { replace: true });
  }, [params, hash, navigate]);

  // Every class has answered: the hero never flashes "nothing scheduled"
  // while a class's plan is still being read.
  const ready = !isLoading && classrooms.every((c) => digests[c.id]);
  const model = useMemo(
    () =>
      buildTodayModel(
        classrooms.flatMap((c) => (digests[c.id] ? [digests[c.id]] : [])),
        now,
      ),
    [classrooms, digests, now],
  );
  // Every class's dated lessons, for the week's agenda on a phone.
  const lessons = useMemo<TodayLesson[]>(
    () =>
      classrooms.flatMap((c) =>
        (digests[c.id]?.lessons ?? []).map((l) => ({
          ...l,
          classroomId: c.id,
          className: c.name,
        })),
      ),
    [classrooms, digests],
  );
  const attention = useMemo(() => {
    const waiting = work.queue.filter((i) => !i.reviewed);
    return attentionItems(
      model,
      waiting.length > 0
        ? {
            count: waiting.length,
            firstKey: waiting[0].key,
            classNames: waiting.map((i) => i.className),
          }
        : null,
    );
  }, [model, work.queue]);

  const empty = !isLoading && classrooms.length === 0;
  useSectionHash(ready && !empty);

  // The page has one white pill. While the Inspector shows one of its own
  // (a lesson's lead verb, "Reviewed — next", an assignment's), the hero's
  // steps down; while it shows none (a lesson that is gone, a piece already
  // reviewed), the hero keeps it.
  const { target } = useOfficeInspector();
  const { getDay } = useLocalPlan();
  const inspectorLeads =
    target?.kind === 'lesson'
      ? Boolean(getDay(target.id))
      : target?.kind === 'work'
        ? work.queue.some(
            (i) =>
              i.key === `${target.classroomId}/${target.id}` && !i.reviewed,
          )
        : target?.kind === 'assignment';

  // useTopRailStats says 'friend' when it has no name; the Office then says none.
  const firstName =
    userName && userName !== 'friend' ? userName.split(' ')[0] : null;
  const dateLine = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div ref={root} className={cn('office-dash', OFFICE_TYPE)}>
      {classrooms.map((c) => (
        <DigestProbe key={c.id} classroom={c} onDigest={onDigest} />
      ))}
      {work.probes}

      <div
        className={cn(
          'office-dash__page office-dash__grid',
          (!ready || empty) && 'office-dash__grid--bare',
        )}
      >
        <header className="office-dash__head flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <MicroLabel>{dateLine}</MicroLabel>
            <h1 className={OFFICE_HOME_TITLE}>
              {greeting(now)}
              {firstName ? `, ${firstName}` : ''}
            </h1>
          </div>
          {/* Both are for a keyboard and a wide page. On a phone there is no
              ⌘K to hint at, and New class (a few times a year) would sit
              above the lesson: it is the last tile in Classes there. */}
          <div className="hidden items-center gap-1.5 @[40rem]/dash:flex">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label="Jump to a page, a class or a lesson"
              aria-keyshortcuts="Meta+K Control+K"
              onClick={openSearch}
              className={cn(
                'inline-flex h-8 items-center gap-2 rounded-full pl-3 pr-2 text-[0.8125rem] text-daw-text-3 hover:bg-daw-hover hover:text-daw-text',
                TRANSITION,
                FOCUS_RING,
              )}
            >
              Jump to
              <Kbd aria-hidden>{isMac ? '⌘K' : 'Ctrl K'}</Kbd>
            </button>
            {!empty && (
              <Button
                size="lg"
                className={OFFICE_BUTTON}
                onClick={() => setCreateOpen(true)}
              >
                <Plus aria-hidden />
                New class
              </Button>
            )}
          </div>
        </header>

        {!ready ? (
          <div
            aria-busy
            aria-label="Loading the Office"
            // A beat late, so a plan read from this device never flashes it.
            className="office-dash__body flex flex-col gap-10 duration-200 animate-in fade-in-0 fill-mode-both [animation-delay:150ms] motion-reduce:animate-none"
          >
            <div className="h-48 animate-pulse rounded-[1.25rem] bg-white/[0.03] motion-reduce:animate-none" />
            <div className="grid gap-10 @[40rem]/dash:grid-cols-2">
              <div className="h-40 animate-pulse rounded-xl bg-white/[0.03] motion-reduce:animate-none" />
              <div className="h-40 animate-pulse rounded-xl bg-white/[0.03] motion-reduce:animate-none" />
            </div>
            <div className="h-56 animate-pulse rounded-xl bg-white/[0.03] motion-reduce:animate-none" />
          </div>
        ) : empty ? (
          <section
            aria-label="Your first class"
            className="office-dash__body flex flex-col gap-6 @[36rem]/dash:flex-row @[36rem]/dash:items-center @[36rem]/dash:gap-8"
          >
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => setCreateOpen(true)}
              className={cn(
                // Not on a phone: there it only pushed the words down.
                'hidden size-40 shrink-0 items-center justify-center rounded-2xl border border-dashed border-white/15 text-daw-text-3 hover:border-white/30 hover:bg-white/[0.03] hover:text-daw-text @[36rem]/dash:flex',
                TRANSITION,
              )}
            >
              <Plus className="size-7" strokeWidth={1.25} />
            </button>
            <div className="flex min-w-0 flex-col gap-3">
              <h2 className="text-[clamp(1.5rem,1.2rem+1.2cqi,2rem)] leading-tight tracking-[-0.02em] text-daw-text">
                Make your first class
              </h2>
              <p className="max-w-[52ch] text-[0.9375rem] leading-[1.375rem] text-daw-text-2">
                A class is where you invite students, plan lessons and teach
                live. Give it a name and it will be here, with its week and the
                work your students turn in.
                {!coTaughtAvailable &&
                  ' Classes you co-teach will appear here once co-teaching sync arrives.'}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button
                  variant="primary"
                  size="lg"
                  className={OFFICE_BUTTON}
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus aria-hidden />
                  New class
                </Button>
                <Link
                  to={OfficeRoutes.lessons()}
                  className={cn(
                    'rounded-full py-1 text-[0.8125rem] text-daw-text-3 underline-offset-4 hover:text-daw-text hover:underline',
                    TRANSITION,
                    FOCUS_RING,
                  )}
                >
                  or look through the lessons ready to teach
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <>
            <div className="office-dash__hero">
              <NextUp
                model={model}
                todayIso={todayIso}
                firstClassroomId={classrooms[0]?.id ?? null}
                countryFeatures={countryFeatures}
                songsReady={songsReady}
                steppedDown={Boolean(inspectorLeads)}
              />
            </div>
            <div className="office-dash__rail">
              <div className="office-dash__needs">
                <NeedsYou
                  items={attention}
                  isLoading={classrooms.some((c) => digests[c.id]?.loading)}
                />
              </div>
              <div className="office-dash__review">
                <ReviewInbox queue={work.queue} isLoading={work.isLoading} />
              </div>
            </div>
            <div className="office-dash__week">
              <WeekPlanner
                classrooms={classrooms}
                lessons={lessons}
                today={now}
              />
            </div>
            <div className="office-dash__classes">
              <ClassesSection
                classrooms={classrooms}
                coTaughtAvailable={coTaughtAvailable}
                onNew={() => setCreateOpen(true)}
              />
            </div>
            <SectionJumps />
          </>
        )}
      </div>

      <CreateClassroomDialog
        isOpen={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={onCreated}
      />
    </div>
  );
};
