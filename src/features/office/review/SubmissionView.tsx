import { BarChart3, Check, ExternalLink, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FixedDigits } from '@/components/common/FixedDigits';
import { cn } from '@/components/utilities';
import { TeacherRoutes } from '@/constants/routes';
import { SERVER_GRADEBOOK_ENABLED } from '@/constants/serverEndpoints';
import { Button } from '@/daw/ui/Button';
import { FOCUS_RING, TRANSITION, TYPE_CLASS } from '@/daw/ui/styles';
import { useAssignmentProgress } from '@/features/classroom/assignments/useAssignmentProgress';
import { useAssignments } from '@/features/classroom/assignments/useAssignments';
import { PHASES } from '@/features/classroom/phases';
import { usePublishedDays } from '@/features/classroom/publish/usePublishedDays';
import type { Interaction } from '@/features/classroom/types';
import { InspectorSection } from '../inspector/InspectorParts';
import { Initial } from '../ui/StatusPill';
import { OFFICE_BUTTON } from '../ui/styles';
import { describeResponse } from './describeResponse';
import type { ReviewItem } from './reviewModel';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

/**
 * One student's turned-in work in the Inspector (owner, 2026-12-09; it was
 * the Review page's right-hand pane, as SpeedGrader's): who and what, then
 * the work itself — their answers to the lesson's questions, the project
 * they made, or the instructions they marked done — and at the foot the
 * review: mark it reviewed, and on to the next. Feedback to the student is
 * named as what the gradebook will add, not faked.
 */
