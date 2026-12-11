import { OfficeRoutes, TeacherRoutes } from '@/constants/routes';
import { OFFICE_LIBRARY_ENABLED } from '../officeFlags';
import { parseReviewKey } from '../review/reviewModel';
import { INSPECT_PARAM, formatInspect, workTarget } from './useOfficeInspector';

// ── The Office's navigation, from the URL alone (owner, 2026-11-09) ────────
// Two levels, as the LMSs teachers like best have it: the Office's own
// pages and, inside a class, that class's pages (Overview, Plan, Assignments,
// Students, Progress). The bottom rail shows whichever set the URL is in; the
// top rail's crumb says where. A pure function, so the rails and the tests
// agree.
//
// The Office's own pages are two (owner, 2026-12-09): the Office, one
// dashboard that took in Today, Classes, the Planner and Review, and Lessons
// (plus the Library while its flag is on). The three pages it absorbed are
// its sections now, each with an anchor a link can land on.

export type OfficeTabId =
  | 'today'
  | 'lessons'
  | 'library'
  | 'overview'
  | 'plan'
  | 'assignments'
  | 'students'
  | 'progress';

export interface OfficeTab {
  id: OfficeTabId;
  label: string;
  /** A phone's narrower name, where the rail has less room. */
  short: string;
  to: string;
}

export type OfficeNav =
  | { scope: 'office'; tabs: OfficeTab[]; active: OfficeTabId | null }
  | {
      scope: 'class';
      classroomId: string;
      tabs: OfficeTab[];
      active: OfficeTabId | null;
    };

/** The Office's static first segments: never a classroom id. */
const OFFICE_PAGES: Record<string, OfficeTabId> = {
  // The built-in lessons' editor (`/office/lessons/plan/:dayId`) stays under
  // the Lessons tab: OFFICE_LESSONS_SCOPE is this segment.
  lessons: 'lessons',
  library: 'library',
};

/** The dashboard's sections, by the anchor a link lands on (`/office#week`). */
export const OFFICE_SECTIONS = ['needs', 'review', 'week', 'classes'] as const;
export type OfficeSection = (typeof OFFICE_SECTIONS)[number];

/** A section's element id on the dashboard. */
export const officeSectionId = (section: OfficeSection): string =>
  `office-${section}`;

/** The dashboard, scrolled to one of its sections. */
export const officeSectionHref = (section: OfficeSection): string =>
  `${OfficeRoutes.root()}#${section}`;

/** The dashboard with New class open (⌘K, the Lessons tab, an empty Office). */
export const newClassHref = (): string => `${OfficeRoutes.root()}?new=1`;

/** The pages the dashboard absorbed, and the section each one became. */
export type RetiredOfficePage = 'classes' | 'planner' | 'review';
const RETIRED_SECTION: Record<RetiredOfficePage, OfficeSection> = {
  classes: 'classes',
  planner: 'week',
  review: 'review',
};
const isRetiredPage = (segment: string): segment is RetiredOfficePage =>
  Object.keys(RETIRED_SECTION).includes(segment);

/**
 * Where a retired page's URL goes: the dashboard at the section that
 * replaced it, keeping its query (`?new=1`, `?week=`, an open Inspector).
 * Review's `?item=<cid>/<aid>/<eid>` becomes the Inspector's `work:` target.
 */
export const retiredOfficeHref = (
  page: RetiredOfficePage,
  search = '',
): string => {
  const params = new URLSearchParams(search);
  if (page === 'review') {
    const item = params.get('item');
    params.delete('item');
    const work = parseReviewKey(item) ? workTarget(item as string) : null;
    if (work) params.set(INSPECT_PARAM, formatInspect(work));
  }
  const query = params.toString();
  return `${OfficeRoutes.root()}${query ? `?${query}` : ''}#${RETIRED_SECTION[page]}`;
};

