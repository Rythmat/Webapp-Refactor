import type { LessonStatus } from '@/features/classroom/plan/lessonStatus';
import type { Day } from '@/features/classroom/types';

// ── The teacher's morning, across every class (owner, 2026-11-09) ──────────
// It was the Today page's model; since 2026-12-09 it is the Office
// dashboard's (and a class Overview's, for that one class).
// What Google Classroom's insight cards, Khanmigo's class snapshot and
// Seesaw's "needs your attention" queue each do well, in one pure model:
// the next class to teach, the things waiting on the teacher, plain-sentence
// heads-ups, and the week ahead. Each class contributes a digest (read by
// its own hooks); this merges them, so it is testable without a browser.

/** One class's state, as its hooks read it. */
export interface ClassDigest {
  classroomId: string;
  name: string;
  studentCount: number;
  /** Lessons with a date, earliest first. */
  lessons: DigestLesson[];
  /** The session running now, if one is. */
  activeSessionId: string | null;
  openAssignments: DigestAssignment[];
  /** Students waiting for the teacher to let them in. */
  pendingEnrollments: number;
  endedSessions: DigestSession[];
  /**
   * Its assignments, their progress or its roster are still on their way:
   * what is due is left out until they answer, rather than miscounted.
   */
  loading?: boolean;
}

export interface DigestLesson {
  day: Day;
  /** YYYY-MM-DD. */
  date: string;
  status: LessonStatus;
  /**
   * A session on this lesson ended today: the class has had it, so the hero
   * moves on to the next one (owner, 2026-12-09). Lessons carry a date and
   * no period, so this is the only sign of where the day has got to.
   */
  taught?: boolean;
}

export interface DigestAssignment {
  id: string;
  title: string;
  dueAt: string | null;
  /** Students who have finished it. */
  done: number;
}

export interface DigestSession {
  sessionId: string;
  endedAt: string;
  responses: number;
}

/** A lesson with the class it belongs to. */
export interface TodayLesson extends DigestLesson {
  classroomId: string;
  className: string;
}

export type TodayItemKind =
  | 'enrollments'
  | 'due-soon'
  | 'overdue'
  | 'to-review'
  | 'session-report'
  | 'draft-soon'
  | 'nothing-planned';

/** One line of "Needs you": a plain sentence and where acting on it goes. */
export interface TodayItem {
  id: string;
  kind: TodayItemKind;
  classroomId: string;
  className: string;
  text: string;
  /** The action's words ("Review", "Open"). */
  action: string;
  /** What the action opens. */
  target:
    | { page: 'students' }
    | { page: 'assignment'; assignmentId: string }
    | { page: 'report'; sessionId: string }
    | { page: 'lesson'; dayId: string }
    | { page: 'plan' }
    /** A piece of turned-in work, in the Inspector, by its review key. */
    | { page: 'work'; reviewKey: string };
}

/** The turned-in work still to review, across classes, newest first. */
export interface WorkWaiting {
  /** How many pieces. */
  count: number;
  /** The newest one's review key: where "Review" starts. */
  firstKey: string;
  /** The classes it came from. */
  classNames: readonly string[];
}

