import { useAuth0, type AuthenticationError } from '@auth0/auth0-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useSearchParams } from 'react-router-dom';
import SuperJSON from 'superjson';
import { audioEngine } from '@/audio/AudioEngine';
import { APP_CLIPS } from '@/audio/samples/appClips';
import { readApiError } from '@/auth/apiError';
import {
  getCurrentAppSessionId,
  setCurrentAppSessionId,
} from '@/auth/app-session-store';
import {
  createDatabaseAccountThroughApp,
  requestLoginTicketThroughApp,
} from '@/auth/authBridge/client';
import { runBeforeSignOut } from '@/auth/beforeSignOut';
import { DEV_AUTH_BYPASS, DEV_BYPASS_AUTH_DATA } from '@/auth/devBypass';
import {
  clearGoogleAutoSelectSuppression,
  suppressGoogleAutoSelect,
} from '@/auth/google/autoSelect';
import { redirectTo } from '@/auth/google/redirect';
import {
  markTicketAttempt,
  passwordRealm,
  rememberTicketsUnsupported,
  requestLoginTicket,
  takeTicketAttempt,
  ticketsUnsupported,
} from '@/auth/passwordLogin';
import {
  clearPendingSignupProfile,
  createDatabaseAccount,
  peekPendingSignupProfile,
  savePendingSignupProfile,
} from '@/auth/passwordSignup';
import {
  onSessionError,
  type SessionErrorPayload,
} from '@/auth/session-errors';
import { connectSessionSSE } from '@/auth/session-sse';
import {
  buildSignInHandoffUrl,
  type AuthRedirectParams,
  type SignInHandoff,
} from '@/auth/signInHandoff';
import {
  isUsernameIdentifier,
  loginEmailFor,
  studentLoginEmail,
} from '@/auth/studentLogin';
import {
  checkStudentSignup,
  clearPendingStudentSignup,
  peekPendingStudentSignup,
  savePendingStudentSignup,
} from '@/auth/studentSignup';
import { Env } from '@/constants/env';
import { isMarketingHost, isMarketingPath } from '@/constants/hosts';
import { ClassroomRoutes, ProfileRoutes } from '@/constants/routes';
import { meQueryKey } from '@/hooks/data/auth/meQueryKey';
import {
  SUBSCRIPTION_QUERY_KEY,
  fetchSubscriptionStatus,
} from '@/hooks/data/subscription/useMySubscription';
import {
  getLoginSoundEnabled,
  hasPlayedLoginSound,
  markLoginSoundPlayed,
} from '@/hooks/useLoginSoundEnabled';
import { setLocalStoreUser } from '@/lib/local-store/userScope';
import { showError } from '@/util/toast';
import { useGlobalMusicAtlas } from '../MusicAtlasContext/api';
import {
  AuthAppUser,
  AuthContextData,
  AuthContextValue,
  ClassStudentSignUpInput,
  ClassStudentSignUpResult,
  CreateTeacherParams,
  PasswordSignInResult,
  PasswordSignUpInput,
  UserRole,
} from './types';

const LOGIN_FAILED = 'Login attempt failed. Please try again.';
const SIGNUP_FAILED = 'Sign-up failed. Please try again.';
const USERNAME_TAKEN = 'That username is taken. If it’s yours, log in instead.';

/** Auth0 says "email" in its messages; a student signed in with a username. */
const asUsernameMessage = (message: string) =>
  message
    .replace(/\bemail or password\b/i, 'username or password')
    .replace(/\byour name or email\b/i, 'your username');

const getApiErrorMessage = (value: unknown): string | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const maybeError = value as {
    response?: { data?: { message?: string; error?: string } };
    message?: string;
  };

  const apiMessage =
    maybeError.response?.data?.message || maybeError.response?.data?.error;

  if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
    return apiMessage;
  }

  if (
    typeof maybeError.message === 'string' &&
    maybeError.message.trim().length > 0
  ) {
    return maybeError.message;
  }

  return null;
};

const mapMe = (value: unknown): AuthAppUser | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const payload = value as Record<string, unknown>;

  if (typeof payload.id !== 'string' || payload.id.length === 0) {
    return null;
  }

  const organizations = Array.isArray(payload.organizations)
    ? payload.organizations.map(
        (entry) => entry as AuthAppUser['organizations'][number],
      )
    : [];
  const username =
    typeof payload.username === 'string' ? payload.username : null;
  const nickname =
    typeof payload.nickname === 'string' ? payload.nickname : (username ?? '');

  return {
    ...payload,
    id: payload.id,
    // A missing role means the API's default for a new account.
    role: (typeof payload.role === 'string'
      ? (payload.role as UserRole)
      : 'artist') as UserRole,
    email: (payload.email as string | null) ?? null,
    fullName: (payload.fullName as string | null) ?? null,
    nickname,
    school: (payload.school as string | null) ?? null,
    createdAt: payload.createdAt as Date,
    updatedAt: payload.updatedAt as Date,
    auth0Sub: (payload.auth0Sub as string | null) ?? null,
    avatarUrl: (payload.avatarUrl as string | null) ?? null,
    avatarConfig: null,
    organizations,
    birthDate: (payload.birthDate as Date | null) ?? null,
    username,
  };
};

