import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutGrid,
  Library,
  ListChecks,
  Plus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppIcons } from '@/components/icons/appIcons';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { OFFICE_LESSONS_SCOPE } from '@/constants/officeScopes';
import { OfficeRoutes, TeacherRoutes } from '@/constants/routes';
import { useReturnFocus } from '@/daw/ui/useReturnFocus';
import { useLocalPlan } from '@/features/classroom/plan/useLocalPlan';
import { useMyClassrooms } from '@/hooks/data';
import { newClassHref, officeSectionHref } from '../frame/officeNav';
import { inspectSearch } from '../frame/useOfficeInspector';
import { OFFICE_LIBRARY_ENABLED } from '../officeFlags';
import { ClassCover } from '../ui/ClassCover';

/**
 * ⌘K in the Office, as Linear's and Khan's command bars: jump to any page,
 * any class, any lesson (it opens in the Inspector over its class's Plan),
 * or start something new. Students join it once rosters come from the
 * server for every class. Review, the week and the classes are sections of
 * the Office now (owner, 2026-12-09): their entries jump to them, and still
 * answer to their old names.
 */
export const OfficeCommandPalette = ({
  open,
  onOpenChange,
  classroomId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The class the teacher is in, if any: its actions come first. */
  classroomId: string | null;
}) => {
  const navigate = useNavigate();
  const { classrooms } = useMyClassrooms();
  const { listDays } = useLocalPlan();
  // Opened from a button or by ⌘K, not from a trigger of its own, so the
  // dialog would leave the focus on the page's body when it shut.
  const focus = useReturnFocus();
  const go = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };
  const names = new Map([
    ...classrooms.map((c) => [c.id, c.name] as const),
    [OFFICE_LESSONS_SCOPE, 'Lessons'] as const,
  ]);
  // The Lessons tab's own lessons, then every class's.
  const lessons = [
    OFFICE_LESSONS_SCOPE,
    ...classrooms.map((c) => c.id),
  ].flatMap((cid) => listDays(cid).map((day) => ({ day, classroomId: cid })));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="overflow-hidden p-0 motion-reduce:!animate-none"
        onOpenAutoFocus={focus.capture}
        onCloseAutoFocus={focus.restore}
      >
        <DialogTitle className="sr-only">Search the Office</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to a page, a class or a lesson, or start something new.
        </DialogDescription>
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:size-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-2.5 [&_[cmdk-item]_svg]:size-4">
          <CommandInput placeholder="Search classes, lessons, pages…" />
          <CommandList className="max-h-[min(60vh,28rem)]">
            <CommandEmpty>Nothing matches.</CommandEmpty>
            {classroomId && (
              <CommandGroup heading="This class">
                <CommandItem
                  value="new lesson"
                  onSelect={() =>
                    go(`${TeacherRoutes.plan({ classroomId })}?new=1`)
                  }
                >
                  <Plus className="mr-2" /> New lesson
                </CommandItem>
              </CommandGroup>
            )}
            <CommandGroup heading="Go to">
              <CommandItem
                value="office today home"
                onSelect={() => go(OfficeRoutes.root())}
              >
                <AppIcons.office className="mr-2" /> Office
              </CommandItem>
              <CommandItem
                value="work to review inbox"
                onSelect={() => go(officeSectionHref('review'))}
              >
                <ListChecks className="mr-2" /> Work to review
              </CommandItem>
              <CommandItem
                value="this week planner calendar"
                onSelect={() => go(officeSectionHref('week'))}
              >
                <CalendarDays className="mr-2" /> This week
              </CommandItem>
              <CommandItem
                value="classes all classes"
                onSelect={() => go(officeSectionHref('classes'))}
              >
                <LayoutGrid className="mr-2" /> Classes
              </CommandItem>
              <CommandItem
                value="lessons"
                onSelect={() => go(OfficeRoutes.lessons())}
              >
                <BookOpen className="mr-2" /> Lessons
              </CommandItem>
              {OFFICE_LIBRARY_ENABLED && (
                <CommandItem
                  value="library"
                  onSelect={() => go(OfficeRoutes.library())}
                >
                  <Library className="mr-2" /> Library
                </CommandItem>
              )}
              <CommandItem
                value="new class create classroom"
                onSelect={() => go(newClassHref())}
              >
                <Plus className="mr-2" /> New class
              </CommandItem>
            </CommandGroup>
            {classrooms.length > 0 && (
              <CommandGroup heading="Classes">
                {classrooms.map((c) => (
                  <CommandItem
                    key={c.id}
                    value={`class ${c.name} ${c.id}`}
                    onSelect={() =>
                      go(
                        TeacherRoutes.classroomDashboard({ classroomId: c.id }),
                      )
                    }
                  >
                    <ClassCover
                      classroomId={c.id}
                      className="mr-2 size-5 rounded"
                    />
                    {c.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {lessons.length > 0 && (
              <CommandGroup heading="Lessons">
                {lessons.map(({ day, classroomId: cid }) => (
                  <CommandItem
                    key={day.id}
                    value={`lesson ${day.label} ${names.get(cid) ?? ''} ${day.id}`}
                    onSelect={() =>
                      go(
                        `${
                          cid === OFFICE_LESSONS_SCOPE
                            ? OfficeRoutes.lessons()
                            : TeacherRoutes.plan({ classroomId: cid })
                        }${inspectSearch({
                          kind: 'lesson',
                          classroomId: cid,
                          id: day.id,
                        })}`,
                      )
                    }
                  >
                    <BookOpen className="mr-2" />
                    <span className="flex-1 truncate">{day.label}</span>
                    <span className="ml-2 flex items-center gap-1 text-xs text-white/45">
                      <GraduationCap className="size-3" />
                      {names.get(cid)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};