export const officeTabs = (): OfficeTab[] => [
  // The dashboard keeps Today's id: it is what the Office opens on.
  { id: 'today', label: 'Office', short: 'Office', to: OfficeRoutes.root() },
  {
    id: 'lessons',
    label: 'Lessons',
    short: 'Lessons',
    to: OfficeRoutes.lessons(),
  },
  ...(OFFICE_LIBRARY_ENABLED
    ? [
        {
          id: 'library' as const,
          label: 'Library',
          short: 'Library',
          to: OfficeRoutes.library(),
        },
      ]
    : []),
];

export const classTabs = (classroomId: string): OfficeTab[] => [
  {
    id: 'overview',
    label: 'Overview',
    short: 'Home',
    to: TeacherRoutes.classroomDashboard({ classroomId }),
  },
  {
    id: 'plan',
    label: 'Plan',
    short: 'Plan',
    to: TeacherRoutes.plan({ classroomId }),
  },
  {
    id: 'assignments',
    label: 'Assignments',
    short: 'Work',
    to: TeacherRoutes.assignments({ classroomId }),
  },
  {
    id: 'students',
    label: 'Students',
    short: 'Students',
    to: TeacherRoutes.students({ classroomId }),
  },
  {
    id: 'progress',
    label: 'Progress',
    short: 'Progress',
    to: TeacherRoutes.progress({ classroomId }),
  },
];

/** Which class tab a class page belongs under, by its first segment. */
const CLASS_SECTION: Record<string, OfficeTabId> = {
  plan: 'plan',
  present: 'plan',
  assignments: 'assignments',
  students: 'students',
  progress: 'progress',
  grades: 'progress',
  // A live session and its reports are the class's day-to-day, so they sit
  // under Overview, where the class's recent sessions are listed.
  sessions: 'overview',
  reports: 'overview',
};

/** The Office's navigation for a pathname, or null outside `/office`. */
export const officeNav = (pathname: string): OfficeNav | null => {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] !== 'office') return null;
  const first = parts[1];
  if (first === undefined) {
    return { scope: 'office', tabs: officeTabs(), active: 'today' };
  }
  const page = OFFICE_PAGES[first];
  if (page) return { scope: 'office', tabs: officeTabs(), active: page };
  // A retired page's URL is on its way to the dashboard: never a classroom.
  if (isRetiredPage(first)) {
    return { scope: 'office', tabs: officeTabs(), active: 'today' };
  }

  const classroomId = decodeURIComponent(first);
  const section = parts[2];
  return {
    scope: 'class',
    classroomId,
    tabs: classTabs(classroomId),
    active:
      section === undefined ? 'overview' : (CLASS_SECTION[section] ?? null),
  };
};

/**
 * The pages that leave the Office's frame: the projected surfaces, which
 * take the whole screen in front of a class.
 */
const PROJECTED =
  /^\/office\/[^/]+\/(present\/[^/]+|sessions\/[^/]+\/projector)\/?$/;

/**
 * Present: the lesson on the class screen without a session. It takes the
 * whole window (owner, 2026-11-09), as a guided lesson does — no app rail.
 */
export const isOfficePresentPath = (pathname: string): boolean =>
  /^\/office\/[^/]+\/present\/[^/]+\/?$/.test(pathname);

/** A page drawn in the Office's frame (rails, stage, Inspector). */
export const isOfficeFramePath = (pathname: string): boolean =>
  officeNav(pathname) !== null && !PROJECTED.test(pathname);

/**
 * Where a class opens from the switcher: on the page the teacher is on, in
 * the other class (owner, 2026-12-11). From Progress of one class to
 * Progress of the next is one pick, as Vercel's project switcher keeps the
 * view; teachers install an extension for this in Google Classroom. A deep
 * page (a lesson's editor, a session) gives way to its tab, and the Office's
 * own pages open the class on its Overview.
 */
export const switchClassHref = (pathname: string, classroomId: string) => {
  const nav = officeNav(pathname);
  const same =
    nav?.scope === 'class'
      ? classTabs(classroomId).find((t) => t.id === nav.active)
      : undefined;
  return same?.to ?? TeacherRoutes.classroomDashboard({ classroomId });
};