/** Messages shown to the user based on session error type. */
const SESSION_ERROR_MESSAGES: Record<string, string> = {
  SESSION_REPLACED: 'Your account has been logged in on another device.',
  SESSION_EXPIRED: 'Your session expired due to inactivity.',
  SESSION_INVALID: 'Your session is invalid. Please sign in again.',
};

export const AuthContext = createContext<AuthContextValue>({
  userId: null,
  token: null,
  appSessionId: null,
  expiresAt: null,
  error: null,
  role: null,
  isAuth0Loading: true,
  isAuth0Authenticated: false,
  isPending: false,
  isBootstrapLoading: false,
  appUser: null,
  setToken: () => {},
  signInWithEmailAndPassword: async () => ({
    status: 'rejected',
    message: LOGIN_FAILED,
  }),
  signInOnAuth0Page: async () => {},
  signInWithUsernameAndPassword: async () => {},
  signInWithProvider: async () => {},
  signInWithGoogleHint: async () => {},
  continueSignInHandoff: async () => {},
  signUp: async () => {},
  signUpWithEmailAndPassword: async () => ({
    status: 'rejected',
    message: SIGNUP_FAILED,
  }),
  signUpAsClassStudent: async () => ({
    status: 'rejected',
    message: SIGNUP_FAILED,
  }),
  signUpAsTeacher: async () => {},
  signOut: async () => {},
});

