import { authOrigin } from './passwordLogin';

/**
 * Sign-up from our own form (`/auth/sign-up`).
 *
 * The email and password go to Auth0's public sign-up endpoint
 * (`/dbconnections/signup`, the one auth0.js and Lock use), which creates the
 * account in the database connection, so the password never reaches our API.
 * The form then signs in exactly as the sign-in form does (passwordLogin.ts).
 *
 * What Auth0 isn't given (full name, nickname, birthday) waits in this tab's
 * sessionStorage across Auth0's redirect; AuthContext sends it to the API's
 * `/auth/complete-signup/artist` once the new account is signed in. See
 * docs/auth-password-sign-in.md.
 */

const REQUEST_TIMEOUT_MS = 15_000;

export type CreateAccountResult =
  | { ok: true }
  /**
   * Auth0 turned the sign-up down for a reason the user can fix here.
   * `accountExists`: because it already holds an account for the address
   * (the student sign-up then tries the password on it, see
   * AuthContext.signUpAsClassStudent).
   */
  | { ok: false; reason: 'rejected'; message: string; accountExists?: true }
  /**
   * Our form can't sign up here (the origin isn't allowed, sign-ups are off,
   * the network, anything unexpected): Auth0's page may still.
   */
  | { ok: false; reason: 'unavailable'; detail: string };

const ACCOUNT_EXISTS =
  'We couldn’t create an account with that email. If you already have one, log in instead.';

/**
 * Auth0's answers for an address it already holds (`invalid_signup` is the
 * vague one it uses so as not to confirm which emails have accounts).
 */
const ACCOUNT_EXISTS_CODES = new Set([
  'user_exists',
  'username_exists',
  'invalid_signup',
]);

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/**
 * Auth0's password policy as a list, from the `policy` text it sends with a
 * PasswordStrengthError ("* At least 8 characters in length\n* Contain …\n
 *  * lower case letters (a-z)…"): nested items stay indented.
 */
const policyList = (body: Record<string, unknown>): string | null => {
  const policy = typeof body.policy === 'string' ? body.policy : '';
  const lines = policy
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const text = line.trim().replace(/^\*\s*/, '');
      return /^\s+\*/.test(line) ? `    – ${text}` : `• ${text}`;
    });
  return lines.length > 0 ? lines.join('\n') : null;
};

/** What to tell the user for the sign-up errors they can act on. */
const rejectionMessage = (
  code: string,
  body: Record<string, unknown>,
  status: number,
): string | null => {
  switch (code) {
    case 'invalid_password':
    case 'password_strength_error': {
      const list = policyList(body);
      return list
        ? `That password isn’t strong enough. It needs:\n${list}`
        : 'That password isn’t strong enough. Try a longer one with a mix of letters, numbers and symbols.';
    }
    case 'password_dictionary_error':
      return 'That password is too common. Choose a different one.';
    case 'password_no_user_info_error':
      return 'Your password can’t contain your name or email.';
    case 'password_leaked':
      return 'That password appeared in a data breach on another site. Choose a different one.';
    // `invalid_signup` is Auth0's answer for an email it already holds (vague
    // on purpose, so it doesn't confirm which emails have accounts).
    case 'user_exists':
    case 'username_exists':
    case 'invalid_signup':
      return ACCOUNT_EXISTS;
    case 'too_many_attempts':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return status === 429
        ? 'Too many attempts. Please wait a moment and try again.'
        : null;
  }
};

/** Creates the account in Auth0's database connection. */
export const createDatabaseAccount = async ({
  domain,
  clientId,
  connection,
  email,
  password,
}: {
  domain: string;
  clientId: string;
  connection: string;
  email: string;
  password: string;
}): Promise<CreateAccountResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    let response: Response;
    try {
      response = await fetch(`${authOrigin(domain)}/dbconnections/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          connection,
          email,
          password,
        }),
        signal: controller.signal,
      });
    } catch {
      // CORS refusals (origin not allowed) land here too.
      return {
        ok: false,
        reason: 'unavailable',
        detail: controller.signal.aborted ? 'timed out' : 'network error',
      };
    }

    if (response.ok) return { ok: true };

    const body = asRecord(await response.json().catch(() => null)) ?? {};
    const code =
      typeof body.code === 'string'
        ? body.code
        : typeof body.error === 'string'
          ? body.error
          : '';
    const message = rejectionMessage(code, body, response.status);
    if (message) {
      return ACCOUNT_EXISTS_CODES.has(code)
        ? { ok: false, reason: 'rejected', message, accountExists: true }
        : { ok: false, reason: 'rejected', message };
    }

    const description =
      typeof body.description === 'string'
        ? body.description
        : typeof body.message === 'string'
          ? body.message
          : '';
    return {
      ok: false,
      reason: 'unavailable',
      detail: `${response.status} ${code || 'error'}${
        description ? `: ${description}` : ''
      }`,
    };
  } finally {
    clearTimeout(timer);
  }
};

// ── The profile, across Auth0's redirect ────────────────────────────────────

/** Sent to `/auth/complete-signup/artist` once the account is signed in. */
export type PendingSignupProfile = {
  email: string;
  fullName: string;
  /** Already defaulted to the first name when the user left it empty. */
  nickname: string;
  /** `YYYY-MM-DD`. */
  birthDate: string;
};

/** This tab's sign-up waiting for its profile to be saved (sessionStorage). */
const PENDING_KEY = 'musicAtlas:pendingSignupProfile';
/** Long enough to finish signing in on Auth0's page, if it comes to that. */
const PENDING_TTL_MS = 30 * 60_000;

export const savePendingSignupProfile = (
  profile: PendingSignupProfile,
  now = Date.now(),
) => {
  try {
    sessionStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ ...profile, at: now }),
    );
  } catch {
    // Storage full or off: the account just starts without these details.
  }
};

export const clearPendingSignupProfile = () => {
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // As above.
  }
};

/** The profile this tab's sign-up left to save, if recent. */
export const peekPendingSignupProfile = (
  now = Date.now(),
): PendingSignupProfile | null => {
  let value: Record<string, unknown> | null;
  try {
    value = asRecord(JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? 'null'));
  } catch {
    return null;
  }
  if (
    !value ||
    typeof value.email !== 'string' ||
    typeof value.fullName !== 'string' ||
    typeof value.nickname !== 'string' ||
    typeof value.birthDate !== 'string' ||
    typeof value.at !== 'number' ||
    now - value.at > PENDING_TTL_MS ||
    now < value.at
  ) {
    return null;
  }
  return {
    email: value.email,
    fullName: value.fullName,
    nickname: value.nickname,
    birthDate: value.birthDate,
  };
};
