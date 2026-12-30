import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  hasGoogleHint,
  readGoogleHint,
  stripGoogleHint,
} from '@/auth/google/hintHandoff';
import {
  hasSignInHandoff,
  readSignInHandoff,
  stripSignInHandoff,
} from '@/auth/signInHandoff';
import { useAuthContext } from '@/contexts/AuthContext';
import { AuthStatus } from '@/layouts/AuthLayout/AuthStatus';
import { SignInForm } from './components/SignInForm';

/**
 * How long "Signing you in…" may stay before the form comes back. The
 * redirect normally leaves within a second.
 */
export const REDIRECT_WATCHDOG_MS = 12_000;

/**
 * `/auth/sign-in`. Normally the sign-in form. When musicatlas.io handed the
 * visitor over, it goes straight on to Auth0 instead, showing only "Signing
 * you in…": after the homepage popup's sign-in or sign-up
 * (`#sign_in=…`, see signInHandoff), or a One Tap pick on a marketing page
 * (`#google_hint=…`, see hintHandoff).
 */
export const SignInPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signInWithGoogleHint, continueSignInHandoff, error } =
    useAuthContext();

  const [handoff] = useState(() => readSignInHandoff(location.hash));
  const [hint] = useState(() =>
    handoff ? null : readGoogleHint(location.hash),
  );
  const [redirecting, setRedirecting] = useState(
    handoff !== null || hint !== null,
  );
  const startedRef = useRef(false);

  // Take the email (and ticket, and profile) out of the address bar and
  // history straight away.
  useEffect(() => {
    if (!hasGoogleHint(location.hash) && !hasSignInHandoff(location.hash)) {
      return;
    }
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: stripSignInHandoff(stripGoogleHint(location.hash)),
      },
      { replace: true },
    );
  }, [location.hash, location.pathname, location.search, navigate]);

  // Straight on, without waiting for Auth0 to start up or for a session this
  // browser already has: the visitor has just asked to sign in, perhaps as
  // someone else, and the redirect replaces that session.
  useEffect(() => {
    if ((!handoff && !hint) || startedRef.current) return;
    startedRef.current = true;
    if (handoff) void continueSignInHandoff(handoff);
    else if (hint) void signInWithGoogleHint(hint.email);
  }, [continueSignInHandoff, handoff, hint, signInWithGoogleHint]);

  // Still here long after the redirect should have left: the form, so they
  // can try again rather than wait on a spinner.
  useEffect(() => {
    if (!redirecting) return;
    const timer = window.setTimeout(
      () => setRedirecting(false),
      REDIRECT_WATCHDOG_MS,
    );
    return () => window.clearTimeout(timer);
  }, [redirecting]);

  // Back from Auth0 or Google (page restored from bfcache) or the attempt
  // failed: show the form.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setRedirecting(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    if (error) setRedirecting(false);
  }, [error]);

  return redirecting ? (
    <AuthStatus overlay label="Signing you in…" />
  ) : (
    <SignInForm />
  );
};
