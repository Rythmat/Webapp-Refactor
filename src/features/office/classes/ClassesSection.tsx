import {
  Copy,
  MoreHorizontal,
  Pencil,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/components/utilities';
import { TeacherRoutes } from '@/constants/routes';
import { IconButton } from '@/daw/ui/IconButton';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@/daw/ui/Menu';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';
import { useLocalPlan } from '@/features/classroom/plan/useLocalPlan';
import { DeleteClassroomDialog } from '@/features/teacher/components/DeleteClassroomDialog';
import { EditClassroomDialog } from '@/features/teacher/components/EditClassroomDialog';
import { InviteStudentDialog } from '@/features/teacher/components/InviteStudentDialog';
import type { useMyClassrooms } from '@/hooks/data';
import { SectionHead } from '../dashboard/SectionHead';
import { officeSectionId } from '../frame/officeNav';
import { isoDay, relativeDay } from '../today/todayModel';
import { ClassCover } from '../ui/ClassCover';
import { officeToast } from '../ui/officeToast';
import { OFFICE_TYPE } from '../ui/styles';

type Classroom = ReturnType<typeof useMyClassrooms>['classrooms'][number];

const copyCode = async (code: string) => {
  try {
    await navigator.clipboard.writeText(code);
    officeToast(`Copied join code ${code}`, { tone: 'success' });
  } catch {
    officeToast('Could not copy — clipboard blocked', { tone: 'error' });
  }
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The class's next dated lesson, read from the plan on this device. */
const useNextLesson = (classroomId: string) => {
  const { listDays } = useLocalPlan(classroomId);
  const todayIso = isoDay(new Date());
  const next = listDays(classroomId)
    .filter((d) => (d.scheduledDate ?? '') >= todayIso)
    .sort((a, b) =>
      (a.scheduledDate ?? '').localeCompare(b.scheduledDate ?? ''),
    )[0];
  return next
    ? `Next: ${capitalize(relativeDay(next.scheduledDate as string, todayIso))}`
    : 'Nothing scheduled';
};

/**
 * One class: its cover, its name and when it next meets, all one link to
 * the class; and its ⋯, shown on hover or focus (always, on touch).
 */
const ClassCard = ({
  classroom,
  onEdit,
  onShare,
  onDelete,
}: {
  classroom: Classroom;
  onEdit: () => void;
  onShare: () => void;
  onDelete: () => void;
}) => {
  const next = useNextLesson(classroom.id);
  const to = TeacherRoutes.classroomDashboard({ classroomId: classroom.id });
  // A head count is the class page's; here only an empty class says so,
  // because that is the one a teacher acts on (invite, from the ⋯).
  const nobody = (classroom.studentCount ?? 0) === 0;
  return (
    // A named group: under a bare one the cover inside zooms for 700ms.
    <li className="group/card relative min-w-0">
      <Link
        to={to}
        className={cn('flex flex-col gap-2.5 rounded-2xl', FOCUS_RING)}
      >
        {/* As quick as everything else on the page, and only where there is
            a pointer to hover with: on touch it would latch after a tap. */}
        <div className="transition-transform duration-150 ease-daw motion-reduce:transition-none [@media(hover:hover)]:group-hover/card:-translate-y-0.5 motion-reduce:[@media(hover:hover)]:group-hover/card:translate-y-0">
          <ClassCover
            classroomId={classroom.id}
            className="w-full rounded-2xl"
          />
        </div>
        <span className="flex min-w-0 flex-col gap-0.5 px-0.5">
          <span className="truncate text-[0.9375rem] leading-[1.375rem] text-daw-text">
            {classroom.name}
          </span>
          <span className="truncate text-[0.8125rem] leading-[1.125rem] text-daw-text-3">
            {nobody ? 'No students yet' : next}
          </span>
        </span>
      </Link>
      <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/card:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
        <Menu>
          <MenuTrigger asChild>
            <IconButton
              label={`${classroom.name}: more`}
              icon={<MoreHorizontal />}
              variant="pill"
            />
          </MenuTrigger>
          {/* From the button's left edge, into the grid: hung from its right
              the first card's menu ran off the stage. It is drawn outside
              the page, so it takes the Office's type itself. */}
          <MenuContent
            align="start"
            sideOffset={6}
            className={cn(OFFICE_TYPE, 'w-52')}
          >
            <MenuItem icon={<Share2 />} onSelect={onShare}>
              Invite students
            </MenuItem>
            <MenuItem
              icon={<Copy />}
              onSelect={() => void copyCode(classroom.code)}
            >
              Copy join code
            </MenuItem>
            <MenuItem icon={<Pencil />} onSelect={onEdit}>
              Edit details
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash2 />} danger onSelect={onDelete}>
              Delete class
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </li>
  );
};

/**
 * The teacher's classes as covers (owner, 2026-11-09; on the Office
 * dashboard since 2026-12-09, where it replaced the Classes page). Each
 * card opens its class, and its ⋯ invites, copies the join code, edits or
 * deletes; New class is the last tile.
 */
export const ClassesSection = ({
  classrooms,
  coTaughtAvailable,
  onNew,
}: {
  classrooms: readonly Classroom[];
  /** False until co-teaching sync ships: the section says so. */
  coTaughtAvailable: boolean;
  /** Opens New class (the page owns the dialog; ⌘K and the header open it too). */
  onNew: () => void;
}) => {
  const [share, setShare] = useState<Classroom | null>(null);
  const [edit, setEdit] = useState<Classroom | null>(null);
  const [remove, setRemove] = useState<Classroom | null>(null);

  const sorted = useMemo(
    () => [...classrooms].sort((a, b) => a.name.localeCompare(b.name)),
    [classrooms],
  );

  return (
    <section
      id={officeSectionId('classes')}
      aria-label="Classes"
      tabIndex={-1}
      className="flex min-w-0 scroll-mt-4 flex-col gap-3 outline-none"
    >
      <SectionHead title="Classes" />

      {/* 8rem tracks: covers stay near 9rem at every width, smaller than
          the hero's picture, and three abreast beside an open Inspector. */}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 @[28rem]/dash:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]">
        {sorted.map((c) => (
          <ClassCard
            key={c.id}
            classroom={c}
            onEdit={() => setEdit(c)}
            onShare={() => setShare(c)}
            onDelete={() => setRemove(c)}
          />
        ))}
        <li className="flex min-w-0 flex-col">
          <button
            type="button"
            onClick={onNew}
            className={cn(
              'flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 text-daw-text-2 hover:border-white/30 hover:bg-white/[0.03] hover:text-daw-text',
              TRANSITION,
              FOCUS_RING,
            )}
          >
            <Plus aria-hidden className="size-6" strokeWidth={1.5} />
            <span className="text-[0.8125rem]">New class</span>
          </button>
        </li>
      </ul>

      {!coTaughtAvailable && (
        <p className="text-[0.8125rem] text-daw-text-3">
          Classes you co-teach will appear here once co-teaching sync arrives.
        </p>
      )}

      {share && (
        <InviteStudentDialog
          classroomId={share.id}
          classroomCode={share.code}
          isOpen
          onOpenChange={(open) => {
            if (!open) setShare(null);
          }}
        />
      )}
      <EditClassroomDialog
        classroom={edit}
        isOpen={Boolean(edit)}
        onOpenChange={(open) => {
          if (!open) setEdit(null);
        }}
      />
      <DeleteClassroomDialog
        classroom={remove}
        isOpen={Boolean(remove)}
        onOpenChange={(open) => {
          if (!open) setRemove(null);
        }}
      />
    </section>
  );
};
