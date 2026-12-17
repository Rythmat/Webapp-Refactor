/**
 * Whether an account gets the student experience. `artist` arrived in December
 * 2026, when every existing student became one (new accounts start as artists;
 * joining a class with a code makes one a student), and for now the two see
 * and do exactly the same things.
 *
 * Check through this rather than `role === 'student'`, so the day the two
 * diverge is a change here and at the call sites that should differ. Takes a
 * plain string too: some API types carry the role untyped.
 */
export const hasStudentExperience = (
  role: string | null | undefined,
): boolean => role === 'student' || role === 'artist';
