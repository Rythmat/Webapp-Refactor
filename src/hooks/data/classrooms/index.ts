export { useCurrentClassroom } from './useCurrentClassroom';
export { useSetCurrentClassroom } from './useSetCurrentClassroom';
export { useClearCurrentClassroom } from './useClearCurrentClassroom';
export { useClassrooms } from './useClassrooms';
export { useClassroomStudents } from './useClassroomStudents';
export { useCreateClassroom } from './useCreateClassroom';
export { useDeleteClassroom } from './useDeleteClassroom';
export { useToggleClassroom } from './useToggleClassroom';
export { useUpdateClassroom } from './useUpdateClassroom';
export { useClassroomDetailsByCode } from './useClassroomDetailsByCode';
export { useClassroom, classroomQueryKey } from './useClassroom';
export type { Classroom } from './useClassroom';
export { useClassCode, formatCountdown, liveClassCodeOf } from './useClassCode';
export type { LiveClassCode } from './useClassCode';
export { useJoinClassroom } from './useJoinClassroom';
// ── Co-teachers (P1) — the real, shipped /classrooms/:id/teachers API ──────
export {
  useClassroomTeachers,
  classroomTeachersKey,
} from './useClassroomTeachers';
export { useAddClassroomTeacher } from './useAddClassroomTeacher';
export { useUpdateClassroomTeacherRole } from './useUpdateClassroomTeacherRole';
export { useRemoveClassroomTeacher } from './useRemoveClassroomTeacher';
export {
  useClassroomRole,
  useCanEditClassroom,
  useCanManageClassroom,
  useIsClassroomOwner,
  useMyClassrooms,
} from './useClassroomRole';
export type {
  ClassroomRole,
  ClassroomTeacher,
  ClassroomTeacherRole,
  ClassroomOwner,
} from './classroomTeachers.types';

export { useClassroomInvitations } from './useClassroomInvitations';
export { useCreateClassroomInvitation } from './useCreateClassroomInvitation';
export { useCancelClassroomInvitation } from './useCancelClassroomInvitation';
export type {
  ClassroomInvitation,
  ClassroomInvitationListItem,
} from './classroomInvitations.types';