export interface TodayModel {
  /** A class that is live right now: the hero resumes it. */
  live: { classroomId: string; className: string; sessionId: string } | null;
  /** The next lesson on or after today, any class. */
  next: TodayLesson | null;
  /** Things waiting on the teacher, most urgent first. */
  needsYou: TodayItem[];
  /** Heads-ups: worth knowing, not yet urgent. */
  headsUp: TodayItem[];
  /** Lessons from today through the next six days. */
  week: TodayLesson[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** YYYY-MM-DD in the teacher's own time zone. */
export const isoDay = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const addDays = (iso: string, n: number): string => {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDay(new Date(y, m - 1, d + n));
};

/** "today", "tomorrow", "Thursday", or "Nov 20", from a YYYY-MM-DD. */
export const relativeDay = (iso: string, todayIso: string): string => {
  if (iso === todayIso) return 'today';
  if (iso === addDays(todayIso, 1)) return 'tomorrow';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (iso > todayIso && iso <= addDays(todayIso, 6)) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

// Overdue work first, then what's due, then who's waiting, then work to
// review, then reports; the heads-ups after everything that waits.
const ORDER: Record<TodayItemKind, number> = {
  overdue: 0,
  'due-soon': 1,
  enrollments: 2,
  'to-review': 3,
  'session-report': 4,
  'draft-soon': 5,
  'nothing-planned': 6,
};
const rank = (a: TodayItem, b: TodayItem) =>
  ORDER[a.kind] - ORDER[b.kind] || a.className.localeCompare(b.className);

const byDateThenClass = (a: TodayLesson, b: TodayLesson) =>
  a.date.localeCompare(b.date) ||
  a.className.localeCompare(b.className) ||
  a.day.label.localeCompare(b.day.label);

export const buildTodayModel = (
  digests: readonly ClassDigest[],
  now: Date,
): TodayModel => {
  const todayIso = isoDay(now);
  const weekEnd = addDays(todayIso, 6);
  const nowMs = now.getTime();

  const lessons: TodayLesson[] = digests
    .flatMap((c) =>
      c.lessons.map((l) => ({
        ...l,
        classroomId: c.classroomId,
        className: c.name,
      })),
    )
    .sort(byDateThenClass);

  const liveClass = digests.find((c) => c.activeSessionId);
  const live = liveClass
    ? {
        classroomId: liveClass.classroomId,
        className: liveClass.name,
        sessionId: liveClass.activeSessionId as string,
      }
    : null;

  const next = lessons.find((l) => l.date >= todayIso && !l.taught) ?? null;
  const week = lessons.filter((l) => l.date >= todayIso && l.date <= weekEnd);

  const needsYou: TodayItem[] = [];
  const headsUp: TodayItem[] = [];

  for (const c of digests) {
    const base = { classroomId: c.classroomId, className: c.name };

    if (c.pendingEnrollments > 0) {
      needsYou.push({
        ...base,
        id: `enrollments:${c.classroomId}`,
        kind: 'enrollments',
        text: `${plural(c.pendingEnrollments, 'student')} waiting to join ${c.name}`,
        action: 'Review',
        target: { page: 'students' },
      });
    }

    for (const a of c.loading ? [] : c.openAssignments) {
      if (!a.dueAt) continue;
      const due = new Date(a.dueAt).getTime();
      if (Number.isNaN(due)) continue;
      const left = Math.max(0, c.studentCount - a.done);
      if (due < nowMs) {
        needsYou.push({
          ...base,
          id: `overdue:${a.id}`,
          kind: 'overdue',
          text:
            c.studentCount > 0
              ? `${a.title} is past due — ${plural(left, 'student')} still to finish`
              : `${a.title} is past due and still open`,
          action: 'Open',
          target: { page: 'assignment', assignmentId: a.id },
        });
      } else if (due - nowMs <= 2 * DAY_MS) {
        const when = relativeDay(isoDay(new Date(due)), todayIso);
        needsYou.push({
          ...base,
          id: `due:${a.id}`,
          kind: 'due-soon',
          text:
            c.studentCount > 0
              ? `${a.title} is due ${when} — ${a.done} of ${c.studentCount} done`
              : `${a.title} is due ${when}`,
          action: 'Open',
          target: { page: 'assignment', assignmentId: a.id },
        });
      }
    }

    // One line a class: its latest session this week that has anything to
    // look over. A line for every session, empty ones too, buried the rest
    // (five classes a day made twenty-five of them).
    const report = c.endedSessions
      .filter((s) => {
        const ended = new Date(s.endedAt).getTime();
        return (
          s.responses > 0 && !Number.isNaN(ended) && nowMs - ended <= 7 * DAY_MS
        );
      })
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt))[0];
    for (const s of report ? [report] : []) {
      const ended = new Date(s.endedAt).getTime();
      const when = relativeDay(isoDay(new Date(ended)), todayIso);
      needsYou.push({
        ...base,
        id: `report:${s.sessionId}`,
        kind: 'session-report',
        text: `${c.name}'s session ${when === 'today' ? 'today' : `on ${when}`} has ${plural(s.responses, 'response')} to look over`,
        action: 'Report',
        target: { page: 'report', sessionId: s.sessionId },
      });
    }

    for (const l of c.lessons) {
      if (l.status !== 'draft') continue;
      // The hero already shows the next lesson and its state.
      if (
        next &&
        next.classroomId === c.classroomId &&
        next.day.id === l.day.id
      )
        continue;
      if (l.date < todayIso || l.date > addDays(todayIso, 2)) continue;
      headsUp.push({
        ...base,
        id: `draft:${l.day.id}`,
        kind: 'draft-soon',
        text: `${c.name}'s lesson ${relativeDay(l.date, todayIso)}, ${l.day.label}, is still a draft`,
        action: 'Edit',
        target: { page: 'lesson', dayId: l.day.id },
      });
    }

    const planned = c.lessons.some(
      (l) => l.date >= todayIso && l.date <= weekEnd,
    );
    if (!planned) {
      headsUp.push({
        ...base,
        id: `nothing:${c.classroomId}`,
        kind: 'nothing-planned',
        text: `Nothing planned for ${c.name} this week`,
        action: 'Plan',
        target: { page: 'plan' },
      });
    }
  }

  return {
    live,
    next,
    needsYou: needsYou.sort(rank),
    headsUp: headsUp.sort(rank),
    week,
  };
};

/** The next lesson's three verbs. */
export type LessonVerb = 'live' | 'present' | 'edit';

/**
 * Which of the next lesson's verbs leads, as the white pill (owner,
 * 2026-12-09): the one that fits the moment. Go Live only on the day itself
 * — it publishes and starts a session at once, which nobody wants by a slip
 * on Thursday's lesson or on Monday's that has gone by — and on any other
 * day, Edit while it is a draft and Present (a run-through) once it is
 * ready. The other two stay beside it.
 */
export const leadVerb = (
  lesson: Pick<DigestLesson, 'date' | 'status'>,
  todayIso: string,
): LessonVerb =>
  lesson.date === todayIso
    ? 'live'
    : lesson.status === 'draft'
      ? 'edit'
      : 'present';

/** A draft due to be taught today or tomorrow: the hero says so in amber. */
export const isDraftDueSoon = (
  lesson: Pick<DigestLesson, 'date' | 'status'>,
  todayIso: string,
): boolean =>
  lesson.status === 'draft' &&
  lesson.date >= todayIso &&
  lesson.date <= addDays(todayIso, 1);

/**
 * The Office's one list (owner, 2026-12-09): everything waiting on the
 * teacher, most urgent first, with the turned-in work to review as one line
 * among it, then the heads-ups. The review line opens the newest piece in
 * the Inspector, where "Reviewed — next" goes through the rest. A class with
 * nothing planned is not a line here: the week, on the same page, says so in
 * that class's own row, with the way to its next lesson.
 */
export const attentionItems = (
  model: Pick<TodayModel, 'needsYou' | 'headsUp'>,
  work: WorkWaiting | null,
): TodayItem[] => {
  const items = [...model.needsYou, ...model.headsUp].filter(
    (i) => i.kind !== 'nothing-planned',
  );
  if (work && work.count > 0) {
    const classes = [...new Set(work.classNames)];
    items.push({
      id: 'to-review',
      kind: 'to-review',
      classroomId: '',
      className:
        classes.length === 1
          ? classes[0]
          : plural(classes.length, 'class', 'classes'),
      text: `${plural(work.count, 'piece')} of work to review`,
      action: 'Review',
      target: { page: 'work', reviewKey: work.firstKey },
    });
  }
  return items.sort(rank);
};
