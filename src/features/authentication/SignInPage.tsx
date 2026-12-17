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
 * `/auth/sign-in`. Normally the sign-in form. When musicatlas.io handed the
 * visitor over, it goes straight on to Auth0 instead, showing only "Signing
 * you in…": after the homepage popup's sign-in or sign-up
 * (`#sign_in=…`, see signInHandoff), or a One Tap pick on a marketing page
 * (`#google_hint=…`, see hintHandoff).
 */
export const SignInPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    isAuth0Loading,
    isAuth0Authenticated,
    signInWithGoogleHint,
    continueSignInHandoff,
    error,
  } = useAuthContext();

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

  useEffect(() => {
    if ((!handoff && !hint) || startedRef.current || isAuth0Loading) return;
    startedRef.current = true;
    if (isAuth0Authenticated) {
      // Already signed in on this host: the auth context sends them home.
      setRedirecting(false);
      return;
    }
    if (handoff) void continueSignInHandoff(handoff);
    else if (hint) void signInWithGoogleHint(hint.email);
  }, [
    continueSignInHandoff,
    handoff,
    hint,
    isAuth0Authenticated,
    isAuth0Loading,
    signInWithGoogleHint,
  ]);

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
