// @vitest-environment jsdom
/**
 * The student sign-up (src/auth/studentSignup.ts): with the class code
 * checked, the API checks the username, Auth0 creates the account from the
 * page under the username's address, and the tab signs straight in. Once the
 * new account is signed in, the code and username go to the API, which makes
 * it a student in the class, and the app opens the class.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import SuperJSON from 'superjson';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  peekPendingStudentSignup,
  savePendingStudentSignup,
} from '@/auth/studentSignup';
import { AuthContext, AuthContextProvider } from '../AuthContext';
import type { AuthContextValue, ClassStudentSignUpResult } from '../types';

const auth0 = vi.hoisted(() => ({
  isAuthenticated: false,
  loginWithRedirect: vi.fn(async () => {}),
}));

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isAuthenticated: auth0.isAuthenticated,
    isLoading: false,
    error: undefined,
    getAccessTokenSilently: async () => 'token-a',
    loginWithRedirect: auth0.loginWithRedirect,
    logout: async () => {},
  }),
}));

const me = vi.hoisted(() => ({
  value: null as Record<string, unknown> | null,
}));

vi.mock('../../MusicAtlasContext/api', () => ({
  useGlobalMusicAtlas: () => ({ auth: { getAuthMe: async () => me.value } }),
}));

vi.mock('@/auth/devBypass', () => ({
  DEV_AUTH_BYPASS: false,
  DEV_BYPASS_AUTH_DATA: null,
}));

vi.mock('@/auth/session-sse', () => ({
  connectSessionSSE: () => () => {},
}));

vi.mock('@/audio/AudioEngine', () => ({
  audioEngine: { playAudioClip: () => {}, registerAudioClips: () => {} },
}));

vi.mock('@/hooks/data/subscription/useMySubscription', () => ({
  SUBSCRIPTION_QUERY_KEY: ['subscription', 'status'],
  fetchSubscriptionStatus: async () => null,
}));

vi.mock('@/constants/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/constants/env')>();
  class Env extends actual.Env {
    static override get(key: string, options?: { nullable?: boolean }) {
      if (key === 'VITE_AUTH0_DOMAIN') return 'tenant.us.auth0.com';
      if (key === 'VITE_AUTH0_CLIENT_ID') return 'client-1';
      if (options?.nullable) return '';
      return 'value';
    }
  }
  return { ...actual, Env };
});

const showError = vi.hoisted(() => vi.fn());
vi.mock('@/util/toast', () => ({ showError }));

let ctx: AuthContextValue | null = null;
let pathname = '';

function Capture() {
  ctx = useContext(AuthContext);
  pathname = useLocation().pathname;
  return null;
}

const renderProvider = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/auth/join/student']}>
        <AuthContextProvider>
          <Capture />
        </AuthContextProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const superjson = (status: number, body: unknown) =>
  new Response(SuperJSON.stringify(body), { status });

const INPUT = { code: 'ABCD2345', username: 'Ada', password: 'correct horse' };
const ADDRESS = 'ada@students.musicatlas.io';

let fetchMock: ReturnType<typeof vi.fn>;

/** The API and Auth0 as a sign-up that works finds them; tests override. */
const answers: Record<string, () => Response> = {};
const answer = (path: string, response: () => Response) => {
  answers[path] = response;
};

const signUp = async () => {
  let result: ClassStudentSignUpResult | undefined;
  await act(async () => {
    result = await ctx!.signUpAsClassStudent(INPUT);
  });
  return result;
};

const callTo = (path: string) =>
  fetchMock.mock.calls.find(([url]) => String(url).endsWith(path)) as
    | [string, RequestInit]
    | undefined;

