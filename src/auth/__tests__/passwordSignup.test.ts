// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearPendingSignupProfile,
  createDatabaseAccount,
  peekPendingSignupProfile,
  savePendingSignupProfile,
} from '../passwordSignup';

/**
 * Sign-up from our own form: Auth0's /dbconnections/signup creates the
 * account, its refusals become messages the user can act on, and the profile
 * waits in the tab until the new account is signed in.
 */

const ARGS = {
  domain: 'tenant.us.auth0.com',
  clientId: 'client-1',
  connection: 'Username-Password-Authentication',
  email: 'ada@example.com',
  password: 'correct horse',
};

const PROFILE = {
  email: 'ada@example.com',
  fullName: 'Ada Lovelace',
  nickname: 'Ada',
  birthDate: '2000-03-04',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  sessionStorage.clear();
  fetchMock = vi.fn(async () =>
    json(200, { _id: 'abc', email: ARGS.email, email_verified: false }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createDatabaseAccount', () => {
  it('posts the email and password to Auth0’s sign-up endpoint only', async () => {
    await expect(createDatabaseAccount(ARGS)).resolves.toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://tenant.us.auth0.com/dbconnections/signup');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      client_id: 'client-1',
      connection: 'Username-Password-Authentication',
      email: 'ada@example.com',
      password: 'correct horse',
    });
  });

  it('lists the password policy when the password is too weak', async () => {
    fetchMock.mockResolvedValueOnce(
      json(400, {
        name: 'PasswordStrengthError',
        code: 'invalid_password',
        message: 'Password is too weak',
        policy:
          '* At least 8 characters in length\n* Contain at least 3 of the following 4 types of characters:\n * lower case letters (a-z)\n * numbers (i.e. 0-9)',
      }),
    );
    const result = await createDatabaseAccount(ARGS);
    expect(result).toEqual({
      ok: false,
      reason: 'rejected',
      message:
        'That password isn’t strong enough. It needs:\n' +
        '• At least 8 characters in length\n' +
        '• Contain at least 3 of the following 4 types of characters:\n' +
        '    – lower case letters (a-z)\n' +
        '    – numbers (i.e. 0-9)',
    });
  });

  it('points an email Auth0 already holds to logging in', async () => {
    fetchMock.mockResolvedValueOnce(
      json(400, { code: 'invalid_signup', description: 'Invalid sign up' }),
    );
    await expect(createDatabaseAccount(ARGS)).resolves.toEqual({
      ok: false,
      reason: 'rejected',
      message: expect.stringMatching(/log in instead/),
      // Student sign-up reads this to try the password on the account.
      accountExists: true,
    });
  });

  it('calls anything else unavailable, for Auth0’s page to handle', async () => {
    fetchMock.mockResolvedValueOnce(
      json(403, {
        code: 'operation_not_allowed',
        description: 'Signups are not allowed.',
      }),
    );
    await expect(createDatabaseAccount(ARGS)).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: '403 operation_not_allowed: Signups are not allowed.',
    });

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(createDatabaseAccount(ARGS)).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: 'network error',
    });
  });
});

describe('the pending profile', () => {
  it('is kept for this tab until cleared', () => {
    savePendingSignupProfile(PROFILE, 1_000);
    expect(peekPendingSignupProfile(2_000)).toEqual(PROFILE);
    clearPendingSignupProfile();
    expect(peekPendingSignupProfile(2_000)).toBeNull();
  });

  it('expires after half an hour', () => {
    savePendingSignupProfile(PROFILE, 0);
    expect(peekPendingSignupProfile(30 * 60_000)).toEqual(PROFILE);
    expect(peekPendingSignupProfile(30 * 60_000 + 1)).toBeNull();
  });

  it('ignores anything malformed', () => {
    sessionStorage.setItem('musicAtlas:pendingSignupProfile', '{"email":1}');
    expect(peekPendingSignupProfile()).toBeNull();
    sessionStorage.setItem('musicAtlas:pendingSignupProfile', 'not json');
    expect(peekPendingSignupProfile()).toBeNull();
  });
});
