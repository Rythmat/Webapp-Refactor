import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  isAutoSelection,
  isGoogleAutoSelectSuppressed,
  markAutoAttempt,
  shouldBlockAutoRetry,
} from '@/auth/google/autoSelect';
import {
  GOOGLE_CLIENT_ID,
  isGoogleIdentityEnabled,
} from '@/auth/google/config';
import { emailFromCredential } from '@/auth/google/credential';
import { cancelOneTap, type GisCredentialResponse } from '@/auth/google/gis';
import { useGoogleIdentity } from '@/auth/google/useGoogleIdentity';
import { cn } from '@/components/utilities';
import {
  AutofillProgression,
  EmailMelody,
  FailureProgression,
  PasswordMelody,
} from '@/constants/musicalConstants';
import { AuthRoutes, LegalRoutes } from '@/constants/routes';
import { useAuthContext } from '@/contexts/AuthContext';
import { useMusicalForm } from '@/hooks/useMusicalForm';
import { AuthAlert } from '@/layouts/AuthLayout/AuthAlert';
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BUTTON,
  AUTH_TEXT_LINK,
} from '@/layouts/AuthLayout/authStyles';
import {
  AuthFormSwitch,
  legalLinkTarget,
  type AuthFormPopup,
} from './AuthFormSwitch';
import { GoogleSignInButton } from './GoogleSignInButton';

type Pending = 'password' | 'google' | 'auth0';

/**
 * The sign-in page: email and password first, checked with Auth0 straight
 * from this form (see signInWithEmailAndPassword), then Google (One Tap
 * prompts on arrival and signs a returning user straight in; the official
 * button is always there, since One Tap can be dismissed or turned off), then
 * a link to our own sign-up form (`/auth/sign-up`, SignUpForm).
 *
 * Every way in still ends at /auth/callback with Auth0 tokens: the password
 * form's ticket and a Google pick (its email goes to Auth0's Google login as
 * `login_hint`, see signInWithGoogleHint) both ride Auth0's usual redirect.
 *
 * The homepage's Login popup (AuthDialog) shows it too, with `popup` set.
 */