export const AuthContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const didPlayLoginJingleRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [appUser, setAppUser] = useState<AuthAppUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [appSessionId, setAppSessionId] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState(false);
  /**
   * This page has started a redirect to Auth0. Whatever session the browser
   * already holds is about to be replaced, so it isn't loaded meanwhile.
   */
  const [isLeavingForAuth0, setIsLeavingForAuth0] = useState(false);
  /** Guard to prevent multiple simultaneous session-error logouts */
  const isSessionLogoutInProgressRef = useRef(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const continuePath = searchParams.get('continue');

  const {
    isAuthenticated: isAuth0Authenticated,
    isLoading: isAuth0Loading,
    error: auth0Error,
    getAccessTokenSilently,
    loginWithRedirect,
    logout,
  } = useAuth0();

  // Keep the module-level store in sync so raw-fetch API modules pick it up.
  // Only a real id: the null every mount starts with must not wipe the id
  // other tabs and frames share (a Present slide's globe frame mounting would
  // otherwise make a new session and end the presenter's). `clearSession`
  // clears it when the session really ends.
  useEffect(() => {
    if (appSessionId) setCurrentAppSessionId(appSessionId);
  }, [appSessionId]);

  const musicAtlas = useGlobalMusicAtlas({ token, appSessionId });

  const apiBase = Env.get('VITE_MUSIC_ATLAS_API_URL', { nullable: true }) ?? '';
  // Signing in from a sign-in page or a public page (the homepage's popups)
  // leads into the app, not back to that page.
  const returnTo =
    continuePath ||
    (location.pathname.startsWith('/auth') || isMarketingPath(location.pathname)
      ? ProfileRoutes.root()
      : `${location.pathname}${location.search}`);

  const persistSessionToken = useCallback(
    async (nextToken: string): Promise<string | null> => {
      try {
        const response = await fetch(`${apiBase}/auth/session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: nextToken }),
          credentials: 'include',
        });
        if (response.ok) {
          const text = await response.text();
          // Backend uses SuperJSON serialization — parse accordingly
          const data = SuperJSON.parse(text) as {
            appSessionId?: string;
          };
          return data.appSessionId ?? null;
        }
      } catch {
        // Session creation failed — continue without app session
      }
      return null;
    },
    [apiBase],
  );

  const clearSession = useCallback(() => {
    const headers: Record<string, string> = {};
    if (appSessionId) {
      headers['X-App-Session'] = appSessionId;
    }
    void fetch(`${apiBase}/auth/session`, {
      method: 'DELETE',
      headers,
      credentials: 'include',
    }).catch(() => undefined);
    setCurrentAppSessionId(null);
    setAppSessionId(null);
  }, [apiBase, appSessionId]);

  /**
   * Hard logout: clears local state, clears backend session cookie, and
   * redirects to Auth0 logout. Optionally shows a user-facing message.
   */
  const hardLogout = useCallback(
    async (message?: string) => {
      if (isSessionLogoutInProgressRef.current) return;
      // Set before the wait below: a burst of 401s during it must not start
      // another logout (and another flush).
      isSessionLogoutInProgressRef.current = true;

      try {
        // The device's next user must not inherit this one's unsaved work:
        // the Studio flushes its open draft first (at most 1 s; never throws).
        await runBeforeSignOut(1000);
        // Only now does device storage stop belonging to them.
        setLocalStoreUser(null);

        clearSession();
        setToken(null);
        setAppUser(null);

        if (message) {
          showError(message);
        }

        // Otherwise Google auto sign-in could sign straight back in (and two
        // devices could keep replacing each other's session).
        await suppressGoogleAutoSelect();
        await logout({
          logoutParams: {
            returnTo: window.location.origin,
          },
        });
      } finally {
        isSessionLogoutInProgressRef.current = false;
      }
    },
    [clearSession, logout],
  );

  // Listen for session errors emitted by the API interceptor
  useEffect(() => {
    return onSessionError((payload: SessionErrorPayload) => {
      const message = SESSION_ERROR_MESSAGES[payload.code] ?? payload.message;
      void hardLogout(message);
    });
  }, [hardLogout]);

  // Open an SSE connection to receive real-time session termination events.
  // The SSE service emits through the same session-errors bus, so the
  // listener above handles logout + popup automatically.
  useEffect(() => {
    if (!token || !appSessionId) return;
    return connectSessionSSE(token, appSessionId);
  }, [token, appSessionId]);

  const syncAuth0Token = useCallback(async (): Promise<string | null> => {
    try {
      setIsTokenLoading(true);
      const nextToken = await getAccessTokenSilently({
        // Always request the API audience so /auth/me receives a verifiable JWT.
        authorizationParams: {
          audience: Env.get('VITE_AUTH0_AUDIENCE'),
        },
      });
      // Reuse the existing app session if another tab already created one
      // (stored in localStorage). Only create a new session when none exists,
      // so opening a second tab in the same browser doesn't revoke tab 1's
      // session. Different browsers have separate localStorage, so the
      // cross-browser single-session security is preserved.
      const existingSessionId = getCurrentAppSessionId();
      const nextAppSessionId = existingSessionId
        ? existingSessionId
        : await persistSessionToken(nextToken);
      setAppSessionId(nextAppSessionId);
      setToken(nextToken);
      setError(null);
      return nextToken;
    } catch (caught) {
      setToken(null);
      setAppSessionId(null);
      setAppUser(null);

      const sdkError = caught as AuthenticationError | null;

      // Hard logout on login_required, consent_required, or missing_refresh_token
      // These indicate that Auth0 can no longer silently provide a token.
      const hardLogoutErrors = new Set([
        'login_required',
        'consent_required',
        'missing_refresh_token',
        'invalid_grant',
      ]);

      if (sdkError?.error && hardLogoutErrors.has(sdkError.error)) {
        // Only force hard logout if the user was previously authenticated
        // (avoid redirect loops during initial startup probing)
        if (isAuth0Authenticated && token) {
          void hardLogout('Your session expired due to inactivity.');
        } else {
          setError(null);
        }
        return null;
      }

      setError('Unable to continue your session. Please sign in again.');
      console.error('Auth0 token sync failed:', caught);
      return null;
    } finally {
      setIsTokenLoading(false);
    }
  }, [
    getAccessTokenSilently,
    hardLogout,
    isAuth0Authenticated,
    persistSessionToken,
    token,
  ]);

  const ensureAccessToken = useCallback(async (): Promise<string | null> => {
    if (token) return token;
    if (!isAuth0Authenticated) return null;
    return await syncAuth0Token();
  }, [isAuth0Authenticated, syncAuth0Token, token]);

  const startAuthLogin = useCallback(
    async (
      params?: AuthRedirectParams,
      overrideReturnTo?: string,
      /**
       * Don't wait for Auth0's start-up: its silent session check can take
       * up to a minute, and the redirect doesn't need it. Set by sign-ins the
       * visitor has just asked for elsewhere: a handoff from musicatlas.io or
       * a Google pick.
       */
      { immediate = false }: { immediate?: boolean } = {},
    ) => {
      if (isMarketingHost()) {
        // musicatlas.io has no sign-in of its own (constants/hosts.ts): the
        // app host's sign-in page starts this redirect, taking over what
        // this tab holds for it (see src/auth/signInHandoff.ts).
        const signupProfile = peekPendingSignupProfile() ?? undefined;
        clearPendingSignupProfile();
        const studentSignup = peekPendingStudentSignup() ?? undefined;
        clearPendingStudentSignup();
        redirectTo(
          buildSignInHandoffUrl({
            params: params ?? {},
            returnTo: overrideReturnTo || returnTo,
            attempt: takeTicketAttempt() ?? undefined,
            signupProfile,
            studentSignup,
          }),
        );
        return;
      }

      if (isAuth0Loading && !immediate) {
        return;
      }

      setIsLeavingForAuth0(true);
      try {
        await loginWithRedirect({
          appState: {
            returnTo: overrideReturnTo || returnTo,
          },
          authorizationParams: {
            ...(params?.screen_hint ? { screen_hint: params.screen_hint } : {}),
            ...(params?.connection ? { connection: params.connection } : {}),
            ...(params?.login_hint ? { login_hint: params.login_hint } : {}),
            ...(params?.login_ticket
              ? { login_ticket: params.login_ticket, realm: params.realm }
              : {}),
          },
        });
      } catch (caught) {
        setIsLeavingForAuth0(false);
        throw caught;
      }
    },
    [isAuth0Loading, loginWithRedirect, returnTo],
  );

  // Back from Auth0 or Google (the page restored from bfcache): staying here
  // after all, so a session already in this browser counts again.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsLeavingForAuth0(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Same key and staleTime as `useMe`, so this and the 43 `useMe()` call sites
  // share one request instead of each issuing their own.
  const meQuery = useQuery({
    queryKey: meQueryKey(token),
    enabled: Boolean(token) && isAuth0Authenticated,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      return musicAtlas.auth.getAuthMe();
    },
  });

  // Prefetch subscription status in parallel with meQuery so it is already
  // in the React Query cache by the time any page component calls
  // useMySubscription / useIsPremium — eliminates the flash of unlocked
  // content for free-tier users.
  useQuery({
    queryKey: SUBSCRIPTION_QUERY_KEY,
    enabled: Boolean(token) && isAuth0Authenticated,
    staleTime: 1000 * 60 * 2,
    queryFn: () => fetchSubscriptionStatus(token!),
  });

  const isBootstrapLoading =
    isAuth0Loading ||
    (isAuth0Authenticated &&
      (isTokenLoading || (Boolean(token) && meQuery.isLoading)));
  const isPending = isBootstrapLoading;

  useEffect(() => {
    // On the way to Auth0: loading the session it's about to replace would
    // hold the page (AuthPage waits for it) and send them to that account.
    if (isLeavingForAuth0) return;

    if (isAuth0Authenticated && !isAuth0Loading && !token) {
      void syncAuth0Token();
      return;
    }

    if (!isAuth0Authenticated && !token) {
      setAppUser(null);
    }
  }, [
    isAuth0Authenticated,
    isAuth0Loading,
    isLeavingForAuth0,
    syncAuth0Token,
    token,
  ]);

  useEffect(() => {
    if (!meQuery.data) {
      return;
    }

    const mapped = mapMe(meQuery.data);
    setAppUser(mapped);

    if (!mapped) {
      return;
    }

    setError(null);

    const currentPath = window.location.pathname;
    const isOnAuthRoute = currentPath.startsWith('/auth');
    const isSignupCompletionPath =
      currentPath.startsWith('/auth/join/student') ||
      currentPath.startsWith('/auth/join/teacher');

    if (isOnAuthRoute && !isSignupCompletionPath) {
      const destination = continuePath || ProfileRoutes.root();
      navigate(destination);
    }
  }, [continuePath, meQuery.data, navigate]);

  useEffect(() => {
    if (!auth0Error) {
      return;
    }

    console.error('Auth0 SDK error:', auth0Error);
    setError(auth0Error.message || 'Authentication failed.');
  }, [auth0Error]);

  useEffect(() => {
    if (didPlayLoginJingleRef.current) {
      return;
    }

    if (!appUser || isBootstrapLoading) {
      return;
    }

    const hadInteractiveAuthCallback =
      typeof window !== 'undefined' &&
      sessionStorage.getItem('auth0:interactive-login-callback') === '1';

    if (!hadInteractiveAuthCallback) {
      return;
    }

    // This sign-in is handled either way — consume the one-shot flag now so a
    // preference change later in the same session can't replay the jingle.
    didPlayLoginJingleRef.current = true;
    sessionStorage.removeItem('auth0:interactive-login-callback');

    // The jingle is a first-run welcome: opt-out via the user-page toggle, and
    // once per account otherwise. Re-enabling the toggle clears the played flag.
    if (!getLoginSoundEnabled() || hasPlayedLoginSound(appUser.id)) {
      return;
    }

    markLoginSoundPlayed(appUser.id);

    audioEngine.playAudioClip(APP_CLIPS.welcome, {
      gain: 0.5,
      waitForLoad: true,
    });
  }, [appUser, isBootstrapLoading]);

  useEffect(() => {
    if (!meQuery.isError) {
      return;
    }

    // Preserve Auth0 session to avoid callback/login loops; surface the real API error instead.
    const message =
      getApiErrorMessage(meQuery.error) ||
      'Unable to load your account profile. Please try refreshing.';
    setError(message);
    console.error(
      'Failed to load /auth/me after authentication:',
      meQuery.error,
    );
  }, [meQuery.error, meQuery.isError]);

  const signInOnAuth0Page = useCallback(
    async (email?: string) => {
      try {
        await startAuthLogin({
          screen_hint: 'login',
          ...(email ? { login_hint: email } : {}),
        });
      } catch {
        setError(LOGIN_FAILED);
      }
    },
    [startAuthLogin],
  );

  const signInWithEmailAndPassword = useCallback(
    async (
      identifier: string,
      password: string,
      options?: { returnTo?: string },
    ): Promise<PasswordSignInResult> => {
      if (isAuth0Loading) {
        // startAuthLogin would do nothing yet.
        return {
          status: 'rejected',
          message: 'Sign-in is still starting. Please try again in a moment.',
        };
      }
      // A username (no `@`) is a student account: Auth0 holds it under the
      // username's address (src/auth/studentLogin.ts).
      const byUsername = isUsernameIdentifier(identifier.trim());
      const email = loginEmailFor(identifier);
      const next = options?.returnTo || returnTo;
      const domain = Env.get('VITE_AUTH0_DOMAIN');
      const onAuth0Page = async (): Promise<PasswordSignInResult> => {
        await startAuthLogin({ screen_hint: 'login', login_hint: email }, next);
        return { status: 'redirecting' };
      };

      try {
        // A ticket sign-in from this tab that never came back (Auth0 stopped
        // on its own error page): this browser can't finish them.
        if (takeTicketAttempt()) rememberTicketsUnsupported(domain);
        if (ticketsUnsupported(domain)) return await onAuth0Page();

        const realm = passwordRealm();
        // Auth0 doesn't take these requests from the marketing host (the
        // homepage popup): the app host's bridge makes them there.
        const result = isMarketingHost()
          ? await requestLoginTicketThroughApp(email, password)
          : await requestLoginTicket({
              domain,
              clientId: Env.get('VITE_AUTH0_CLIENT_ID'),
              realm,
              email,
              password,
            });
        if (result.ok) {
          markTicketAttempt({ email, returnTo: next });
          await startAuthLogin(
            { login_ticket: result.loginTicket, realm },
            next,
          );
          return { status: 'redirecting' };
        }
        if (result.reason === 'rejected') {
          return {
            status: 'rejected',
            message: byUsername
              ? asUsernameMessage(result.message)
              : result.message,
          };
        }
        console.warn(
          `Password sign-in from our form is unavailable (${result.detail}); continuing on Auth0's page.`,
        );
        return await onAuth0Page();
      } catch {
        return { status: 'rejected', message: LOGIN_FAILED };
      }
    },
    [isAuth0Loading, returnTo, startAuthLogin],
  );

  const signInWithUsernameAndPassword = useCallback(
    async (_username: string, _password: string) => {
      try {
        await startAuthLogin({ screen_hint: 'login' });
      } catch {
        setError('Login attempt failed. Please try again.');
      }
    },
    [startAuthLogin],
  );

  const signInWithProvider = useCallback(
    async (provider: 'google' | 'apple') => {
      if (provider === 'google') clearGoogleAutoSelectSuppression();
      try {
        await startAuthLogin({
          screen_hint: 'login',
          connection: provider === 'google' ? 'google-oauth2' : 'apple',
        });
      } catch {
        setError('Login attempt failed. Please try again.');
      }
    },
    [startAuthLogin],
  );

  /**
   * Google sign-in after One Tap / the GIS button picked the account: the same
   * Auth0 Google login, with the picked email as `login_hint` so Google can
   * skip its account chooser (Auth0 forwards the hint for @gmail.com only).
   */
  const signInWithGoogleHint = useCallback(
    async (email: string, options?: { returnTo?: string }) => {
      clearGoogleAutoSelectSuppression();
      try {
        // A Google pick (One Tap) is a sign-in the visitor just asked for.
        await startAuthLogin(
          { connection: 'google-oauth2', login_hint: email },
          options?.returnTo,
          { immediate: true },
        );
      } catch {
        setError('Google sign-in failed. Please try again.');
      }
    },
    [startAuthLogin],
  );

  /**
   * The app host's half of a sign-in the homepage popup started on
   * musicatlas.io (see src/auth/signInHandoff.ts): takes over the sign-up
   * profile and ticket sign-in the popup's tab was holding, then starts the
   * redirect the popup asked for.
   */
  const continueSignInHandoff = useCallback(
    async ({
      params,
      returnTo: next,
      attempt,
      signupProfile,
      studentSignup,
    }: SignInHandoff) => {
      if (signupProfile) savePendingSignupProfile(signupProfile);
      if (studentSignup) savePendingStudentSignup(studentSignup);
      let redirect = params;
      if (params.login_ticket && attempt) {
        // As in signInWithEmailAndPassword: in a browser that can't finish a
        // ticket sign-in, Auth0's page with the email filled in instead.
        const domain = Env.get('VITE_AUTH0_DOMAIN');
        if (takeTicketAttempt()) rememberTicketsUnsupported(domain);
        if (ticketsUnsupported(domain)) {
          redirect = { screen_hint: 'login', login_hint: attempt.email };
        } else {
          markTicketAttempt(attempt);
        }
      }
      try {
        await startAuthLogin(redirect, next, { immediate: true });
      } catch {
        setError(LOGIN_FAILED);
      }
    },
    [startAuthLogin],
  );

  const signUp = useCallback(async () => {
    try {
      await startAuthLogin({ screen_hint: 'signup' });
    } catch {
      setError('Signup failed. Please try again.');
    }
  }, [startAuthLogin]);

  const signUpWithEmailAndPassword = useCallback(
    async ({
      password,
      ...profile
    }: PasswordSignUpInput): Promise<PasswordSignInResult> => {
      if (isAuth0Loading) {
        return {
          status: 'rejected',
          message: 'Sign-up is still starting. Please try again in a moment.',
        };
      }

      try {
        // As in signInWithEmailAndPassword: through the app host's bridge
        // from the homepage popup.
        const created = isMarketingHost()
          ? await createDatabaseAccountThroughApp(profile.email, password)
          : await createDatabaseAccount({
              domain: Env.get('VITE_AUTH0_DOMAIN'),
              clientId: Env.get('VITE_AUTH0_CLIENT_ID'),
              connection: passwordRealm(),
              email: profile.email,
              password,
            });
        if (!created.ok && created.reason === 'rejected') {
          return { status: 'rejected', message: created.message };
        }

        // Saved once this tab is signed in to the new account (see the
        // effect that sends it to /auth/complete-signup/artist).
        savePendingSignupProfile(profile);

        if (!created.ok) {
          console.warn(
            `Sign-up from our form is unavailable (${created.detail}); continuing on Auth0's page.`,
          );
          await startAuthLogin({
            screen_hint: 'signup',
            login_hint: profile.email,
          });
          return { status: 'redirecting' };
        }

        const signedIn = await signInWithEmailAndPassword(
          profile.email,
          password,
        );
        return signedIn.status === 'rejected'
          ? {
              status: 'rejected',
              message: `Your account was created, but signing in didn’t work: ${signedIn.message} Try logging in.`,
            }
          : signedIn;
      } catch {
        return { status: 'rejected', message: SIGNUP_FAILED };
      }
    },
    [isAuth0Loading, signInWithEmailAndPassword, startAuthLogin],
  );

  /**
   * The student sign-up (src/auth/studentSignup.ts): with the class code
   * already checked, checks the username with the API, creates the account
   * in Auth0 under the username's address, and signs in. The code and
   * username wait in this tab until the new account is signed in (the
   * effect below finishes it).
   */
  const signUpAsClassStudent = useCallback(
    async ({
      code,
      username: typed,
      password,
    }: ClassStudentSignUpInput): Promise<ClassStudentSignUpResult> => {
      if (isAuth0Loading) {
        return {
          status: 'rejected',
          message: 'Sign-up is still starting. Please try again in a moment.',
        };
      }

      try {
        const check = await checkStudentSignup(apiBase, {
          code,
          username: typed,
        });
        if (!check.ok) {
          return {
            status: 'rejected',
            message: check.message,
            // The code stopped working (or never did): back to that step.
            ...(check.status === 404 ? { step: 'code' as const } : {}),
          };
        }

        const { username } = check.value;
        const email = studentLoginEmail(username);
        // As in signUpWithEmailAndPassword: through the app host's bridge
        // from the homepage popup.
        const created = isMarketingHost()
          ? await createDatabaseAccountThroughApp(email, password)
          : await createDatabaseAccount({
              domain: Env.get('VITE_AUTH0_DOMAIN'),
              clientId: Env.get('VITE_AUTH0_CLIENT_ID'),
              connection: passwordRealm(),
              email,
              password,
            });

        // Auth0 already holds this username's account, but we don't know the
        // username: an earlier try that stopped after Auth0. If the password
        // opens it, it's theirs, so carry on with it.
        const reclaiming =
          !created.ok && created.reason === 'rejected'
            ? Boolean(created.accountExists)
            : false;
        if (!created.ok && created.reason === 'rejected' && !reclaiming) {
          return {
            status: 'rejected',
            message: asUsernameMessage(created.message),
          };
        }

        // Only this sign-up's details may be waiting for the new account.
        clearPendingSignupProfile();
        savePendingStudentSignup({ code, username });
        const classes = ClassroomRoutes.root();

        if (!created.ok && !reclaiming) {
          console.warn(
            `Sign-up from our form is unavailable (${created.reason === 'unavailable' ? created.detail : ''}); continuing on Auth0's page.`,
          );
          await startAuthLogin(
            { screen_hint: 'signup', login_hint: email },
            classes,
          );
          return { status: 'redirecting' };
        }

        const signedIn = await signInWithEmailAndPassword(username, password, {
          returnTo: classes,
        });
        if (signedIn.status === 'redirecting') return signedIn;

        clearPendingStudentSignup();
        return reclaiming
          ? { status: 'rejected', message: USERNAME_TAKEN }
          : {
              status: 'rejected',
              message: `Your account was created, but signing in didn’t work: ${signedIn.message} Try logging in.`,
            };
      } catch {
        return { status: 'rejected', message: SIGNUP_FAILED };
      }
    },
    [apiBase, isAuth0Loading, signInWithEmailAndPassword, startAuthLogin],
  );

  const refetchMe = meQuery.refetch;

  // A student sign-up left its class code and username in this tab: finish
  // it on the account now signed in (role, username, class). Once per page
  // load; a server error leaves it for the next load (it expires on its own),
  // anything the API refuses drops it.
  const studentSignupSentRef = useRef(false);
  useEffect(() => {
    if (studentSignupSentRef.current || !token || !meQuery.data) return;
    const pending = peekPendingStudentSignup();
    if (!pending) return;

    const email = mapMe(meQuery.data)?.email;
    if (email && email.toLowerCase() !== studentLoginEmail(pending.username)) {
      // Signed in to some other account on the way: not this sign-up's.
      clearPendingStudentSignup();
      return;
    }

    studentSignupSentRef.current = true;
    void (async () => {
      try {
        const response = await fetch(
          `${apiBase}/auth/complete-signup/student-username`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
              ...(appSessionId ? { 'X-App-Session': appSessionId } : {}),
            },
            credentials: 'include',
            body: JSON.stringify(pending),
          },
        );
        if (response.ok) {
          clearPendingStudentSignup();
          const body = SuperJSON.parse<{ classroomId?: unknown }>(
            await response.text(),
          );
          await refetchMe();
          void queryClient.invalidateQueries({ queryKey: ['classrooms'] });
          if (typeof body?.classroomId === 'string') {
            navigate(ClassroomRoutes.home({ classroomId: body.classroomId }));
          }
          return;
        }
        if (response.status < 500) {
          clearPendingStudentSignup();
          const message = await readApiError(response);
          console.error('Finishing the student sign-up failed:', message);
          showError(
            message
              ? `Your account is ready, but we couldn’t add you to the class: ${message}`
              : 'Your account is ready, but we couldn’t add you to the class. Join it with a new code from your teacher.',
          );
        }
      } catch (caught) {
        console.error('Finishing the student sign-up failed:', caught);
      }
    })();
  }, [
    apiBase,
    appSessionId,
    meQuery.data,
    navigate,
    queryClient,
    refetchMe,
    token,
  ]);

  // A sign-up from our form left its profile in this tab: save it to the
  // account now signed in. Once per page load; a server error leaves it for
  // the next load (it expires on its own), anything the API refuses drops it.
  const signupProfileSentRef = useRef(false);
  useEffect(() => {
    if (signupProfileSentRef.current || !token || !meQuery.data) return;
    const profile = peekPendingSignupProfile();
    if (!profile) return;

    const email = mapMe(meQuery.data)?.email;
    if (email && email.toLowerCase() !== profile.email.toLowerCase()) {
      // Signed in to some other account on the way: not this one's profile.
      clearPendingSignupProfile();
      return;
    }

    signupProfileSentRef.current = true;
    void (async () => {
      try {
        const response = await fetch(`${apiBase}/auth/complete-signup/artist`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            ...(appSessionId ? { 'X-App-Session': appSessionId } : {}),
          },
          credentials: 'include',
          body: JSON.stringify(profile),
        });
        if (response.ok) {
          clearPendingSignupProfile();
          await refetchMe();
          return;
        }
        if (response.status < 500) {
          clearPendingSignupProfile();
          const message = await readApiError(response);
          console.error('Saving the sign-up profile failed:', message);
          showError(
            message ??
              'Your account is ready, but we couldn’t save your profile.',
          );
        }
      } catch (caught) {
        console.error('Saving the sign-up profile failed:', caught);
      }
    })();
  }, [apiBase, appSessionId, meQuery.data, refetchMe, token]);

  const signUpAsTeacher = useCallback(
    async (input: CreateTeacherParams) => {
      if (!isAuth0Authenticated) {
        await startAuthLogin(
          { screen_hint: 'signup' },
          location.pathname + location.search,
        );
        return;
      }

      const nextToken = await ensureAccessToken();

      if (!nextToken) {
        throw new Error('Authentication token is unavailable.');
      }

      const response = await fetch(`${apiBase}/auth/complete-signup/teacher`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${nextToken}`,
          ...(appSessionId ? { 'X-App-Session': appSessionId } : {}),
        },
        credentials: 'include',
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          message?: string;
          error?: string;
        };
        const message =
          body.message || body.error || 'Unable to complete teacher signup.';
        setError(message);
        throw new Error(message);
      }

      await meQuery.refetch();
      setError(null);
    },
    [
      apiBase,
      appSessionId,
      ensureAccessToken,
      isAuth0Authenticated,
      location.pathname,
      location.search,
      meQuery,
      startAuthLogin,
    ],
  );

  const signOut = useCallback(async () => {
    // Settle what the Studio holds for this user (its open draft) while they
    // are still signed in: at most 1 s, and never throws.
    await runBeforeSignOut(1000);
    // Only now does device storage stop belonging to them.
    setLocalStoreUser(null);
    clearSession();
    setToken(null);
    setAppUser(null);

    // Keep Google auto sign-in from signing straight back in.
    await suppressGoogleAutoSelect();
    await logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  }, [clearSession, logout]);

  const dataValue = useMemo((): AuthContextData => {
    return {
      userId: appUser?.id ?? null,
      token,
      appSessionId,
      expiresAt: null,
      role: appUser?.role ?? null,
      error,
      isAuth0Loading,
      isAuth0Authenticated,
      isPending,
      isBootstrapLoading,
      appUser,
    };
  }, [
    appSessionId,
    appUser,
    error,
    isAuth0Authenticated,
    isAuth0Loading,
    isPending,
    isBootstrapLoading,
    token,
  ]);

  const value = useMemo((): AuthContextValue => {
    return {
      ...dataValue,
      setToken,
      signInWithEmailAndPassword,
      signInOnAuth0Page,
      signInWithUsernameAndPassword,
      signInWithProvider,
      signInWithGoogleHint,
      continueSignInHandoff,
      signUp,
      signUpWithEmailAndPassword,
      signUpAsClassStudent,
      signUpAsTeacher,
      signOut,
    };
  }, [
    dataValue,
    signInWithEmailAndPassword,
    signInOnAuth0Page,
    signInWithUsernameAndPassword,
    signInWithProvider,
    signInWithGoogleHint,
    continueSignInHandoff,
    signOut,
    signUp,
    signUpWithEmailAndPassword,
    signUpAsClassStudent,
    signUpAsTeacher,
  ]);

  // DEV-only: when the bypass flag is set, force an authenticated premium
  // session (keeping the real action callbacks). No-op in production — the
  // guard folds to false and this branch is eliminated (see devBypass).
  const providedValue = useMemo(
    () =>
      DEV_AUTH_BYPASS && DEV_BYPASS_AUTH_DATA
        ? { ...value, ...DEV_BYPASS_AUTH_DATA }
        : value,
    [value],
  );

  // Whom device storage belongs to (per-user drafts, tutorial progress,
  // Oracle presets): the user the app sees, the dev-bypass user included.
  // Only a user, or a sign-out Auth0 has confirmed, is published: while auth
  // is still loading, or the profile is briefly missing (a token blip, a
  // failed /auth/me), the scope stays as it is, so nothing is written under
  // 'anon' during boot and the sign-out tasks still see the outgoing user
  // (signOut and hardLogout publish null themselves, after them).
  const localStoreUserId = providedValue.appUser?.id ?? null;
  const signedOutForSure =
    !providedValue.isAuth0Loading && !providedValue.isAuth0Authenticated;
  useEffect(() => {
    if (localStoreUserId !== null) setLocalStoreUser(localStoreUserId);
    else if (signedOutForSure) setLocalStoreUser(null);
  }, [localStoreUserId, signedOutForSure]);

  return (
    <AuthContext.Provider value={providedValue}>
      {children}
    </AuthContext.Provider>
  );
};