export const SubmissionView = ({
  item,
  waiting,
  onMark,
  onUnmark,
  onNext,
}: {
  item: ReviewItem;
  /** How many other pieces of work are still to review. */
  waiting: number;
  onMark: () => void;
  onUnmark: () => void;
  /**
   * Mark reviewed and move on: to the next piece, or, after the last one
   * (`waiting` 0), away from the pile.
   */
  onNext: () => void;
}) => {
  const { classroomId: cid, assignmentId: aid, enrollmentId: eid } = item;
  const { getAssignment } = useAssignments(cid);
  const { getResponsesByEnrollment } = useAssignmentProgress(cid, aid);
  const { getPublishedDay } = usePublishedDays(cid);
  const assignment = getAssignment(aid);

  const interactions: Interaction[] = [];
  const pd =
    assignment?.kind === 'day' && assignment.publishedDayId
      ? getPublishedDay(assignment.publishedDayId)
      : undefined;
  for (const phase of PHASES) {
    interactions.push(
      ...(pd?.snapshot.cells[phase]?.presentation?.interactions ?? []),
    );
  }
  const answers = getResponsesByEnrollment(aid)[eid] ?? {};
  const answered = interactions.filter((ix) => answers[ix.id]);
  // Answers whose question isn't in the snapshot (an older version).
  const loose = Object.entries(answers).filter(
    ([id]) => !interactions.some((ix) => ix.id === id),
  );
  const artifact = item.artifactRef;
  const previewIsImage =
    typeof artifact?.preview === 'string' &&
    /^(https?:|\/|data:image)/.test(artifact.preview);
  const nothing = !artifact && answered.length === 0 && loose.length === 0;

  return (
    <article
      aria-label={`${item.studentName}: ${item.assignmentTitle}`}
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* Keyed, so each piece opens at its top; the foot below is not, so
          "Reviewed — next" keeps the focus from one piece to the next. */}
      <div
        key={item.key}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-3 [scrollbar-width:thin] [&>*]:shrink-0"
      >
        <header className="flex items-start gap-3">
          <Initial name={item.studentName} className="size-10 text-[1rem]" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="truncate text-[1.125rem] leading-6 text-daw-text">
              {item.studentName}
            </h3>
            <p className="text-[0.9375rem] leading-[1.375rem] text-daw-text-2">
              {item.assignmentTitle}
            </p>
            <p className="text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
              {item.className} · Turned in {when(item.turnedInAt)}
            </p>
          </div>
        </header>

        <InspectorSection title="Their work">
          {artifact && (
            <div className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-black/20 p-3">
              {previewIsImage && (
                <img
                  src={artifact.preview as string}
                  alt=""
                  className="max-h-56 w-full rounded-lg object-contain"
                />
              )}
              <div className="flex items-center justify-between gap-3">
                <span className="text-[0.8125rem] text-daw-text-2">
                  Made in{' '}
                  {artifact.module.charAt(0).toUpperCase() +
                    artifact.module.slice(1)}
                </span>
                <Button asChild size="lg" className={OFFICE_BUTTON}>
                  <Link to={artifact.deepLink}>
                    <ExternalLink aria-hidden />
                    Open their work
                  </Link>
                </Button>
              </div>
            </div>
          )}

          {answered.length > 0 && (
            <ol className="flex flex-col gap-3">
              {answered.map((ix, i) => (
                <li key={ix.id} className="flex flex-col gap-1">
                  <span className={cn(TYPE_CLASS.label, 'text-daw-text-3')}>
                    {i + 1}. {ix.question.en || 'Question'}
                  </span>
                  <span className="whitespace-pre-wrap text-[0.9375rem] leading-6 text-daw-text">
                    {describeResponse(answers[ix.id], ix)}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {loose.map(([id, payload]) => (
            <p key={id} className="text-[0.9375rem] leading-6 text-daw-text">
              {describeResponse(payload)}
            </p>
          ))}

          {assignment?.kind === 'instructions' && assignment.instructions && (
            <div className="flex flex-col gap-1">
              <span className={cn(TYPE_CLASS.label, 'text-daw-text-3')}>
                They were asked to
              </span>
              <p className="whitespace-pre-wrap text-[0.875rem] leading-6 text-daw-text-2">
                {assignment.instructions}
              </p>
            </div>
          )}

          {nothing && (
            <p className="text-[0.875rem] leading-6 text-daw-text-3">
              They marked it done. Nothing was attached to look at here
              {assignment?.kind === 'day'
                ? ', and their answers were saved on their own device'
                : ''}
              .
            </p>
          )}
        </InspectorSection>

        <InspectorSection
          title={`Feedback to ${item.studentName.split(' ')[0]}`}
        >
          {SERVER_GRADEBOOK_ENABLED ? (
            <textarea
              aria-label={`Feedback to ${item.studentName}`}
              placeholder="Write something they’ll see with their work"
              className="min-h-20 w-full resize-y rounded-[var(--daw-radius-md)] border border-white/10 bg-white/[0.03] px-3 py-2 text-[0.875rem] leading-6 text-daw-text placeholder:text-daw-text-3"
            />
          ) : (
            // Said, not shown as a box that cannot be typed in.
            <p className="text-[0.8125rem] leading-5 text-daw-text-3">
              Written and recorded feedback reaches students once the gradebook
              is on the server.
            </p>
          )}
        </InspectorSection>

        <Link
          to={TeacherRoutes.assignmentProgress({
            classroomId: cid,
            assignmentId: aid,
          })}
          className={cn(
            'inline-flex items-center gap-2 self-start rounded-full py-1 pr-2 text-[0.8125rem] text-daw-text-3 hover:text-daw-text',
            TRANSITION,
            FOCUS_RING,
          )}
        >
          <BarChart3 aria-hidden className="size-4" />
          How the whole class did
        </Link>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-daw-hairline p-3">
        {waiting > 0 && (
          <span className="mr-auto text-[0.8125rem] text-daw-text-3">
            {/* Read as a number, not digit by digit (each has its own cell). */}
            <FixedDigits aria-hidden text={String(waiting)} />
            <span aria-hidden> left</span>
            <span className="sr-only">{waiting} left to review</span>
          </span>
        )}
        {/* One button, two readings: it stays put (and keeps the focus)
            when a piece is marked and when the mark is taken back. */}
        <Button
          size="lg"
          className={OFFICE_BUTTON}
          onClick={item.reviewed ? onUnmark : onMark}
        >
          {item.reviewed ? <RotateCcw aria-hidden /> : <Check aria-hidden />}
          {item.reviewed ? 'Back to the queue' : 'Mark reviewed'}
        </Button>
        {!item.reviewed && (
          <Button
            variant="primary"
            size="lg"
            className={OFFICE_BUTTON}
            onClick={onNext}
          >
            {waiting > 0 ? 'Reviewed — next' : 'Reviewed — done'}
          </Button>
        )}
      </footer>
    </article>
  );
};
