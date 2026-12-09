import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useClassAssignmentProgress } from '@/features/classroom/assignments/useAssignmentProgress';
import { useAssignments } from '@/features/classroom/assignments/useAssignments';
import { useEnrollments } from '@/features/classroom/enrollments';
import { useMyClassrooms } from '@/hooks/data';
import { buildReviewQueue, type ReviewSource } from './reviewModel';
import { useReviewedMarks } from './useReviewedMarks';

interface Reading {
  source: ReviewSource;
  /** Its assignments, their progress or its roster are still on their way. */
  loading: boolean;
}

/** Reads one class's turned-in work through its own hooks. */
const ReviewProbe = memo(function ReviewProbe({
  classroomId,
  className,
  onReading,
}: {
  classroomId: string;
  className: string;
  onReading: (reading: Reading) => void;
}) {
  const { assignments, isLoading: assignmentsLoading } =
    useAssignments(classroomId);
  const { listProgress, isLoading: progressLoading } =
    useClassAssignmentProgress(
      classroomId,
      assignments.map((a) => a.id),
    );
  const { enrollments, isLoading: rosterLoading } = useEnrollments(classroomId);
  const names = useMemo(
    () => Object.fromEntries(enrollments.map((e) => [e.id, e.displayName])),
    [enrollments],
  );
  const loading = assignmentsLoading || progressLoading || rosterLoading;
  useEffect(
    () =>
      onReading({
        source: {
          classroomId,
          className,
          assignments: assignments.map(({ id, title, kind }) => ({
            id,
            title,
            kind,
          })),
          progress: listProgress,
          names,
        },
        loading,
      }),
    [
      classroomId,
      className,
      assignments,
      listProgress,
      names,
      loading,
      onReading,
    ],
  );
  return null;
});

/**
 * Every class's turned-in work as one queue (owner, 2026-11-09), for the
 * Office's inbox and the Inspector's work view alike. Hooks cannot loop over
 * a list that changes, so each class is read by its own probe: render
 * `probes` once, anywhere, and read `queue`. Both readers share the
 * classes' queries and the reviewed marks, so they always agree.
 */
export const useReviewQueue = () => {
  const { classrooms, isLoading: classesLoading } = useMyClassrooms();
  const { marks, mark, unmark } = useReviewedMarks();
  const [readings, setReadings] = useState<Record<string, Reading>>({});

  const onReading = useCallback(
    (r: Reading) =>
      setReadings((prev) => ({ ...prev, [r.source.classroomId]: r })),
    [],
  );
  const queue = useMemo(
    () =>
      buildReviewQueue(
        classrooms.flatMap((c) =>
          readings[c.id] ? [readings[c.id].source] : [],
        ),
        marks,
      ),
    [classrooms, readings, marks],
  );
  // Until every class has answered, an empty queue is not yet "caught up".
  const isLoading =
    classesLoading ||
    classrooms.some((c) => !readings[c.id] || readings[c.id].loading);

  const probes = classrooms.map((c) => (
    <ReviewProbe
      key={c.id}
      classroomId={c.id}
      className={c.name}
      onReading={onReading}
    />
  ));

  return { queue, probes, mark, unmark, isLoading };
};
