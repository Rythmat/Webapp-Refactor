import { APP_ORIGIN, isMarketingHost } from '@/constants/hosts';
import { AuthRoutes } from '@/constants/routes';
import type { TicketAttempt } from './passwordLogin';
import type { PendingSignupProfile } from './passwordSignup';
import {
  readPendingStudentSignup,
  type PendingStudentSignup,
} from './studentSignup';

/**
 * Carries a sign-in started on the marketing host (musicatlas.io) over to the
 * app host, where sign-in state lives (see constants/hosts.ts).
 *
 * The homepage's Login and Join for Free popups (AuthDialog) run the same
 * forms as /auth/sign-in and /auth/sign-up, and everything up to Auth0's
 * redirect works from musicatlas.io: Auth0 checks the password, or creates
 * the account, straight from the popup, and a wrong password stays in it.
 * The redirect itself can't start there, since its PKCE transaction, the
 * callback and the token cache all belong to app.musicatlas.io. So once the
 * popup is ready to redirect, the visitor goes to
 * `app.musicatlas.io/auth/sign-in#sign_in=<json>&t=<ms>`, and the sign-in
 * page there starts the same redirect (AuthContext.continueSignInHandoff),
 * taking over what the popup's tab was holding for it: the ticket sign-in
 * it's finishing and a sign-up's profile (or a student sign-up's class code
 * and username).
 *
 * Handled like the One Tap hint (hintHandoff.ts): the payload rides in the
 * fragment, so it never reaches a server log or a Referer header, the page
 * strips it from history at once, and `t` makes it expire. Because it can
 * carry a login ticket and a sign-up profile, the page also takes it only
 * when the visitor came from the marketing host (`document.referrer`): a
 * link from anywhere else can't plant a profile on whoever signs in next.
 */

/** What `loginWithRedirect` is asked for (AuthContext.startAuthLogin). */
export type AuthRedirectParams = {
  screen_hint?: 'signup' | 'login';
  connection?: 'google-oauth2' | 'apple';
  login_hint?: string;
  /** From /co/authenticate: Auth0 signs in without its page. */
  login_ticket?: string;
  /** The database connection the ticket's credentials were checked in. */
  realm?: string;
};

export type SignInHandoff = {
  params: AuthRedirectParams;
  /** Where the app goes once signed in: a path on the app host. */
  returnTo: string;
  /** The password sign-in a `login_ticket` belongs to (see markTicketAttempt). */
  attempt?: TicketAttempt;
  /** A sign-up's profile, saved once the new account is signed in. */
  signupProfile?: PendingSignupProfile;
  /** A student sign-up's class code and username (see studentSignup.ts). */
  studentSignup?: PendingStudentSignup;
};

const HANDOFF_PARAM = 'sign_in';
const TIME_PARAM = 't';

/** How long a handoff link stays live. */
export const SIGN_IN_HANDOFF_MAX_AGE_MS = 120_000;
/** Tolerance for a `t` slightly in the future (same browser, so tiny). */
const FUTURE_SKEW_MS = 5_000;
/** Far more than any real payload; anything longer isn't ours. */
const MAX_PAYLOAD_LENGTH = 8_192;