beforeEach(() => {
  ctx = null;
  pathname = '';
  me.value = null;
  auth0.isAuthenticated = false;
  auth0.loginWithRedirect.mockClear();
  showError.mockClear();
  sessionStorage.clear();
  localStorage.clear();
  for (const key of Object.keys(answers)) delete answers[key];
  answer('/auth/student-signup/check', () =>
    superjson(200, { ok: true, username: 'Ada', classroomName: 'Year 9' }),
  );
  answer('/dbconnections/signup', () =>
    json(200, { _id: 'abc', email: ADDRESS }),
  );
  answer('/co/authenticate', () => json(200, { login_ticket: 'ticket-1' }));
  fetchMock = vi.fn(async (url: string) => {
    const path = Object.keys(answers).find((key) => url.endsWith(key));
    return path ? answers[path]() : json(500, {});
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('signUpAsClassStudent', () => {
  it('checks the username, creates the account under its address and signs in', async () => {
    renderProvider();
    await expect(signUp()).resolves.toEqual({ status: 'redirecting' });

    const [, check] = callTo('/auth/student-signup/check')!;
    // The password never goes to our API.
    expect(JSON.parse(check.body as string)).toEqual({
      code: 'ABCD2345',
      username: 'Ada',
    });
    const [, created] = callTo('/dbconnections/signup')!;
    expect(JSON.parse(created.body as string)).toMatchObject({
      email: ADDRESS,
      password: 'correct horse',
    });
    const [, ticket] = callTo('/co/authenticate')!;
    expect(JSON.parse(ticket.body as string)).toMatchObject({
      username: ADDRESS,
    });
    expect(auth0.loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/classrooms' },
      authorizationParams: {
        login_ticket: 'ticket-1',
        realm: 'Username-Password-Authentication',
      },
    });
    expect(peekPendingStudentSignup()).toEqual({
      code: 'ABCD2345',
      username: 'Ada',
    });
  });

  it('goes back to the code step when the code stopped working', async () => {
    answer('/auth/student-signup/check', () =>
      json(404, { error: 'That code isn’t working.' }),
    );
    renderProvider();
    await expect(signUp()).resolves.toEqual({
      status: 'rejected',
      message: 'That code isn’t working.',
      step: 'code',
    });
    expect(callTo('/dbconnections/signup')).toBeUndefined();
  });

  it('says a username is taken before Auth0 is asked', async () => {
    answer('/auth/student-signup/check', () =>
      json(409, { error: 'That username is taken. Try another.' }),
    );
    renderProvider();
    await expect(signUp()).resolves.toEqual({
      status: 'rejected',
      message: 'That username is taken. Try another.',
    });
    expect(callTo('/dbconnections/signup')).toBeUndefined();
    expect(peekPendingStudentSignup()).toBeNull();
  });

  it('carries on with an account an earlier try left in Auth0, when the password opens it', async () => {
    answer('/dbconnections/signup', () =>
      json(400, { code: 'invalid_signup', description: 'Invalid sign up' }),
    );
    renderProvider();
    await expect(signUp()).resolves.toEqual({ status: 'redirecting' });
    expect(auth0.loginWithRedirect).toHaveBeenCalledWith(
      expect.objectContaining({
        authorizationParams: expect.objectContaining({
          login_ticket: 'ticket-1',
        }),
      }),
    );
    expect(peekPendingStudentSignup()).not.toBeNull();
  });

  it('calls it taken when the password doesn’t open that account', async () => {
    answer('/dbconnections/signup', () =>
      json(400, { code: 'invalid_signup', description: 'Invalid sign up' }),
    );
    answer('/co/authenticate', () =>
      json(403, {
        error: 'access_denied',
        error_description: 'Wrong email or password.',
      }),
    );
    renderProvider();
    await expect(signUp()).resolves.toEqual({
      status: 'rejected',
      message: 'That username is taken. If it’s yours, log in instead.',
    });
    expect(auth0.loginWithRedirect).not.toHaveBeenCalled();
    expect(peekPendingStudentSignup()).toBeNull();
  });

  it('continues on Auth0’s sign-up page when our form can’t sign up', async () => {
    answer('/dbconnections/signup', () => {
      throw new TypeError('Failed to fetch');
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderProvider();
    await expect(signUp()).resolves.toEqual({ status: 'redirecting' });

    expect(auth0.loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/classrooms' },
      authorizationParams: { screen_hint: 'signup', login_hint: ADDRESS },
    });
    expect(peekPendingStudentSignup()).not.toBeNull();
    warn.mockRestore();
  });
});

describe('finishing it once signed in', () => {
  const signedInAs = (email: string) => {
    auth0.isAuthenticated = true;
    me.value = { id: 'user-1', email, role: 'artist', nickname: 'ada' };
  };

  it('sends the code and username, then opens the class', async () => {
    savePendingStudentSignup({ code: 'ABCD2345', username: 'Ada' });
    signedInAs(ADDRESS);
    answer('/auth/complete-signup/student-username', () =>
      superjson(200, {
        ok: true,
        role: 'student',
        classroomId: 'class-1',
        classroomName: 'Year 9',
      }),
    );
    renderProvider();

    await waitFor(() =>
      expect(callTo('/auth/complete-signup/student-username')).toBeDefined(),
    );
    const [, init] = callTo('/auth/complete-signup/student-username')!;
    expect(init.method).toBe('POST');
    expect(new Headers(init.headers).get('Authorization')).toBe(
      'Bearer token-a',
    );
    expect(JSON.parse(init.body as string)).toEqual({
      code: 'ABCD2345',
      username: 'Ada',
    });
    await waitFor(() => expect(pathname).toBe('/classrooms/class-1'));
    expect(peekPendingStudentSignup()).toBeNull();
    expect(showError).not.toHaveBeenCalled();
  });

  it('drops it, and says why, when the API refuses it', async () => {
    savePendingStudentSignup({ code: 'ABCD2345', username: 'Ada' });
    signedInAs(ADDRESS);
    answer('/auth/complete-signup/student-username', () =>
      json(403, { error: 'You were removed from this class.' }),
    );
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderProvider();

    await waitFor(() =>
      expect(showError).toHaveBeenCalledWith(
        expect.stringMatching(/You were removed from this class\./),
      ),
    );
    expect(peekPendingStudentSignup()).toBeNull();
    error.mockRestore();
  });

  it('leaves a different account alone', async () => {
    savePendingStudentSignup({ code: 'ABCD2345', username: 'Ada' });
    signedInAs('someone@example.com');
    renderProvider();

    await waitFor(() => expect(peekPendingStudentSignup()).toBeNull());
    expect(callTo('/auth/complete-signup/student-username')).toBeUndefined();
  });
});
