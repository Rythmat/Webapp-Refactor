import { useQuery } from '@tanstack/react-query';
import { OFFICE_LESSONS_SCOPE } from '@/constants/officeScopes';
import { Classrooms, useMusicAtlas } from '@/contexts/MusicAtlasContext';

export const classroomQueryKey = (classroomId?: string) =>
  ['classrooms', classroomId] as const;

export const useClassroom = (
  classroomId?: string,
  /** Refetch this often (ms), e.g. a projector waiting for a class code. */
  { refetchInterval }: { refetchInterval?: number } = {},
) => {
  const musicAtlas = useMusicAtlas();

  return useQuery({
    queryKey: classroomQueryKey(classroomId),
    queryFn: () => musicAtlas.classrooms.getClassroomsById(classroomId!),
    // The Office's built-in lessons belong to no class on the server.
    enabled: !!classroomId && classroomId !== OFFICE_LESSONS_SCOPE,
    refetchInterval,
  });
};

export type Classroom = Classrooms.GetClassroomsById.ResponseBody;
