import { Env } from '@/constants/env';

/**
 * Email/password sign-in from our own form (Auth0 "cross-origin
 * authentication", the mechanism behind auth0.js and Lock).
 *
 * The credentials go to Auth0's `/co/authenticate`, which checks them against
 * the database connection and answers with a one-time login ticket. The ticket
 * then rides the usual `loginWithRedirect` (Authorization Code + PKCE) as
 * `login_ticket`, so Auth0 signs the user in without showing its page, and
 * /auth/callback, the tokens and the backend session are exactly as before.
 *
 * Auth0 ties the ticket to a cookie it sets during that cross-origin request.
 * Browsers that block third-party cookies (Safari, so every iOS browser;
 * Firefox; private windows) drop it unless Auth0 sits on a custom domain under
 * musicatlas.io, and Auth0 then can't finish. A browser where that happened is
 * remembered (per Auth0 domain, for a while) and sent to Auth0's own page with
 * the email filled in instead. See docs/auth-password-sign-in.md.
 */

/** Auth0's default database connection: where sign-ups on its page land. */
const DEFAULT_REALM = 'Username-Password-Authentication';
const PASSWORD_REALM_GRANT = 'http://auth0.com/oauth/grant-type/password-realm';
const REQUEST_TIMEOUT_MS = 15_000;

/** The Auth0 database connection to check passwords against. */
export const passwordRealm = (): string =>
  Env.get('VITE_AUTH0_DB_CONNECTION', { nullable: true }) || DEFAULT_REALM;

export type LoginTicketResult =
  | { ok: true; loginTicket: string }
  /** Auth0 checked the credentials and said no: show why, stay on the form. */
  | { ok: false; reason: 'rejected'; message: string }
  /**
   * Our form can't sign in here (cross-origin sign-in off for the app, an
   * unknown connection, the network, anything unexpected): Auth0's page can.
   */
  | { ok: false; reason: 'unavailable'; detail: string };

const WRONG_CREDENTIALS = 'Wrong email or password.';

/** What to tell the user for the errors they can act on from our form. */
const rejectionMessage = (
  error: string,
  description: string | undefined,
): string | null => {
  switch (error) {
    case 'access_denied':
    case 'invalid_user_password':
    case 'invalid_grant':
      return description || WRONG_CREDENTIALS;
    case 'blocked_user':
      return 'This account has been blocked. Please contact support.';
    case 'too_many_attempts':
      return (
        description || 'Too many sign-in attempts. Please try again later.'
      );
    case 'password_leaked':
      return 'This password appeared in a data breach on another site, so it’s been blocked. Use “Forgot password?” to set a new one.';
    default:
      return null;
  }
};

export const authOrigin = (domain: string) =>
  /^https?:\/\//.test(domain) ? domain : `https://${domain}`;

/** Checks the credentials with Auth0 and returns a login ticket for them. */
export const requestLoginTicket = async ({
  domain,
  clientId,
  realm,
  email,
  password,
}: {
  domain: string;
  clientId: string;
  realm: string;
  email: string;
  password: string;
}): Promise<LoginTicketResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    let response: Response;
    try {
      response = await fetch(`${authOrigin(domain)}/co/authenticate`, {
        method: 'POST',
        // Auth0 sets the cookie that binds the ticket to this browser here.
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          credential_type: PASSWORD_REALM_GRANT,
          realm,
          username: email,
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

    const body = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (response.ok) {
      const ticket = body?.login_ticket;
      return typeof ticket === 'string' && ticket
        ? { ok: true, loginTicket: ticket }
        : { ok: false, reason: 'unavailable', detail: 'no login ticket' };
    }

    const error = typeof body?.error === 'string' ? body.error : '';
    const description =
      typeof body?.error_description === 'string'
        ? body.error_description.trim() || undefined
        : undefined;
    const message = rejectionMessage(error, description);
    return message
      ? { ok: false, reason: 'rejected', message }
      : {
          ok: false,
          reason: 'unavailable',
          detail: `${response.status} ${error || 'error'}${
            description ? `: ${description}` : ''
          }`,
        };
  } finally {
    clearTimeout(timer);
  }
};

// ── Browsers that can't finish a ticket sign-in ─────────────────────────────

/** The ticket sign-in this tab is on its way to finish (sessionStorage). */
const ATTEMPT_KEY = 'musicAtlas:passwordTicketAttempt';
/** An attempt older than this was abandoned, not lost. */
const ATTEMPT_TTL_MS = 10 * 60_000;
/** Where ticket sign-ins didn't finish in this browser (localStorage). */
const UNSUPPORTED_KEY = 'musicAtlas:passwordTicketUnsupported';
/** Retried after this, in case the browser or the Auth0 setup changed. */
const UNSUPPORTED_TTL_MS = 30 * 24 * 60 * 60_000;

export type TicketAttempt = { email: string; returnTo: string };

const readJson = (storage: Storage, key: string): unknown => {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeJson = (storage: Storage, key: string, value: unknown) => {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or off: the fallback just won't be remembered.
  }
};

const remove = (storage: Storage, key: string) => {
  try {
    storage.removeItem(key);
  } catch {
    // As above.
  }
};

/** Called just before the browser leaves for Auth0 with a ticket. */
export const markTicketAttempt = (attempt: TicketAttempt, now = Date.now()) =>
  writeJson(sessionStorage, ATTEMPT_KEY, { ...attempt, at: now });

/** The sign-in finished: nothing to recover. */
export const clearTicketAttempt = () => remove(sessionStorage, ATTEMPT_KEY);

/**
 * The ticket sign-in this tab started and hasn't finished, if recent. Only
 * reads (safe during render); see takeTicketAttempt.
 */
export const peekTicketAttempt = (now = Date.now()): TicketAttempt | null => {
  const value = readJson(sessionStorage, ATTEMPT_KEY) as Partial<
    TicketAttempt & { at: number }
  > | null;
  if (
    !value ||
    typeof value.email !== 'string' ||
    typeof value.returnTo !== 'string' ||
    typeof value.at !== 'number' ||
    now - value.at > ATTEMPT_TTL_MS ||
    now < value.at
  ) {
    return null;
  }
  return { email: value.email, returnTo: value.returnTo };
};

/** peekTicketAttempt, then forgets it. */
export const takeTicketAttempt = (now = Date.now()): TicketAttempt | null => {
  const attempt = peekTicketAttempt(now);
  clearTicketAttempt();
  return attempt;
};

/** A ticket sign-in against `domain` didn't finish in this browser. */
export const rememberTicketsUnsupported = (domain: string, now = Date.now()) =>
  writeJson(localStorage, UNSUPPORTED_KEY, { domain, at: now });

/** Whether to skip our form's ticket sign-in and use Auth0's page. */
export const ticketsUnsupported = (
  domain: string,
  now = Date.now(),
): boolean => {
  const value = readJson(localStorage, UNSUPPORTED_KEY) as {
    domain?: unknown;
    at?: unknown;
  } | null;
  return (
    value?.domain === domain &&
    typeof value.at === 'number' &&
    now - value.at < UNSUPPORTED_TTL_MS
  );
};
