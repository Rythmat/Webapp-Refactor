import { useCallback, useSyncExternalStore } from 'react';
import { useMe } from '@/hooks/data';
import type { ReviewedMarks } from './reviewModel';

// Which turned-in work the teacher has marked reviewed, and when. Kept in
// this browser, per account, until the gradebook stores reviews on the
// server (the Office's "On this device" badge already says so). Not in the
// plan backup: a lost mark only puts a piece of work back in the queue.
//
// One copy per account for every reader on the page (owner, 2026-12-09):
// the Office's inbox and the Inspector's work view both show the marks, and
// one made in the Inspector must leave the inbox at once. `storage` events
// only reach other tabs, so readers here share a store.

const PREFIX = 'ma-teacher:reviewed:v1';
const keyFor = (userId: string | null) => `${PREFIX}:${userId ?? 'anon'}`;

const read = (key: string): ReviewedMarks => {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object'
      ? (parsed as ReviewedMarks)
      : {};
  } catch {
    return {};
  }
};

const cache = new Map<string, ReviewedMarks>();
const listeners = new Set<() => void>();

const snapshot = (key: string): ReviewedMarks => {
  let marks = cache.get(key);
  if (!marks) {
    marks = read(key);
    cache.set(key, marks);
  }
  return marks;
};

const onStorage = (e: StorageEvent) => {
  // Another tab wrote (or cleared) the marks: read them again.
  if (e.key === null) cache.clear();
  else if (cache.has(e.key)) cache.delete(e.key);
  else return;
  listeners.forEach((listener) => listener());
};
// For the module's life, not only while a reader is on the page: the copy
// outlives its readers (a visit to a class page and back), and must not go
// stale while they are away.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', onStorage);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// From the shared copy, not from storage: when storage refuses a write, the
// marks made this visit still add up rather than replace one another.
const write = (key: string, update: (prev: ReviewedMarks) => ReviewedMarks) => {
  const next = update(snapshot(key));
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the mark lasts for this page only.
  }
  cache.set(key, next);
  listeners.forEach((listener) => listener());
};

export const useReviewedMarks = () => {
  const { data: me } = useMe();
  const key = keyFor(me?.id ?? null);
  const marks = useSyncExternalStore(subscribe, () => snapshot(key));

  const mark = useCallback(
    (itemKey: string) =>
      write(key, (prev) => ({ ...prev, [itemKey]: new Date().toISOString() })),
    [key],
  );
  const unmark = useCallback(
    (itemKey: string) =>
      write(key, (prev) => {
        const next = { ...prev };
        delete next[itemKey];
        return next;
      }),
    [key],
  );

  return { marks, mark, unmark };
};
