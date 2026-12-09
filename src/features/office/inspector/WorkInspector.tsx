import { EmptyState } from '@/daw/ui/EmptyState';
import { useOfficeInspector, workTarget } from '../frame/useOfficeInspector';
import { SubmissionView } from '../review/SubmissionView';
import { nextToReview } from '../review/reviewModel';
import { useReviewQueue } from '../review/useReviewQueue';

/**
 * A piece of turned-in work in the Inspector (owner, 2026-12-09), opened
 * from the Office's inbox: the Review page's reading pane, beside the queue
 * it came from. "Reviewed — next" marks it and swaps the Inspector to the
 * next piece waiting, in any class, without a history entry — so Back
 * closes the Inspector rather than walking back through the pile. After the
 * last piece it shuts, on an inbox that says "all caught up".
 */
export const WorkInspector = ({
  classroomId,
  workId,
}: {
  classroomId: string;
  /** `<assignmentId>/<enrollmentId>`. */
  workId: string;
}) => {
  const key = `${classroomId}/${workId}`;
  const { queue, probes, mark, unmark, isLoading } = useReviewQueue();
  const { open, close } = useOfficeInspector();
  const item = queue.find((i) => i.key === key);
  const next = nextToReview(queue, key);
  const nextTarget = next ? workTarget(next.key) : null;

  return (
    <>
      {probes}
      {item ? (
        // Not keyed by the piece: its foot must outlive the step to the next.
        <SubmissionView
          item={item}
          waiting={queue.filter((i) => !i.reviewed && i.key !== key).length}
          onMark={() => mark(key)}
          onUnmark={() => unmark(key)}
          onNext={() => {
            mark(key);
            // After the last piece the pile is done: the Inspector shuts.
            if (nextTarget) open(nextTarget, { replace: true });
            else close();
          }}
        />
      ) : isLoading ? (
        <div aria-busy className="flex flex-col gap-3 p-3">
          <div className="h-10 w-2/3 animate-pulse rounded-lg bg-white/[0.04] motion-reduce:animate-none" />
          <div className="h-32 animate-pulse rounded-xl bg-white/[0.04] motion-reduce:animate-none" />
        </div>
      ) : (
        <EmptyState
          className="[&_h3]:font-normal"
          title="This work isn't here"
          description="It may have been taken back, or it was turned in to a class on another account."
        />
      )}
    </>
  );
};
