import { useEffect, useState } from 'react';
import { isoDay } from '../today/todayModel';

/**
 * "Now" for the Office, kept honest in a tab left open (owner, 2026-12-09).
 * The page used to fix its date when it mounted, so a tab left open
 * overnight opened the next morning on yesterday: "Next up — today" on a
 * lesson already taught, with a white Go Live. This moves on when the
 * calendar day does (at midnight, and whenever the tab is looked at again),
 * and within the day every few minutes, so "Good morning" and "due today"
 * turn into "Good afternoon" and "past due" in a tab left open.
 */

/** How stale "now" may get before the page reads the clock again. */
const STALE_MS = 5 * 60_000;
export const useToday = (): Date => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () =>
      setNow((prev) => {
        const next = new Date();
        return isoDay(next) !== isoDay(prev) ||
          next.getTime() - prev.getTime() >= STALE_MS
          ? next
          : prev;
      });
    const midnight = new Date(now);
    midnight.setHours(24, 0, 1, 0);
    const timer = window.setTimeout(refresh, midnight.getTime() - Date.now());
    const tick = window.setInterval(() => {
      if (!document.hidden) refresh();
    }, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(tick);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [now]);

  return now;
};
