import { OfficeRoutes, TeacherRoutes } from '@/constants/routes';
import {
  inspectSearch,
  withInspect,
  workTarget,
} from '../frame/useOfficeInspector';
import type { TodayItem } from './todayModel';

/**
 * Where a "Needs you" line's action goes (the Office's list, and a class
 * Overview's). Work to review opens in the Inspector over the Office,
 * keeping the page's other params (`search`: its week).
 */
export const itemHref = (item: TodayItem, search = ''): string => {
  const classroomId = item.classroomId;
  const t = item.target;
  switch (t.page) {
    case 'work': {
      const target = workTarget(t.reviewKey);
      return `${OfficeRoutes.root()}${target ? withInspect(search, target) : search}`;
    }
    case 'students':
      return TeacherRoutes.students({ classroomId });
    case 'assignment':
      return TeacherRoutes.assignmentProgress({
        classroomId,
        assignmentId: t.assignmentId,
      });
    case 'report':
      return TeacherRoutes.report({ classroomId, sessionId: t.sessionId });
    case 'lesson':
      return TeacherRoutes.dayEditor({ classroomId, dayId: t.dayId });
    case 'plan':
      return TeacherRoutes.plan({ classroomId });
  }
};

/** A lesson opened in the Inspector over the page it's on. */
export const lessonInspectHref = (
  pathname: string,
  classroomId: string,
  dayId: string,
): string =>
  `${pathname}${inspectSearch({ kind: 'lesson', classroomId, id: dayId })}`;
