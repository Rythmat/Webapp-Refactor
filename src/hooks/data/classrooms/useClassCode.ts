import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useMusicAtlas } from '@/contexts/MusicAtlasContext';
import {
  classroomQueryKey,
  useClassroom,
  type Classroom,
} from './useClassroom';

/**
 * A class's class code (December 2026): what students type to join, on the
 * student sign-up or from their account. A teacher creates one on the class
 * page; it works for 10 minutes, and creating another ("Regenerate Code")
 * replaces it at once. The API gives `code` only while it's live, with
 * `codeExpiresAt`; this also ends it here the moment it expires.
 */

export type LiveClassCode = {
  code: string;
  expiresAt: Date;
  /** Whole seconds left, for the countdown. */
  secondsLeft: number;
};

/** `classroom`'s code if it's still live at `now`. */
export const liveClassCodeOf = (
  classroom: Pick<Classroom, 'code' | 'codeExpiresAt'> | undefined,
  now: number,
): LiveClassCode | null => {
  if (!classroom?.code || !classroom.codeExpiresAt) return null;
  const expiresAt = new Date(classroom.codeExpiresAt);
  const msLeft = expiresAt.getTime() - now;
  return msLeft > 0
    ? { code: classroom.code, expiresAt, secondsLeft: Math.ceil(msLeft / 1000) }
    : null;
};

/** `m:ss` for a countdown. */
export const formatCountdown = (secondsLeft: number) => {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

/** The current time, ticking every second while `ticking`. */
const useNow = (ticking: boolean) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!ticking) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [ticking]);
  return now;
};

export const useClassCode = (
  classroomId?: string,
  /**
   * Re-read the class every so often: for a screen on another device (the
   * projector) that should pick up a code the teacher makes meanwhile.
   */
  { poll = false }: { poll?: boolean } = {},
) => {
  const musicAtlas = useMusicAtlas();
  const queryClient = useQueryClient();
  const { data: classroom } = useClassroom(classroomId, {
    refetchInterval: poll ? 15_000 : undefined,
  });

  const hasCode = Boolean(classroom?.code && classroom.codeExpiresAt);
  const now = useNow(hasCode);
  const live = liveClassCodeOf(classroom, now);

  const create = useMutation({
    mutationFn: () =>
      musicAtlas.classrooms.postClassroomsByIdCode(classroomId!),
    onSuccess: ({ code, expiresAt }) => {
      // Shown at once; the refetch below confirms it.
      queryClient.setQueryData<Classroom>(
        classroomQueryKey(classroomId),
        (old) => (old ? { ...old, code, codeExpiresAt: expiresAt } : old),
      );
      void queryClient.invalidateQueries({ queryKey: ['classrooms'] });
    },
  });

  return {
    /** The live code, or null while there's none. */
    live,
    /** Make a new code, replacing any live one. */
    create: () => create.mutate(),
    isCreating: create.isPending,
    error: create.error,
  };
};
