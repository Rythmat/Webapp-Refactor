import { Check, ChevronDown, LayoutGrid, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/components/utilities';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from '@/daw/ui/Menu';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';
import { CreateClassroomDialog } from '@/features/teacher/components/CreateClassroomDialog';
import { useClassroom, useMyClassrooms } from '@/hooks/data';
import { useOnClassCreated } from '../classes/useOnClassCreated';
import { ClassCover } from '../ui/ClassCover';
import { OFFICE_TYPE } from '../ui/styles';
import { officeSectionHref, switchClassHref } from './officeNav';

/**
 * The classes in the top rail, as a switcher, on every Office page (owner,
 * 2026-12-11: it used to appear only once inside a class, so the Office
 * itself had no way to the classes but its last section). Inside a class it
 * names the class; on the Office's own pages it reads "Classes". Every
 * class the teacher runs, All classes, and New class.
 */
export const ClassSwitcher = ({
  classroomId,
}: {
  /** The class the teacher is in, or null on the Office's own pages. */
  classroomId: string | null;
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data: classroom } = useClassroom(classroomId ?? undefined);
  const { classrooms } = useMyClassrooms();
  const [createOpen, setCreateOpen] = useState(false);
  const onCreated = useOnClassCreated();
  const name = classroomId ? (classroom?.name ?? 'Class') : 'Classes';
  // In the order the dashboard and the week list them.
  const sorted = useMemo(
    () => [...classrooms].sort((a, b) => a.name.localeCompare(b.name)),
    [classrooms],
  );

  return (
    <>
      <Menu>
        <MenuTrigger
          aria-label={classroomId ? `${name}: switch class` : 'Go to a class'}
          className={cn(
            'group inline-flex h-9 min-w-0 items-center gap-2 rounded-full bg-daw-pill pr-3 text-[0.8125rem] text-daw-text hover:bg-daw-hover',
            classroomId ? 'pl-1.5' : 'pl-3',
            TRANSITION,
            FOCUS_RING,
          )}
        >
          {classroomId ? (
            <ClassCover
              classroomId={classroomId}
              className="size-6 rounded-full"
            />
          ) : (
            <LayoutGrid aria-hidden className="size-4 text-daw-text-2" />
          )}
          <span
            className={cn('min-w-0 truncate', !classroomId && 'max-sm:sr-only')}
          >
            {name}
          </span>
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-daw-text-3 transition-transform group-data-[state=open]:rotate-180"
          />
        </MenuTrigger>
        {/* Drawn outside the page, so it takes the Office's type itself. */}
        <MenuContent
          align="start"
          sideOffset={6}
          className={cn(OFFICE_TYPE, 'w-64')}
        >
          <MenuLabel>Your classes</MenuLabel>
          {sorted.map((c) => (
            <MenuItem
              key={c.id}
              icon={
                <ClassCover classroomId={c.id} className="size-4 rounded" />
              }
              onSelect={() => {
                if (c.id !== classroomId) {
                  navigate(switchClassHref(pathname, c.id));
                }
              }}
            >
              <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <span className="truncate">{c.name}</span>
                {c.id === classroomId && (
                  <Check aria-label="Current" className="size-4 opacity-70" />
                )}
              </span>
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem
            icon={<LayoutGrid />}
            onSelect={() => navigate(officeSectionHref('classes'))}
          >
            All classes
          </MenuItem>
          <MenuItem icon={<Plus />} onSelect={() => setCreateOpen(true)}>
            New class
          </MenuItem>
        </MenuContent>
      </Menu>
      <CreateClassroomDialog
        isOpen={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={onCreated}
      />
    </>
  );
};
