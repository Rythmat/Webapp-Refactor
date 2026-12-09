// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useReviewedMarks } from '../useReviewedMarks';

vi.mock('@/hooks/data', () => ({
  useMe: () => ({ data: { id: 'teacher-1' } }),
}));

const KEY = 'ma-teacher:reviewed:v1:teacher-1';

describe('useReviewedMarks', () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Another tab clearing storage: the shared copy is read again.
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
  });

  it('shares a mark with every reader on the page, and keeps it', () => {
    // The Office's inbox and the Inspector's work view, side by side.
    const inbox = renderHook(() => useReviewedMarks());
    const inspector = renderHook(() => useReviewedMarks());

    act(() => inspector.result.current.mark('c1/a1/e1'));
    expect(inbox.result.current.marks['c1/a1/e1']).toBeTruthy();
    expect(
      JSON.parse(window.localStorage.getItem(KEY) ?? '{}')['c1/a1/e1'],
    ).toBe(inbox.result.current.marks['c1/a1/e1']);

    act(() => inbox.result.current.unmark('c1/a1/e1'));
    expect(inspector.result.current.marks).toEqual({});
    expect(window.localStorage.getItem(KEY)).toBe('{}');
  });

  it('picks up a mark made in another tab', () => {
    const { result } = renderHook(() => useReviewedMarks());
    expect(result.current.marks).toEqual({});

    const marked = '2026-12-09T10:00:00.000Z';
    window.localStorage.setItem(KEY, JSON.stringify({ 'c2/a9/e4': marked }));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    });
    expect(result.current.marks).toEqual({ 'c2/a9/e4': marked });
  });
});
