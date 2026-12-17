// @vitest-environment jsdom
/**
 * Sign-up from our form: Auth0 creates the account from the page, the tab
 * signs straight in with a login ticket (as the sign-in form does), and once
 * the new account is signed in its name, nickname and birthday go to the API.
 * Where our form can't create the account, Auth0's sign-up page takes over
 * and the profile is still saved afterwards.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  peekPendingSignupProfile,
  savePendingSignupProfile,
} from '@/auth/passwordSignup';
import { AuthContext, AuthContextProvider } from '../AuthContext';
import type { AuthContextValue, PasswordSignInResult } from '../types';

const DOMAIN = 'tenant.us.auth0.com';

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

function Capture() {
  ctx = useContext(AuthContext);
  return null;
}

const renderProvider = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/auth/sign-up?continue=/studio']}>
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

const INPUT = {
  email: 'ada@example.com',
  password: 'correct horse',
  fullName: 'Ada Lovelace',
  nickname: 'Ada',
  birthDate: '2000-03-04',
};
const PROFILE = {
  email: INPUT.email,
  fullName: INPUT.fullName,
  nickname: INPUT.nickname,
  birthDate: INPUT.birthDate,
};

let fetchMock: ReturnType<typeof vi.fn>;

const signUp = async () => {
  let result: PasswordSignInResult | undefined;
  await act(async () => {
    result = await ctx!.signUpWithEmailAndPassword(INPUT);
  });
  return result;
};

const callTo = (path: string) =>
  fetchMock.mock.calls.find(([url]) => String(url).endsWith(path)) as
    | [string, RequestInit]
    | undefined;

beforeEach(() => {
  ctx = null;
  me.value = null;
  auth0.isAuthenticated = false;
  auth0.loginWithRedirect.mockClear();
  showError.mockClear();
  sessionStorage.clear();
  localStorage.clear();
  fetchMock = vi.fn(async (url: string) =>
    url.endsWith('/dbconnections/signup')
      ? json(200, { _id: 'abc', email: INPUT.email })
      : url.endsWith('/co/authenticate')
        ? json(200, { login_ticket: 'ticket-1' })
        : json(500, {}),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('signUpWithEmailAndPassword', () => {
  it('creates the account, then signs in with a login ticket', async () => {
    renderProvider();
    await expect(signUp()).resolves.toEqual({ status: 'redirecting' });

    const [url, init] = callTo('/dbconnections/signup')!;
    expect(url).toBe(`https://${DOMAIN}/dbconnections/signup`);
    // Auth0 gets the credentials only; the profile stays with us.
    expect(JSON.parse(init.body as string)).toEqual({
      client_id: 'client-1',
      connection: 'Username-Password-Authentication',
      email: 'ada@example.com',
      password: 'correct horse',
    });
    expect(auth0.loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/studio' },
      authorizationParams: {
        login_ticket: 'ticket-1',
        realm: 'Username-Password-Authentication',
      },
    });
    expect(peekPendingSignupProfile()).toEqual(PROFILE);
  });

  it('stays on the form when Auth0 turns the sign-up down', async () => {
    fetchMock.mockResolvedValueOnce(
      json(400, { code: 'password_dictionary_error' }),
    );
    renderProvider();
    await expect(signUp()).resolves.toEqual({
      status: 'rejected',
      message: 'That password is too common. Choose a different one.',
    });
    expect(callTo('/co/authenticate')).toBeUndefined();
    expect(auth0.loginWithRedirect).not.toHaveBeenCalled();
    expect(peekPendingSignupProfile()).toBeNull();
  });

  it('continues on Auth0’s sign-up page when our form can’t sign up', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderProvider();
    await expect(signUp()).resolves.toEqual({ status: 'redirecting' });

    expect(auth0.loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/studio' },
      authorizationParams: {
        screen_hint: 'signup',
        login_hint: 'ada@example.com',
      },
    });
    expect(peekPendingSignupProfile()).toEqual(PROFILE);
    warn.mockRestore();
  });
});

describe('saving the profile once signed in', () => {
  const signedInAs = (email: string) => {
    auth0.isAuthenticated = true;
    me.value = { id: 'user-1', email, role: 'artist', nickname: 'ada' };
  };

  it('sends it to the API, then forgets it', async () => {
    savePendingSignupProfile(PROFILE);
    signedInAs('Ada@Example.com');
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith('/auth/complete-signup/artist')
        ? json(200, { ok: true, role: 'artist', nickname: 'Ada' })
        : json(500, {}),
    );
    renderProvider();

    await waitFor(() =>
      expect(callTo('/auth/complete-signup/artist')).toBeDefined(),
    );
    const [, init] = callTo('/auth/complete-signup/artist')!;
    expect(init.method).toBe('POST');
    expect(new Headers(init.headers).get('Authorization')).toBe(
      'Bearer token-a',
    );
    expect(JSON.parse(init.body as string)).toEqual(PROFILE);
    await waitFor(() => expect(peekPendingSignupProfile()).toBeNull());
    expect(showError).not.toHaveBeenCalled();
  });

  it('drops it, and says why, when the API refuses it', async () => {
    savePendingSignupProfile(PROFILE);
    signedInAs('ada@example.com');
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith('/auth/complete-signup/artist')
        ? new Response(
            'You must be at least 13 years old to create an account.',
            { status: 400 },
          )
        : json(500, {}),
    );
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderProvider();

    await waitFor(() =>
      expect(showError).toHaveBeenCalledWith(
        'You must be at least 13 years old to create an account.',
      ),
    );
    expect(peekPendingSignupProfile()).toBeNull();
    error.mockRestore();
  });

  it('leaves a different account alone', async () => {
    savePendingSignupProfile(PROFILE);
    signedInAs('someone@example.com');
    renderProvider();

    await waitFor(() => expect(peekPendingSignupProfile()).toBeNull());
    expect(callTo('/auth/complete-signup/artist')).toBeUndefined();
  });
});
