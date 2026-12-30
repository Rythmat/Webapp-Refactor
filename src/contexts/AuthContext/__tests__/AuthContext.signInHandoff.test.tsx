// @vitest-environment jsdom
/**
 * The homepage popup on musicatlas.io: the forms' Auth0 requests go through
 * the app host's bridge (src/auth/authBridge), and the redirect is handed to
 * the app host's sign-in page along with the tab's ticket attempt and sign-up
 * profile (src/auth/signInHandoff.ts), and the app host picks them up and
 * starts the same redirect.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render } from '@testing-library/react';
import { useContext } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  markTicketAttempt,
  peekTicketAttempt,
  rememberTicketsUnsupported,
} from '@/auth/passwordLogin';
import { peekPendingSignupProfile } from '@/auth/passwordSignup';
import { readSignInHandoff, type SignInHandoff } from '@/auth/signInHandoff';
import { ProfileRoutes } from '@/constants/routes';
import { AuthContext, AuthContextProvider } from '../AuthContext';
import type { AuthContextValue } from '../types';

const DOMAIN = 'tenant.us.auth0.com';
const HOME = ProfileRoutes.root();

const loginWithRedirect = vi.hoisted(() => vi.fn(async () => {}));
const redirectTo = vi.hoisted(() => vi.fn());
const host = vi.hoisted(() => ({ marketing: false }));
const bridge = vi.hoisted(() => ({
  login: vi.fn(),
  signup: vi.fn(),
}));
/** What the Auth0 SDK reports: starting up, and whether this browser is signed in. */
const auth0 = vi.hoisted(() => ({
  isLoading: false,
  isAuthenticated: false,
  getAccessTokenSilently: vi.fn(async () => 'token-a'),
}));

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isAuthenticated: auth0.isAuthenticated,
    isLoading: auth0.isLoading,
    error: undefined,
    getAccessTokenSilently: auth0.getAccessTokenSilently,
    loginWithRedirect,
    logout: async () => {},
  }),
}));

vi.mock('@/auth/google/redirect', () => ({ redirectTo }));

// Only "which host is this page on" changes; asking about a given hostname
// (the handoff's referrer check) keeps the real answer.
vi.mock('@/constants/hosts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/constants/hosts')>();
  return {
    ...actual,
    isMarketingHost: (hostname?: string) =>
      hostname === undefined
        ? host.marketing
        : actual.isMarketingHost(hostname),
  };
});