const paramsOf = (hash: string) => new URLSearchParams(hash.replace(/^#/, ''));

/** The app host's sign-in URL that finishes `handoff`. */
export const buildSignInHandoffUrl = (
  handoff: SignInHandoff,
  now = Date.now(),
  appOrigin = APP_ORIGIN,
) => {
  const params = new URLSearchParams({
    [HANDOFF_PARAM]: JSON.stringify(handoff),
    [TIME_PARAM]: String(now),
  });
  return `${appOrigin}${AuthRoutes.signIn()}#${params.toString()}`;
};

/** Whether the fragment carries a handoff at all (fresh or not). */
export const hasSignInHandoff = (hash: string) =>
  paramsOf(hash).has(HANDOFF_PARAM);

/** The fragment without the handoff (any other params kept), `''` when nothing is left. */
export const stripSignInHandoff = (hash: string) => {
  const params = paramsOf(hash);
  params.delete(HANDOFF_PARAM);
  params.delete(TIME_PARAM);
  const rest = params.toString();
  return rest ? `#${rest}` : '';
};

// ── Reading it back ─────────────────────────────────────────────────────────

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/** A non-empty string no longer than `max`, without whitespace when `token`. */
const text = (value: unknown, max: number, token = false) =>
  typeof value === 'string' &&
  value.length > 0 &&
  value.length <= max &&
  (!token || !/\s/.test(value))
    ? value
    : undefined;

/** A path on this host: `/…`, never `//host` or `/\host`. */
const appPath = (value: unknown) =>
  typeof value === 'string' &&
  /^\/(?![/\\])/.test(value) &&
  value.length <= 2048
    ? value
    : undefined;

const readParams = (value: unknown): AuthRedirectParams | null => {
  const raw = asRecord(value);
  if (!raw) return null;
  const params: AuthRedirectParams = {};
  if (raw.screen_hint !== undefined) {
    if (raw.screen_hint !== 'signup' && raw.screen_hint !== 'login') {
      return null;
    }
    params.screen_hint = raw.screen_hint;
  }
  if (raw.connection !== undefined) {
    if (raw.connection !== 'google-oauth2' && raw.connection !== 'apple') {
      return null;
    }
    params.connection = raw.connection;
  }
  for (const [key, max, token] of [
    ['login_hint', 254, false],
    ['login_ticket', 2048, true],
    ['realm', 128, true],
  ] as const) {
    if (raw[key] === undefined) continue;
    const value = text(raw[key], max, token);
    if (!value) return null;
    params[key] = value;
  }
  return params;
};

const readAttempt = (value: unknown): TicketAttempt | null => {
  const raw = asRecord(value);
  const email = text(raw?.email, 254);
  const returnTo = appPath(raw?.returnTo);
  return email && returnTo ? { email, returnTo } : null;
};

const readProfile = (value: unknown): PendingSignupProfile | null => {
  const raw = asRecord(value);
  const email = text(raw?.email, 254);
  // The API checks these properly; here they only have to be plausible.
  const fullName = text(raw?.fullName, 200);
  const nickname = text(raw?.nickname, 200);
  const birthDate =
    typeof raw?.birthDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(raw.birthDate)
      ? raw.birthDate
      : undefined;
  return email && fullName && nickname && birthDate
    ? { email, fullName, nickname, birthDate }
    : null;
};

/** Whether `referrer` is a page on the marketing host. */
const fromMarketingHost = (referrer: string) => {
  try {
    const url = new URL(referrer);
    return url.protocol === 'https:' && isMarketingHost(url.hostname);
  } catch {
    return false;
  }
};

/**
 * The handoff in `hash`, if it's fresh, well formed and came from the
 * marketing host; otherwise null.
 */
export const readSignInHandoff = (
  hash: string,
  {
    now = Date.now(),
    referrer = typeof document === 'undefined' ? '' : document.referrer,
  }: { now?: number; referrer?: string } = {},
): SignInHandoff | null => {
  if (!fromMarketingHost(referrer)) return null;

  const fragment = paramsOf(hash);
  const encoded = fragment.get(HANDOFF_PARAM);
  const sentAt = Number(fragment.get(TIME_PARAM) ?? NaN);
  if (!encoded || encoded.length > MAX_PAYLOAD_LENGTH) return null;
  if (!Number.isFinite(sentAt)) return null;
  const age = now - sentAt;
  if (age > SIGN_IN_HANDOFF_MAX_AGE_MS || age < -FUTURE_SKEW_MS) return null;

  let raw: Record<string, unknown> | null;
  try {
    raw = asRecord(JSON.parse(encoded));
  } catch {
    return null;
  }
  if (!raw) return null;

  const params = readParams(raw.params);
  const returnTo = appPath(raw.returnTo);
  if (!params || !returnTo) return null;
  const handoff: SignInHandoff = { params, returnTo };

  if (raw.attempt !== undefined) {
    const attempt = readAttempt(raw.attempt);
    if (!attempt) return null;
    handoff.attempt = attempt;
  }
  // A ticket is only ever sent with its attempt (the fallback needs the email).
  if (params.login_ticket && !handoff.attempt) return null;

  if (raw.signupProfile !== undefined) {
    const profile = readProfile(raw.signupProfile);
    if (!profile) return null;
    handoff.signupProfile = profile;
  }

  if (raw.studentSignup !== undefined) {
    const studentSignup = readPendingStudentSignup(raw.studentSignup);
    if (!studentSignup) return null;
    handoff.studentSignup = studentSignup;
  }
  return handoff;
};
