/**
 * The sign-up form's rules. The API checks the profile again
 * (music-atlas-api services/auth/complete-artist-signup.ts): keep the two in
 * step.
 */

/** Youngest age that can create an account (COPPA). */
export const MIN_SIGNUP_AGE = 13;
export const MAX_FULL_NAME_LENGTH = 100;
export const MAX_NICKNAME_LENGTH = 50;
export const EARLIEST_BIRTH_YEAR = 1900;

export type SignUpValues = {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  /** `YYYY-MM-DD`, or empty. */
  birthDate: string;
  nickname: string;
};

export type SignUpField = keyof SignUpValues;

/** Field order on the page: the first one with a problem gets the focus. */
export const SIGN_UP_FIELDS: readonly SignUpField[] = [
  'email',
  'password',
  'confirmPassword',
  'fullName',
  'birthDate',
  'nickname',
];

export type SignUpProblems = Partial<Record<SignUpField, string>>;

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Trimmed, with runs of whitespace as one space. */
export const normalizeName = (value: string): string =>
  value.trim().replace(/\s+/g, ' ');

/** The first word of a full name. */
export const firstName = (fullName: string): string =>
  normalizeName(fullName).split(' ')[0] ?? '';

/** The nickname to save: the one given, or else the first name. */
export const signUpNickname = (nickname: string, fullName: string): string =>
  normalizeName(nickname) || firstName(fullName).slice(0, MAX_NICKNAME_LENGTH);

const pad = (value: number) => String(value).padStart(2, '0');

/** A local calendar date as `YYYY-MM-DD`. */
export const toIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** `YYYY-MM-DD` as local midnight, or null when it isn't a real date. */
export const parseIsoDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
};

/** Whole years from `birthDate` to `today` (local calendar dates). */
export const ageOn = (birthDate: Date, today: Date): number => {
  const age = today.getFullYear() - birthDate.getFullYear();
  const beforeBirthday =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());
  return beforeBirthday ? age - 1 : age;
};

/** What's wrong with a birthday, or null when it's fine. */
export const birthdayProblem = (
  value: string,
  today = new Date(),
): string | null => {
  if (!value) return 'Choose your birthday.';
  const date = parseIsoDate(value);
  if (!date || date.getFullYear() < EARLIEST_BIRTH_YEAR) {
    return 'Choose a valid date.';
  }
  const age = ageOn(date, today);
  if (age < 0) return 'Your birthday can’t be in the future.';
  if (age < MIN_SIGNUP_AGE) {
    return `You must be at least ${MIN_SIGNUP_AGE} years old to create an account.`;
  }
  return null;
};

/** Every problem with the form, by field. Empty when it can be sent. */
export const signUpProblems = (
  values: SignUpValues,
  today = new Date(),
): SignUpProblems => {
  const problems: SignUpProblems = {};
  const email = values.email.trim();
  const fullName = normalizeName(values.fullName);

  if (!email) problems.email = 'Enter your email.';
  else if (!EMAIL_PATTERN.test(email)) {
    problems.email = 'Enter a valid email address.';
  }

  if (!values.password) problems.password = 'Choose a password.';

  if (!values.confirmPassword) {
    problems.confirmPassword = 'Enter your password again.';
  } else if (values.password && values.confirmPassword !== values.password) {
    problems.confirmPassword = 'Passwords don’t match.';
  }

  if (!fullName) problems.fullName = 'Enter your full name.';
  else if (fullName.length > MAX_FULL_NAME_LENGTH) {
    problems.fullName = `Use at most ${MAX_FULL_NAME_LENGTH} characters.`;
  }

  const birthday = birthdayProblem(values.birthDate, today);
  if (birthday) problems.birthDate = birthday;

  if (normalizeName(values.nickname).length > MAX_NICKNAME_LENGTH) {
    problems.nickname = `Use at most ${MAX_NICKNAME_LENGTH} characters.`;
  }

  return problems;
};