vi.mock('@/auth/authBridge/client', () => ({
  requestLoginTicketThroughApp: bridge.login,
  createDatabaseAccountThroughApp: bridge.signup,
  prepareAuthBridge: () => {},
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

const renderProvider = (entry: string) => {
  const client = new QueryClient();
  const tree = () => (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[entry]}>
        <AuthContextProvider>
          <Capture />
        </AuthContextProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  const view = render(tree());
  /** Render again, as when the Auth0 SDK's state changes. */
  const update = () =>
    act(async () => {
      view.rerender(tree());
    });
  return { ...view, update };
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let fetchMock: ReturnType<typeof vi.fn>;

/** The handoff the marketing page sent the visitor off with. */
const sentHandoff = (): SignInHandoff | null => {
  expect(redirectTo).toHaveBeenCalledOnce();
  const url = new URL(redirectTo.mock.calls[0]![0] as string);
  expect(`${url.origin}${url.pathname}`).toBe(
    'https://app.musicatlas.io/auth/sign-in',
  );
  return readSignInHandoff(url.hash, { referrer: 'https://musicatlas.io/' });
};

beforeEach(() => {
  ctx = null;
  host.marketing = false;
  auth0.isLoading = false;
  auth0.isAuthenticated = false;
  auth0.getAccessTokenSilently.mockClear();
  sessionStorage.clear();
  localStorage.clear();
  loginWithRedirect.mockClear();
  redirectTo.mockClear();
  bridge.login
    .mockReset()
    .mockResolvedValue({ ok: true, loginTicket: 'ticket-1' });
  bridge.signup.mockReset().mockResolvedValue({ ok: true });
  fetchMock = vi.fn(async (url: string) =>
    String(url).endsWith('/dbconnections/signup')
      ? json(200, { _id: 'new-user' })
      : json(200, { login_ticket: 'ticket-1' }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('on the marketing host (the homepage popup)', () => {
  beforeEach(() => {
    host.marketing = true;
  });

  it("checks the password through the app host's bridge, then hands the ticket over", async () => {
    renderProvider('/');
    let result: unknown;
    await act(async () => {
      result = await ctx!.signInWithEmailAndPassword('ada@example.com', 'pw');
    });

    expect(result).toEqual({ status: 'redirecting' });
    expect(bridge.login).toHaveBeenCalledWith('ada@example.com', 'pw');
    // Auth0 refuses musicatlas.io: never asked from here.
    expect(fetchMock).not.toHaveBeenCalled();
    expect(loginWithRedirect).not.toHaveBeenCalled();
    expect(sentHandoff()).toEqual({
      params: {
        login_ticket: 'ticket-1',
        realm: 'Username-Password-Authentication',
      },
      // Into the app, not back to the homepage.
      returnTo: HOME,
      attempt: { email: 'ada@example.com', returnTo: HOME },
    });
    // The app host's tab holds the attempt from here on.
    expect(peekTicketAttempt()).toBeNull();
  });

  it('keeps a wrong password in the popup', async () => {
    bridge.login.mockResolvedValueOnce({
      ok: false,
      reason: 'rejected',
      message: 'Nope.',
    });
    renderProvider('/');
    let result: unknown;
    await act(async () => {
      result = await ctx!.signInWithEmailAndPassword('ada@example.com', 'pw');
    });

    expect(result).toEqual({ status: 'rejected', message: 'Nope.' });
    expect(redirectTo).not.toHaveBeenCalled();
    expect(loginWithRedirect).not.toHaveBeenCalled();
  });

  it("hands over to Auth0's page when the bridge can't help", async () => {
    bridge.login.mockResolvedValueOnce({
      ok: false,
      reason: 'unavailable',
      detail: 'auth bridge: timed out',
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderProvider('/');
    await act(async () => {
      await ctx!.signInWithEmailAndPassword('ada@example.com', 'pw');
    });

    expect(sentHandoff()).toEqual({
      params: { screen_hint: 'login', login_hint: 'ada@example.com' },
      returnTo: HOME,
    });
    warn.mockRestore();
  });

  it('sends a sign-up’s profile along with its ticket', async () => {
    renderProvider('/');
    let result: unknown;
    await act(async () => {
      result = await ctx!.signUpWithEmailAndPassword({
        email: 'ada@example.com',
        password: 'pw',
        fullName: 'Ada Lovelace',
        nickname: 'Ada',
        birthDate: '1990-12-10',
      });
    });

    expect(result).toEqual({ status: 'redirecting' });
    expect(bridge.signup).toHaveBeenCalledWith('ada@example.com', 'pw');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sentHandoff()).toEqual({
      params: {
        login_ticket: 'ticket-1',
        realm: 'Username-Password-Authentication',
      },
      returnTo: HOME,
      attempt: { email: 'ada@example.com', returnTo: HOME },
      signupProfile: {
        email: 'ada@example.com',
        fullName: 'Ada Lovelace',
        nickname: 'Ada',
        birthDate: '1990-12-10',
      },
    });
    expect(peekPendingSignupProfile()).toBeNull();
  });

  it('hands Google sign-in over too', async () => {
    renderProvider('/features/studio');
    await act(async () => {
      await ctx!.signInWithProvider('google');
    });

    expect(sentHandoff()).toEqual({
      params: { screen_hint: 'login', connection: 'google-oauth2' },
      returnTo: HOME,
    });
  });
});

describe('continueSignInHandoff (on the app host)', () => {
  const ticketHandoff: SignInHandoff = {
    params: {
      login_ticket: 'ticket-9',
      realm: 'Username-Password-Authentication',
    },
    returnTo: HOME,
    attempt: { email: 'ada@example.com', returnTo: HOME },
  };

  const continueWith = async (handoff: SignInHandoff) => {
    renderProvider('/auth/sign-in');
    await act(async () => {
      await ctx!.continueSignInHandoff(handoff);
    });
  };

  it('starts the redirect with the ticket and takes over the attempt', async () => {
    await continueWith(ticketHandoff);

    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: HOME },
      authorizationParams: {
        login_ticket: 'ticket-9',
        realm: 'Username-Password-Authentication',
      },
    });
    expect(redirectTo).not.toHaveBeenCalled();
    expect(peekTicketAttempt()).toEqual(ticketHandoff.attempt);
  });

  it('saves a sign-up’s profile for once the account is signed in', async () => {
    const signupProfile = {
      email: 'ada@example.com',
      fullName: 'Ada Lovelace',
      nickname: 'Ada',
      birthDate: '1990-12-10',
    };
    await continueWith({ ...ticketHandoff, signupProfile });

    expect(peekPendingSignupProfile()).toEqual(signupProfile);
  });

  it("goes to Auth0's page in a browser that can't finish ticket sign-ins", async () => {
    rememberTicketsUnsupported(DOMAIN);
    await continueWith(ticketHandoff);

    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: HOME },
      authorizationParams: {
        screen_hint: 'login',
        login_hint: 'ada@example.com',
      },
    });
    expect(peekTicketAttempt()).toBeNull();
  });

  it('counts an earlier unfinished ticket sign-in in this tab', async () => {
    markTicketAttempt({ email: 'ada@example.com', returnTo: HOME });
    await continueWith(ticketHandoff);

    expect(loginWithRedirect).toHaveBeenCalledWith(
      expect.objectContaining({
        authorizationParams: {
          screen_hint: 'login',
          login_hint: 'ada@example.com',
        },
      }),
    );
  });

  const googleHandoff: SignInHandoff = {
    params: { screen_hint: 'login', connection: 'google-oauth2' },
    returnTo: HOME,
  };
  const toGoogle = {
    appState: { returnTo: HOME },
    authorizationParams: {
      screen_hint: 'login',
      connection: 'google-oauth2',
    },
  };

  it('passes a redirect without a ticket straight on', async () => {
    await continueWith(googleHandoff);

    expect(loginWithRedirect).toHaveBeenCalledWith(toGoogle);
  });

  it('does not wait for Auth0 to start up', async () => {
    // Its silent check of an earlier session can take up to a minute.
    auth0.isLoading = true;
    await continueWith(googleHandoff);

    expect(loginWithRedirect).toHaveBeenCalledWith(toGoogle);
  });

  describe('in a browser already signed in on the app host', () => {
    beforeEach(() => {
      auth0.isLoading = true;
      auth0.isAuthenticated = true;
    });

    /** The handoff starts, then Auth0's start-up finds the earlier session. */
    const handOffThenFinishStartUp = async () => {
      const view = renderProvider('/auth/sign-in');
      await act(async () => {
        await ctx!.continueSignInHandoff(googleHandoff);
      });
      auth0.isLoading = false;
      await view.update();
      return view;
    };

    it('signs in again instead of loading the session it replaces', async () => {
      await handOffThenFinishStartUp();

      expect(loginWithRedirect).toHaveBeenCalledWith(toGoogle);
      // No token, no app session, no profile for the account being left.
      expect(auth0.getAccessTokenSilently).not.toHaveBeenCalled();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(ctx!.isBootstrapLoading).toBe(false);
      expect(ctx!.appUser).toBeNull();
    });

    it('loads that session after all when they come back (bfcache)', async () => {
      await handOffThenFinishStartUp();
      await act(async () => {
        window.dispatchEvent(
          Object.assign(new Event('pageshow'), { persisted: true }),
        );
      });

      expect(auth0.getAccessTokenSilently).toHaveBeenCalled();
    });

    it('loads it when the redirect fails (they stay signed in)', async () => {
      loginWithRedirect.mockRejectedValueOnce(new Error('no crypto'));
      await handOffThenFinishStartUp();

      expect(auth0.getAccessTokenSilently).toHaveBeenCalled();
    });

    it('loads it as usual without a handoff', async () => {
      const view = renderProvider('/auth/sign-in');
      auth0.isLoading = false;
      await view.update();

      expect(auth0.getAccessTokenSilently).toHaveBeenCalled();
      expect(loginWithRedirect).not.toHaveBeenCalled();
    });
  });
});

describe('a Google pick (One Tap) on the app host', () => {
  it('does not wait for Auth0 to start up either', async () => {
    auth0.isLoading = true;
    renderProvider('/auth/sign-in');
    await act(async () => {
      await ctx!.signInWithGoogleHint('ada@gmail.com');
    });

    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: HOME },
      authorizationParams: {
        connection: 'google-oauth2',
        login_hint: 'ada@gmail.com',
      },
    });
  });
});

describe('returnTo for sign-ins started on the app host', () => {
  it('goes into the app from a public page, as from /auth', async () => {
    renderProvider('/features/studio?x=1');
    await act(async () => {
      await ctx!.signInWithEmailAndPassword('ada@example.com', 'pw');
    });
    // Straight to Auth0 here: it allows the app host.
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `https://${DOMAIN}/co/authenticate`,
    );
    expect(bridge.login).not.toHaveBeenCalled();
    expect(loginWithRedirect).toHaveBeenCalledWith(
      expect.objectContaining({ appState: { returnTo: HOME } }),
    );
  });

  it('still returns to an app page it started on', async () => {
    renderProvider('/studio/project/1');
    await act(async () => {
      await ctx!.signInWithEmailAndPassword('ada@example.com', 'pw');
    });
    expect(loginWithRedirect).toHaveBeenCalledWith(
      expect.objectContaining({
        appState: { returnTo: '/studio/project/1' },
      }),
    );
  });
});
