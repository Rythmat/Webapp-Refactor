import SuperJSON from 'superjson';
import { readApiError } from './apiError';

/**
 * The student sign-up (`/auth/join/student`, "I am a student" on the sign-up
 * form): a class code, then a username and a password, nothing else.
 *
 * 1. The code is checked (`GET /classrooms/details/:code`): only a live one,
 *    which a teacher made on their class page in the last 10 minutes, lets
 *    the student go on.
 * 2. The code and username are checked together
 *    (`POST /auth/student-signup/check`), then the account is created in
 *    Auth0 from the page under the username's address (studentLogin.ts), so
 *    the password never reaches our API, and signed in like any password
 *    sign-in (passwordLogin.ts).
 * 3. The code and username wait in this tab's sessionStorage across Auth0's
 *    redirect; once the new account is signed in, AuthContext sends them to
 *    `/auth/complete-signup/student-username`, which makes it a student with
 *    that username and puts it in the class.
 *
 * Both API checks are public: there's no account yet. See
 * docs/auth-password-sign-in.md, "Student accounts".
 */

const REQUEST_TIMEOUT_MS = 15_000;

/** The class a live code belongs to, as the code step shows it. */
export type ClassCodeClassroom = {
  code: string;
  name: string;
  teacherName: string;
  year: number;
  description?: string | null;
};

export type ApiCheckResult<T> =
  | { ok: true; value: T }
  /** The API turned it down: `message` is for the student. */
  | { ok: false; status: number; message: string }
  /** The network, a timeout, an API that isn't there. */
  | { ok: false; status: 0; message: string };

const UNREACHABLE =
  'We couldn’t reach Music Atlas. Check your connection and try again.';

const request = async <T>(
  url: string,
  init: RequestInit,
  fallbackMessage: string,
): Promise<ApiCheckResult<T>> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    let response: Response;
    try {
      response = await fetch(url, { ...init, signal: controller.signal });
    } catch {
      return { ok: false, status: 0, message: UNREACHABLE };
    }
    if (response.ok) {
      try {
        return { ok: true, value: SuperJSON.parse<T>(await response.text()) };
      } catch {
        return { ok: false, status: 0, message: UNREACHABLE };
      }
    }
    return {
      ok: false,
      status: response.status,
      message:
        response.status >= 500
          ? fallbackMessage
          : ((await readApiError(response)) ?? fallbackMessage),
    };
  } finally {
    clearTimeout(timer);
  }
};

export const CLASS_CODE_LENGTH = 8;

export const INVALID_CLASS_CODE =
  'That code isn’t working. Codes only last 10 minutes, so ask your teacher for a new one.';

/** A class code as typed: capitals, letters and digits only. */
export const normalizeClassCode = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Step 1: the class a live code belongs to. */
export const lookUpClassCode = async (
  apiBase: string,
  code: string,
): Promise<ApiCheckResult<ClassCodeClassroom>> => {
  const result = await request<ClassCodeClassroom>(
    `${apiBase}/classrooms/details/${encodeURIComponent(code)}`,
    { method: 'GET' },
    'We couldn’t check that code. Please try again.',
  );
  // Every refusal here means the same to a student: not a code that works.
  return !result.ok && result.status === 404
    ? { ...result, message: INVALID_CLASS_CODE }
    : result;
};

/** Step 2: whether this code and username can make an account. */
export const checkStudentSignup = (
  apiBase: string,
  input: PendingStudentSignup,
) =>
  request<{ ok: true; username: string; classroomName: string }>(
    `${apiBase}/auth/student-signup/check`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
    'We couldn’t check that username. Please try again.',
  );

// ── The sign-up, across Auth0's redirect ────────────────────────────────────

/** Sent to `/auth/complete-signup/student-username` once signed in. */
export type PendingStudentSignup = {
  /** The class code, normalized. */
  code: string;
  username: string;
};

/** This tab's student sign-up waiting to be finished (sessionStorage). */
const PENDING_KEY = 'musicAtlas:pendingStudentSignup';
/** Long enough to finish signing in on Auth0's page, if it comes to that. */
const PENDING_TTL_MS = 30 * 60_000;

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/** Plausible enough to send (the API checks it properly). */
export const readPendingStudentSignup = (
  value: unknown,
): PendingStudentSignup | null => {
  const raw = asRecord(value);
  const code = typeof raw?.code === 'string' ? raw.code : '';
  const username = typeof raw?.username === 'string' ? raw.username : '';
  return /^[A-Z0-9]{8}$/.test(code) &&
    username.length > 0 &&
    username.length <= 64
    ? { code, username }
    : null;
};

export const savePendingStudentSignup = (
  signup: PendingStudentSignup,
  now = Date.now(),
) => {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ ...signup, at: now }));
  } catch {
    // Storage full or off: the account then signs in without its class, and
    // the student joins with the code from the app.
  }
};

export const clearPendingStudentSignup = () => {
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // As above.
  }
};

/** The student sign-up this tab left to finish, if recent. */
export const peekPendingStudentSignup = (
  now = Date.now(),
): PendingStudentSignup | null => {
  let value: Record<string, unknown> | null;
  try {
    value = asRecord(JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? 'null'));
  } catch {
    return null;
  }
  if (
    !value ||
    typeof value.at !== 'number' ||
    now - value.at > PENDING_TTL_MS ||
    now < value.at
  ) {
    return null;
  }
  return readPendingStudentSignup(value);
};
