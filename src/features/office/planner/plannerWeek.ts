import {
  getWeekDays,
  resolveInitialWeek,
} from '@/features/classroom/annual/calendarMath';
import { toIsoDate } from '@/features/classroom/annual/schoolCalendar';

// ── The Planner's week (owner, 2026-11-09) ─────────────────────────────────
// A school week reads Monday first, weekend last; the week lives in the URL
// as its Sunday (`?week=YYYY-MM-DD`) so a link opens the same week.

export interface PlannerDay {
  iso: string;
  date: Date;
  weekend: boolean;
}

/** The week's Sunday from `?week=`, or this school week's. */
export const weekFromParam = (value: string | null, today: Date): Date => {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return resolveInitialWeek(today);
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(date.getTime())
    ? resolveInitialWeek(today)
    : getWeekDays(date)[0];
};

/**
 * Monday to Sunday from the week that holds `anchor`: that week's Monday
 * to Saturday, then the Sunday after (the calendar's weeks start Sunday).
 */
export const plannerDays = (anchor: Date): PlannerDay[] => {
  const [sun, ...rest] = getWeekDays(anchor);
  const nextSunday = new Date(sun);
  nextSunday.setDate(sun.getDate() + 7);
  return [...rest, nextSunday].map((date) => ({
    iso: toIsoDate(date),
    date,
    weekend: date.getDay() === 0 || date.getDay() === 6,
  }));
};

/** "Nov 9 – 15, 2026" for Monday to Sunday. */
export const plannerLabel = (days: readonly PlannerDay[]): string => {
  const a = days[0].date;
  const b = days[days.length - 1].date;
  const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'short' });
  return a.getMonth() === b.getMonth()
    ? `${month(a)} ${a.getDate()} – ${b.getDate()}, ${b.getFullYear()}`
    : `${month(a)} ${a.getDate()} – ${month(b)} ${b.getDate()}, ${b.getFullYear()}`;
};

/**
 * The `?week=` whose Monday-to-Sunday holds a date: the Sunday before it
 * (a Sunday closes its week, so its own week began seven days earlier).
 */
export const weekParamFor = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - (date.getDay() === 0 ? 7 : date.getDay()));
  return toIsoDate(date);
};

// ── The week's three forms (owner, 2026-12-09) ─────────────────────────────
// The week takes the form its own width allows, and never scrolls sideways:
// the class column beside the days; then each class's name on a line above
// its days, which keeps a weekday near 6rem on a laptop with the Inspector
// open; then, on a phone, an agenda read by day.

export type PlannerForm = 'grid' | 'stacked' | 'agenda';

export const plannerForm = (widthRem: number): PlannerForm =>
  widthRem >= 46 ? 'grid' : widthRem >= 34 ? 'stacked' : 'agenda';

/**
 * The agenda's days: those with a lesson, and today even when it has none
 * (so the week always says where today stands).
 */
export const agendaDays = <T extends { date: string }>(
  days: readonly PlannerDay[],
  lessons: readonly T[],
  todayIso: string,
): (PlannerDay & { lessons: T[] })[] =>
  days
    .map((d) => ({ ...d, lessons: lessons.filter((l) => l.date === d.iso) }))
    .filter((d) => d.lessons.length > 0 || d.iso === todayIso);

/**
 * For a class with nothing in the shown week: the date of its next lesson
 * after it (null when there is none). Undefined when the week has a lesson
 * of the class's, and so nothing to say.
 */
export const afterEmptyWeek = (
  dates: readonly string[],
  days: readonly PlannerDay[],
): string | null | undefined => {
  const first = days[0].iso;
  const last = days[days.length - 1].iso;
  if (dates.some((d) => d >= first && d <= last)) return undefined;
  return dates.filter((d) => d > last).sort()[0] ?? null;
};
