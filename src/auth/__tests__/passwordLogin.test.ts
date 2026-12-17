// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearTicketAttempt,
  markTicketAttempt,
  passwordRealm,
  peekTicketAttempt,
  rememberTicketsUnsupported,
  requestLoginTicket,
  takeTicketAttempt,
  ticketsUnsupported,
} from '../passwordLogin';

/**
 * Email/password sign-in from our own form: Auth0's /co/authenticate turns
 * the credentials into a login ticket, and a browser where a ticket sign-in
 * didn't finish is remembered so it goes to Auth0's page instead.
 */

const env = vi.hoisted(() => ({ connection: undefined as string | undefined }));
vi.mock('@/constants/env', () => ({
  Env: {
    get: (key: string) =>
      key === 'VITE_AUTH0_DB_CONNECTION' ? env.connection : 'value',
  },
}));

const ARGS = {
  domain: 'tenant.us.auth0.com',
  clientId: 'client-1',
  realm: 'Username-Password-Authentication',
  email: 'ada@example.com',
  password: 'correct horse',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  env.connection = undefined;
  sessionStorage.clear();
  localStorage.clear();
  fetchMock = vi.fn(async () => json(200, { login_ticket: 'ticket-1' }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('passwordRealm', () => {
  it('is Auth0’s default database connection unless configured', () => {
    expect(passwordRealm()).toBe('Username-Password-Authentication');
    env.connection = 'Students-DB';
    expect(passwordRealm()).toBe('Students-DB');
  });
});

describe('requestLoginTicket', () => {
  it('posts the credentials to /co/authenticate with cookies and returns the ticket', async () => {
    await expect(requestLoginTicket(ARGS)).resolves.toEqual({
      ok: true,
      loginTicket: 'ticket-1',
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://tenant.us.auth0.com/co/authenticate');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body as string)).toEqual({
      client_id: 'client-1',
      credential_type: 'http://auth0.com/oauth/grant-type/password-realm',
      realm: 'Username-Password-Authentication',
      username: 'ada@example.com',
      password: 'correct horse',
    });
  });

  it('keeps a domain that already has a scheme', async () => {
    await requestLoginTicket({ ...ARGS, domain: 'https://login.example.com' });
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://login.example.com/co/authenticate',
    );
  });

  it('turns down wrong credentials with Auth0’s message', async () => {
    fetchMock.mockResolvedValueOnce(
      json(403, {
        error: 'access_denied',
        error_description: 'Wrong email or password.',
      }),
    );
    await expect(requestLoginTicket(ARGS)).resolves.toEqual({
      ok: false,
      reason: 'rejected',
      message: 'Wrong email or password.',
    });
  });

  it('says so plainly for a blocked account', async () => {
    fetchMock.mockResolvedValueOnce(
      json(403, { error: 'blocked_user', error_description: 'Blocked user' }),
    );
    await expect(requestLoginTicket(ARGS)).resolves.toMatchObject({
      reason: 'rejected',
      message: 'This account has been blocked. Please contact support.',
    });
  });

  it('is unavailable when cross-origin sign-in is off for the app', async () => {
    fetchMock.mockResolvedValueOnce(
      json(401, {
        error: 'unauthorized_client',
        error_description: 'Cross origin login not allowed.',
      }),
    );
    await expect(requestLoginTicket(ARGS)).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: '401 unauthorized_client: Cross origin login not allowed.',
    });
  });

  it('is unavailable when the request fails (network, CORS)', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(requestLoginTicket(ARGS)).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: 'network error',
    });
  });

  it('is unavailable when a success carries no ticket', async () => {
    fetchMock.mockResolvedValueOnce(json(200, {}));
    await expect(requestLoginTicket(ARGS)).resolves.toMatchObject({
      reason: 'unavailable',
    });
  });
});

describe('ticket attempts', () => {
  const attempt = { email: 'ada@example.com', returnTo: '/studio' };

  it('peeks without forgetting, and takes once', () => {
    markTicketAttempt(attempt, 1_000);
    expect(peekTicketAttempt(2_000)).toEqual(attempt);
    expect(takeTicketAttempt(2_000)).toEqual(attempt);
    expect(takeTicketAttempt(2_000)).toBeNull();
  });

  it('ignores an attempt abandoned long ago', () => {
    markTicketAttempt(attempt, 0);
    expect(peekTicketAttempt(11 * 60_000)).toBeNull();
  });

  it('is gone once the sign-in finished', () => {
    markTicketAttempt(attempt);
    clearTicketAttempt();
    expect(peekTicketAttempt()).toBeNull();
  });
});

describe('browsers that can’t finish a ticket sign-in', () => {
  const DAY = 24 * 60 * 60_000;

  it('are remembered per Auth0 domain, for a while', () => {
    expect(ticketsUnsupported('tenant.us.auth0.com')).toBe(false);
    rememberTicketsUnsupported('tenant.us.auth0.com', 0);
    expect(ticketsUnsupported('tenant.us.auth0.com', DAY)).toBe(true);
    // A custom domain gets a fresh try.
    expect(ticketsUnsupported('login.musicatlas.io', DAY)).toBe(false);
    expect(ticketsUnsupported('tenant.us.auth0.com', 31 * DAY)).toBe(false);
  });
});
