import { SITE_ORIGIN } from '@/constants/hosts';
import type { LoginTicketResult } from '../passwordLogin';
import type { CreateAccountResult } from '../passwordSignup';

/**
 * The sign-in bridge: lets the homepage popup on musicatlas.io check a
 * password, or create an account, with Auth0 without musicatlas.io being one
 * of the Auth0 application's allowed origins.
 *
 * Auth0 only answers `/co/authenticate` and `/dbconnections/signup` from the
 * origins it lists (Allowed Web Origins / Allowed Origins (CORS)), which
 * include app.musicatlas.io but, as of December 2026, not musicatlas.io, and
 * the dashboard couldn't be changed. So the popup hands those two requests to
 * a hidden page on the app host (`/auth-bridge.html`, src/auth/authBridge/
 * frame.ts) in an iframe, which makes them from app.musicatlas.io and passes
 * Auth0's answer back. Everything after that (the login ticket's redirect)
 * is the usual handoff to the app host (src/auth/signInHandoff.ts).
 *
 * Messages are checked both ways: the page only answers its parent, and only
 * on the marketing host, and the popup only listens to the app host's
 * origin. Each request carries its own MessageChannel port for the answer.
 * Vercel also only lets the marketing host frame the page (vercel.json).
 */

/** The bridge page, on the app host. */
export const AUTH_BRIDGE_PATH = '/auth-bridge.html';

/** Tags our messages among anything else posted to the window. */
export const AUTH_BRIDGE_SOURCE = 'music-atlas-auth-bridge';

/** The pages allowed to use the bridge: the marketing host's. */
export const AUTH_BRIDGE_PARENT_ORIGINS: readonly string[] = [
  SITE_ORIGIN,
  'https://www.musicatlas.io',
];

export const isAuthBridgeParentOrigin = (origin: string) =>
  AUTH_BRIDGE_PARENT_ORIGINS.includes(origin);

export type AuthBridgeRequest = {
  /** `login`: a login ticket (requestLoginTicket); `signup`: a new account (createDatabaseAccount). */
  type: 'login' | 'signup';
  email: string;
  password: string;
};

/** The bridge page telling its parent it's listening. */
export const AUTH_BRIDGE_READY = {
  source: AUTH_BRIDGE_SOURCE,
  type: 'ready',
} as const;

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const text = (value: unknown, max: number) =>
  typeof value === 'string' && value.length > 0 && value.length <= max
    ? value
    : null;

export const isAuthBridgeReady = (data: unknown) => {
  const raw = asRecord(data);
  return raw?.source === AUTH_BRIDGE_SOURCE && raw.type === 'ready';
};

export const parseAuthBridgeRequest = (
  data: unknown,
): AuthBridgeRequest | null => {
  const raw = asRecord(data);
  if (raw?.source !== AUTH_BRIDGE_SOURCE) return null;
  if (raw.type !== 'login' && raw.type !== 'signup') return null;
  const email = text(raw.email, 254);
  const password = text(raw.password, 1024);
  return email && password ? { type: raw.type, email, password } : null;
};

/** The failure answers, shared by both requests. */
const readFailure = (
  raw: Record<string, unknown>,
):
  | { ok: false; reason: 'rejected'; message: string }
  | { ok: false; reason: 'unavailable'; detail: string }
  | null => {
  if (raw.ok !== false) return null;
  if (raw.reason === 'rejected' && typeof raw.message === 'string') {
    return { ok: false, reason: 'rejected', message: raw.message };
  }
  if (raw.reason === 'unavailable' && typeof raw.detail === 'string') {
    return { ok: false, reason: 'unavailable', detail: raw.detail };
  }
  return null;
};

export const parseLoginTicketAnswer = (
  data: unknown,
): LoginTicketResult | null => {
  const raw = asRecord(data);
  if (!raw) return null;
  if (raw.ok === true) {
    const ticket = text(raw.loginTicket, 2048);
    return ticket ? { ok: true, loginTicket: ticket } : null;
  }
  return readFailure(raw);
};

export const parseCreateAccountAnswer = (
  data: unknown,
): CreateAccountResult | null => {
  const raw = asRecord(data);
  if (!raw) return null;
  if (raw.ok === true) return { ok: true };
  const failure = readFailure(raw);
  return failure?.reason === 'rejected' && raw.accountExists === true
    ? { ...failure, accountExists: true }
    : failure;
};
