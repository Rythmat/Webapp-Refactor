// @vitest-environment jsdom
/**
 * Email/password sign-in from our form: credentials Auth0 accepts become a
 * login ticket on the usual redirect; credentials it refuses stay on the form
 * with its reason; and where our form can't sign in (not enabled, or a
 * browser that couldn't finish before) it continues on Auth0's page with the
 * email filled in.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render } from '@testing-library/react';
import { useContext } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  markTicketAttempt,
  peekTicketAttempt,
  ticketsUnsupported,
} from '@/auth/passwordLogin';
import { AuthContext, AuthContextProvider } from '../AuthContext';
import type { AuthContextValue, PasswordSignInResult } from '../types';

const DOMAIN = 'tenant.us.auth0.com';

const loginWithRedirect = vi.hoisted(() => vi.fn(async () => {}));

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isAuthenticated: false,
    isLoading: false,
    error: undefined,
    getAccessTokenSilently: async () => 'token-a',
    loginWithRedirect,
    logout: async () => {},
  }),
}));

vi.mock('../../MusicAtlasContext/api', () => ({
  useGlobalMusicAtlas: () => ({ auth: { getAuthMe: async () => null } }),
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

vi.mock('@/util/toast', () => ({ showError: () => {} }));

let ctx: AuthContextValue | null = null;

function Capture() {
  ctx = useContext(AuthContext);
  return null;
}

const renderProvider = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/auth/sign-in?continue=/studio']}>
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

let fetchMock: ReturnType<typeof vi.fn>;

const signIn = async () => {
  let result: PasswordSignInResult | undefined;
  await act(async () => {
    result = await ctx!.signInWithEmailAndPassword(
      'ada@example.com',
      'correct horse',
    );
  });
  return result;
};

beforeEach(() => {
  ctx = null;
  sessionStorage.clear();
  localStorage.clear();
  loginWithRedirect.mockClear();
  fetchMock = vi.fn(async () => json(200, { login_ticket: 'ticket-1' }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('signInWithEmailAndPassword', () => {
  it('signs in through the usual redirect with the login ticket', async () => {
    renderProvider();
    await expect(signIn()).resolves.toEqual({ status: 'redirecting' });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `https://${DOMAIN}/co/authenticate`,
    );
    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/studio' },
      authorizationParams: {
        login_ticket: 'ticket-1',
        realm: 'Username-Password-Authentication',
      },
    });
    // Remembered until /auth/callback confirms it finished.
    expect(peekTicketAttempt()).toEqual({
      email: 'ada@example.com',
      returnTo: '/studio',
    });
  });

  it('stays on the form when Auth0 refuses the credentials', async () => {
    fetchMock.mockResolvedValueOnce(
      json(403, {
        error: 'access_denied',
        error_description: 'Wrong email or password.',
      }),
    );
    renderProvider();
    await expect(signIn()).resolves.toEqual({
      status: 'rejected',
      message: 'Wrong email or password.',
    });
    expect(loginWithRedirect).not.toHaveBeenCalled();
    expect(peekTicketAttempt()).toBeNull();
  });

  it('continues on Auth0’s page when our form can’t sign in', async () => {
    fetchMock.mockResolvedValueOnce(
      json(401, {
        error: 'unauthorized_client',
        error_description: 'Cross origin login not allowed.',
      }),
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderProvider();
    await expect(signIn()).resolves.toEqual({ status: 'redirecting' });
    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/studio' },
      authorizationParams: {
        screen_hint: 'login',
        login_hint: 'ada@example.com',
      },
    });
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it('goes straight to Auth0’s page after a ticket sign-in that never came back', async () => {
    markTicketAttempt({ email: 'ada@example.com', returnTo: '/studio' });
    renderProvider();
    await expect(signIn()).resolves.toEqual({ status: 'redirecting' });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(ticketsUnsupported(DOMAIN)).toBe(true);
    expect(loginWithRedirect).toHaveBeenCalledWith(
      expect.objectContaining({
        authorizationParams: {
          screen_hint: 'login',
          login_hint: 'ada@example.com',
        },
      }),
    );
  });
});

describe('signInOnAuth0Page', () => {
  it('opens Auth0’s sign-in page with the email filled in', async () => {
    renderProvider();
    await act(async () => {
      await ctx!.signInOnAuth0Page('ada@example.com');
    });
    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/studio' },
      authorizationParams: {
        screen_hint: 'login',
        login_hint: 'ada@example.com',
      },
    });
  });
});