export const SignInForm = ({ popup }: { popup?: AuthFormPopup } = {}) => {
  const {
    signInWithEmailAndPassword,
    signInOnAuth0Page,
    signInWithProvider,
    signInWithGoogleHint,
    error,
    isAuth0Authenticated,
  } = useAuthContext();
  const location = useLocation();

  const [pending, setPending] = useState<Pending | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  /** Why the last password sign-in was turned down. */
  const [formError, setFormError] = useState<string | null>(null);
  /** An automatic pick arrived too soon after the last one, so it wasn't followed. */
  const [autoRetryStopped, setAutoRetryStopped] = useState(false);
  const [autoSelectAllowed] = useState(
    () => !isGoogleAutoSelectSuppressed() && !shouldBlockAutoRetry(),
  );
  /** One credential at a time (One Tap and the button can both answer). */
  const handledRef = useRef(false);
  /** Only play the failure chord for errors that follow a click here. */
  const actedRef = useRef(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  /** Select the password once the form is enabled again after a rejection. */
  const reselectPasswordRef = useRef(false);
  const emailId = useId();
  const passwordId = useId();

  const emailSounds = useMusicalForm({
    typingMelody: EmailMelody,
    failureProgression: FailureProgression,
    autofillProgression: AutofillProgression,
  });
  const passwordSounds = useMusicalForm({
    typingMelody: PasswordMelody,
    autofillProgression: AutofillProgression,
  });
  const playFailureRef = useRef(emailSounds.playFailureProgression);
  useEffect(() => {
    playFailureRef.current = emailSounds.playFailureProgression;
  });

  const onCredential = useCallback(
    (response: GisCredentialResponse) => {
      if (handledRef.current) return;
      if (isAutoSelection(response.select_by)) {
        if (shouldBlockAutoRetry()) {
          setAutoRetryStopped(true);
          return;
        }
        markAutoAttempt();
      }
      handledRef.current = true;
      actedRef.current = true;
      cancelOneTap();
      setPending('google');
      const email = emailFromCredential(response.credential, GOOGLE_CLIENT_ID);
      void (email ? signInWithGoogleHint(email) : signInWithProvider('google'));
    },
    [signInWithGoogleHint, signInWithProvider],
  );

  const status = useGoogleIdentity({
    // Signed in to Auth0 but the profile failed to load: no auto-select loop.
    enabled: isGoogleIdentityEnabled() && !isAuth0Authenticated,
    load: 'now',
    oneTap: !pending,
    promptDelayMs: 150,
    autoSelect: autoSelectAllowed && !autoRetryStopped && !error,
    context: 'signin',
    itpSupport: true,
    cancelOnTapOutside: false,
    onCredential,
  });

  // Back from Auth0/Google via the back button (page restored from bfcache),
  // or the attempt failed: let the user choose again.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setPending(null);
      handledRef.current = false;
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    if (!error) return;
    setPending(null);
    handledRef.current = false;
    if (actedRef.current) playFailureRef.current();
  }, [error]);

  // Straight back to the field most likely to be wrong.
  useEffect(() => {
    if (pending || !reselectPasswordRef.current) return;
    reselectPasswordRef.current = false;
    passwordRef.current?.focus();
    passwordRef.current?.select();
  }, [pending, formError]);

  const start = (kind: Pending, action: () => Promise<void>) => {
    actedRef.current = true;
    setPending(kind);
    void action();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const address = email.trim();
    if (!address || !password) {
      setFormError('Enter your username or email and your password.');
      return;
    }
    actedRef.current = true;
    setFormError(null);
    setPending('password');
    void signInWithEmailAndPassword(address, password).then((result) => {
      if (result.status === 'redirecting') return;
      reselectPasswordRef.current = true;
      setPending(null);
      setFormError(result.message);
      playFailureRef.current();
    });
  };

  const emailInput = emailSounds.createInputProps(
    (event: ChangeEvent<HTMLInputElement>) => {
      setEmail(event.target.value);
      setFormError(null);
    },
  );
  const passwordInput = passwordSounds.createInputProps(
    (event: ChangeEvent<HTMLInputElement>) => {
      setPassword(event.target.value);
      setFormError(null);
    },
  );

  const onGoogleFallback = () =>
    start('google', () => signInWithProvider('google'));
  // Auth0's page is where password reset lives.
  const onForgotPassword = () =>
    start('auth0', () => signInOnAuth0Page(email.trim() || undefined));

  const message =
    pending === 'password'
      ? 'Signing you in…'
      : pending
        ? 'Redirecting…'
        : autoRetryStopped
          ? 'Automatic sign-in didn’t finish. Choose an option above.'
          : '';
  const shownError = formError ?? error;

  return (
    <div className="flex animate-fade-in-bottom flex-col items-center px-2 py-2 text-center sm:px-4 sm:py-4">
      <h1 className="text-4xl font-normal leading-none tracking-[-0.03em] text-white sm:text-5xl">
        Music Atlas
      </h1>
      <p className="mt-3 text-base text-white/55">
        Sign in or create your free account.
      </p>

      <div className="mt-8 flex w-full max-w-[400px] flex-col items-center gap-3">
        <form className="w-full" onSubmit={onSubmit}>
          <fieldset
            className="flex w-full min-w-0 flex-col gap-3"
            disabled={Boolean(pending)}
          >
            <div className="flex flex-col gap-1.5 text-left">
              <label className="px-1 text-sm text-white/70" htmlFor={emailId}>
                Username/Email
              </label>
              {/* Text, not email: the browser would refuse a username. */}
              <input
                id={emailId}
                className={AUTH_INPUT}
                type="text"
                inputMode="email"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                value={email}
                {...emailInput}
              />
            </div>

            <div className="flex flex-col gap-1.5 text-left">
              <div className="flex items-baseline justify-between gap-3 px-1">
                <label className="text-sm text-white/70" htmlFor={passwordId}>
                  Password
                </label>
                <button
                  type="button"
                  className={cn(AUTH_TEXT_LINK, 'text-xs text-white/55')}
                  onClick={onForgotPassword}
                >
                  Forgot password?
                </button>
              </div>
              <input
                ref={passwordRef}
                id={passwordId}
                className={AUTH_INPUT}
                type="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                {...passwordInput}
              />
            </div>

            <button type="submit" className={cn(AUTH_PRIMARY_BUTTON, 'mt-1')}>
              Log in
            </button>
          </fieldset>
        </form>

        {shownError && <AuthAlert className="w-full">{shownError}</AuthAlert>}

        <div
          aria-hidden
          className="flex w-full items-center gap-3 text-xs uppercase tracking-[0.14em] text-white/35"
        >
          <span className="h-px flex-1 bg-white/[0.08]" />
          or
          <span className="h-px flex-1 bg-white/[0.08]" />
        </div>

        <GoogleSignInButton
          status={status}
          disabled={Boolean(pending)}
          onFallbackClick={onGoogleFallback}
          onGisClick={cancelOneTap}
        />

        <p className="mt-1 text-sm text-white/55">
          New to Music Atlas?{' '}
          <AuthFormSwitch
            popup={popup}
            disabled={Boolean(pending)}
            to={{ pathname: AuthRoutes.signUp(), search: location.search }}
          >
            Create an account
          </AuthFormSwitch>
        </p>
      </div>

      <p aria-live="polite" className="mt-4 min-h-5 text-sm text-white/55">
        {message}
      </p>

      {status === 'ready' && (
        <button
          type="button"
          className={cn(AUTH_TEXT_LINK, 'mt-3 text-xs text-white/55')}
          disabled={Boolean(pending)}
          onClick={onGoogleFallback}
        >
          Trouble with Google? Try another way
        </button>
      )}

      <p className="mt-8 max-w-[340px] text-xs leading-relaxed text-white/40">
        By continuing, you agree to our{' '}
        <Link
          className={AUTH_TEXT_LINK}
          to={LegalRoutes.termsOfService()}
          {...legalLinkTarget(popup)}
        >
          Terms
        </Link>{' '}
        and{' '}
        <Link
          className={AUTH_TEXT_LINK}
          to={LegalRoutes.privacyPolicy()}
          {...legalLinkTarget(popup)}
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
};
