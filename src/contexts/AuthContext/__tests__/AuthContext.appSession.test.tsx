// @vitest-environment jsdom
/**
 * The app session is shared by every tab and frame in the browser
 * (app-session-store.ts): a provider mounting reuses the stored id instead of
 * making a new session, which the backend's one-session rule would answer by
 * ending the others (a Present slide's globe frame signed the teacher out).
 * Only a real sign-out clears it.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { MemoryRouter } from 'react-router';
import SuperJSON from 'superjson';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getCurrentAppSessionId,
  setCurrentAppSessionId,
} from '@/auth/app-session-store';
import { emitSessionError } from '@/auth/session-errors';
import { setLocalStoreUser } from '@/lib/local-store/userScope';
import { AuthContext, AuthContextProvider } from '../AuthContext';
import type { AuthContextValue } from '../types';

// Stable functions, as Auth0's own hook gives.
const auth0 = vi.hoisted(() => ({
  state: { isAuthenticated: true },
  getAccessTokenSilently: async () => 'token-a',
  loginWithRedirect: async () => {},
  // Auth0's logout ends the session (then redirects, which a test can't).
  logout: vi.fn(async () => {
    auth0.state.isAuthenticated = false;
  }),
}));

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isAuthenticated: auth0.state.isAuthenticated,
    isLoading: false,
    error: undefined,
    getAccessTokenSilently: auth0.getAccessTokenSilently,
    loginWithRedirect: auth0.loginWithRedirect,
    logout: auth0.logout,
  }),
}));

vi.mock('../../MusicAtlasContext/api', () => ({
  useGlobalMusicAtlas: () => ({
    auth: { getAuthMe: async () => ({ id: 'user-a', role: 'teacher' }) },
  }),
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
      if (key === 'VITE_AUTH0_AUDIENCE') return 'audience';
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

function renderProvider() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/office/lessons']}>
        <AuthContextProvider>
          <Capture />
        </AuthContextProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
  init?.method === 'POST'
    ? new Response(SuperJSON.stringify({ appSessionId: 'sid-new' }))
    : new Response('', { status: 200 }),
);

const sessionPosts = () =>
  fetchMock.mock.calls.filter(
    ([url, init]) => url.endsWith('/auth/session') && init?.method === 'POST',
  );

beforeEach(() => {
  setLocalStoreUser(undefined);
  setCurrentAppSessionId(null);
  auth0.state.isAuthenticated = true;
  auth0.logout.mockClear();
  fetchMock.mockClear();
  ctx = null;
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  setLocalStoreUser(undefined);
  setCurrentAppSessionId(null);
});

describe('AuthContext → shared app session', () => {
  it('reuses the session another tab or frame holds, never making a new one', async () => {
    setCurrentAppSessionId('sid-shared');
    renderProvider();
    await waitFor(() => expect(ctx?.appSessionId).toBe('sid-shared'));
    expect(getCurrentAppSessionId()).toBe('sid-shared');
    expect(localStorage.getItem('ma_app_session_id')).toBe('sid-shared');
    expect(sessionPosts()).toHaveLength(0);
  });

  it('makes a session when none is held, and shares it', async () => {
    renderProvider();
    await waitFor(() => expect(ctx?.appSessionId).toBe('sid-new'));
    expect(sessionPosts()).toHaveLength(1);
    expect(localStorage.getItem('ma_app_session_id')).toBe('sid-new');
  });

  it('clears the shared session on sign-out', async () => {
    setCurrentAppSessionId('sid-shared');
    renderProvider();
    await waitFor(() => expect(ctx?.appSessionId).toBe('sid-shared'));
    await act(async () => {
      await ctx!.signOut();
    });
    expect(getCurrentAppSessionId()).toBeNull();
    expect(localStorage.getItem('ma_app_session_id')).toBeNull();
  });

  it('clears the shared session when the backend ends it', async () => {
    setCurrentAppSessionId('sid-shared');
    renderProvider();
    await waitFor(() => expect(ctx?.appSessionId).toBe('sid-shared'));
    await act(async () => {
      emitSessionError({ code: 'SESSION_EXPIRED', message: 'expired' });
      await waitFor(() => expect(auth0.logout).toHaveBeenCalled());
    });
    expect(localStorage.getItem('ma_app_session_id')).toBeNull();
  });
});
