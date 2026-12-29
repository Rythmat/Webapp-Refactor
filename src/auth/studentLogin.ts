/**
 * Student accounts sign in with a username and a password.
 *
 * Auth0's database connection only knows email addresses, so a student
 * account made with a class code (`/auth/join/student`) lives in Auth0 under
 * an address made from its username, at a domain nobody receives mail on.
 * The sign-in form takes either: anything without an `@` is a username and
 * becomes that address before Auth0 checks the password.
 *
 * Keep in step with the API's src/auth/student-login.ts (it checks that the
 * signed-in account is the one made for the username) and its
 * src/services/auth/username.ts (the same rules, said on the server).
 */

export const STUDENT_LOGIN_EMAIL_DOMAIN = 'students.musicatlas.io';

export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 20;
const USERNAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

/** Whether the sign-in form's "Username/Email" holds a username. */
export const isUsernameIdentifier = (identifier: string): boolean =>
  !identifier.includes('@');

/** The Auth0 address of the student account whose username is `username`. */
export const studentLoginEmail = (username: string): string =>
  `${username.trim().toLowerCase()}@${STUDENT_LOGIN_EMAIL_DOMAIN}`;

/** What Auth0 is asked to sign in: an email as typed, a username's address. */
export const loginEmailFor = (identifier: string): string => {
  const value = identifier.trim();
  return isUsernameIdentifier(value) ? studentLoginEmail(value) : value;
};

/** Whether `email` is a student account's address (see above). */
export const isStudentLoginEmail = (email: string | null | undefined) =>
  Boolean(email?.toLowerCase().endsWith(`@${STUDENT_LOGIN_EMAIL_DOMAIN}`));

/** Why `username` can't be one, or null when it can (the API's rules). */
export const usernameProblem = (username: string): string | null => {
  const value = username.trim();
  if (!value) return 'Choose a username.';
  if (
    value.length < MIN_USERNAME_LENGTH ||
    value.length > MAX_USERNAME_LENGTH
  ) {
    return `Usernames are ${MIN_USERNAME_LENGTH} to ${MAX_USERNAME_LENGTH} characters long.`;
  }
  if (!USERNAME_PATTERN.test(value)) {
    return 'Use only letters, numbers, - and _ (no spaces).';
  }
  return null;
};
