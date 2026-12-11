import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useMediaQuery } from '@/components/atlas/hooks/useMediaQuery';
import { cn } from '@/components/utilities';
import { Sheet } from '@/daw/ui/DawDialog';
import { IconButton } from '@/daw/ui/IconButton';
import { TYPE_CLASS } from '@/daw/ui/styles';
import {
  useOfficeInspector,
  type InspectTarget,
} from '../frame/useOfficeInspector';
import { OFFICE_TYPE } from '../ui/styles';
import { AssignmentInspector } from './AssignmentInspector';
import { LessonInspector } from './LessonInspector';
import {
  ActivityInspector,
  GoalInspector,
  IdeaInspector,
  SeedInspector,
  ThemeInspector,
} from './LibraryInspectors';
import { StudentInspector } from './StudentInspector';
import { WorkInspector } from './WorkInspector';

const TITLE: Record<InspectTarget['kind'], string> = {
  lesson: 'Lesson',
  student: 'Student',
  assignment: 'Assignment',
  work: 'Review',
  seed: 'Lesson seed',
  activity: 'Activity',
  theme: 'Theme',
  goal: 'Learning goal',
  idea: 'Idea',
};

const Body = ({ target }: { target: InspectTarget }) => {
  const key = `${target.classroomId}/${target.id}`;
  switch (target.kind) {
    case 'lesson':
      return (
        <LessonInspector
          key={key}
          classroomId={target.classroomId}
          dayId={target.id}
        />
      );
    case 'student':
      return (
        <StudentInspector
          key={key}
          classroomId={target.classroomId}
          enrollmentId={target.id}
        />
      );
    case 'assignment':
      return (
        <AssignmentInspector
          key={key}
          classroomId={target.classroomId}
          assignmentId={target.id}
        />
      );
    case 'work':
      // Not keyed: stepping to the next piece keeps the queue it read.
      return (
        <WorkInspector classroomId={target.classroomId} workId={target.id} />
      );
    case 'seed':
      return <SeedInspector key={key} id={target.id} />;
    case 'activity':
      return <ActivityInspector key={key} id={target.id} />;
    case 'theme':
      return <ThemeInspector key={key} id={target.id} />;
    case 'goal':
      return <GoalInspector key={key} id={target.id} />;
    case 'idea':
      return <IdeaInspector key={key} id={target.id} />;
  }
};

/**
 * The Inspector, as the Studio's: a card beside the stage with its title and
 * a close, holding whatever the URL's `?inspect=` names. On a phone it rises
 * as a sheet from the bottom instead.
 *
 * Beside the stage it is not a dialog, so it does a dialog's manners itself
 * (owner, 2026-12-09): opened from the keyboard it takes the focus, Escape
 * closes it, and closing gives the focus back to whatever opened it — a
 * teacher going down the inbox reads a piece, presses Escape, and is on its
 * row again (or, once that piece has left the list, on the inbox). The
 * sheet gets all three from the kit.
 */
export const OfficeInspector = ({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => {
  const { target, close } = useOfficeInspector();
  const wide = useMediaQuery('(min-width: 768px)');
  const panel = useRef<HTMLElement>(null);
  const sheetBody = useRef<HTMLDivElement>(null);
  // Where the focus goes back to when it closes: what opened it, or, when
  // that has been drawn afresh (a lesson moved to another day, a reviewed
  // piece gone from the inbox), its twin in the same section, or the section.
  const opener = useRef<{
    node: HTMLElement;
    href: string | null;
    section: string | null;
    lesson: string | null;
  } | null>(null);
  const open = Boolean(target) && wide;
  // Read through a ref: `close` is a new function at every URL change, and
  // stepping from one piece of work to the next must not re-run the effect
  // below (it would take the focus off "Reviewed — next").
  const closeRef = useRef(close);
  closeRef.current = close;
  const targetKey = target
    ? `${target.kind}:${target.classroomId}/${target.id}`
    : '';

  // Opened, or opened on something else from the page: take the focus, and
  // remember where it came from. ("Reviewed — next" steps from inside the
  // panel, and keeps the focus where it is.)
  useEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    // A page that loads already open has nothing to return to.
    if (
      !(active instanceof HTMLElement) ||
      active === document.body ||
      panel.current?.contains(active)
    )
      return;
    opener.current = {
      node: active,
      href: active.getAttribute('href'),
      section: active.closest('section[id]')?.id ?? null,
      lesson: target?.kind === 'lesson' ? target.id : null,
    };
    panel.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, targetKey]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // A menu, a dialog or a select open on top takes Escape first. Not a
      // layer that is shut but kept in the page (the app rail's sheet is
      // inert then), and not a tooltip: Escape closes the tip and this too.
      const layers = [
        ...document.querySelectorAll(
          '[role=dialog], [role=menu], [role=listbox], [data-radix-popper-content-wrapper]',
        ),
      ].filter(
        (layer) =>
          !layer.closest('[inert], [aria-hidden="true"]') &&
          !layer.querySelector('[role=tooltip]'),
      );
      if (layers.length > 0) return;
      if (
        e.defaultPrevented &&
        !document.querySelector(
          '[data-radix-popper-content-wrapper] [role=tooltip]',
        )
      )
        return;
      closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const from = opener.current;
      opener.current = null;
      // Only if the focus was left inside it, or nowhere: a click elsewhere
      // on the page keeps the focus it took.
      const now = document.activeElement;
      if (
        !from ||
        (now && now !== document.body && document.body.contains(now))
      )
        return;
      const section = from.section
        ? document.getElementById(from.section)
        : null;
      const to =
        (from.node.isConnected ? from.node : null) ??
        (from.lesson
          ? document.querySelector<HTMLElement>(
              `[data-lesson="${CSS.escape(from.lesson)}"]`,
            )
          : null) ??
        (from.href
          ? section?.querySelector<HTMLElement>(
              `a[href="${CSS.escape(from.href)}"]`,
            )
          : null) ??
        section;
      to?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!target) return null;
  const title = TITLE[target.kind];

  if (!wide) {
    return (
      <Sheet
        side="bottom"
        open
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title={title}
        // The sheet itself, not its first control: that may be a date field
        // or Go Live, and neither should be under the thumb as it opens.
        initialFocus={sheetBody}
        // The Office's type, as the rest of it (owner, 2026-12-09).
        className={OFFICE_TYPE}
      >
        <div
          ref={sheetBody}
          tabIndex={-1}
          className="flex max-h-[70dvh] min-h-0 flex-col outline-none"
        >
          <Body target={target} />
        </div>
      </Sheet>
    );
  }

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      aria-label={title}
      data-testid="office-inspector"
      className={cn(
        OFFICE_TYPE,
        'mr-2 flex min-h-0 w-[24rem] flex-col overflow-hidden rounded-[var(--daw-radius-lg)] bg-daw-surface-1 outline-none duration-daw-fast animate-in fade-in-0 motion-reduce:animate-none',
        className,
      )}
      style={style}
    >
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-daw-hairline pl-3 pr-1.5">
        <h2 className={cn(TYPE_CLASS.title, 'flex-1 truncate text-daw-text')}>
          {title}
        </h2>
        <IconButton
          label={`Close ${title}`}
          icon={<X />}
          size="sm"
          tooltipSide="left"
          onClick={close}
        />
      </div>
      <Body target={target} />
    </aside>
  );
};
