import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { hasGoogleHint } from '@/auth/google/hintHandoff';
import { hasSignInHandoff } from '@/auth/signInHandoff';
import { FullScreenLoading } from '@/components/FullScreenLoading';
import { AdminRoutes, ProfileRoutes } from '@/constants/routes';
import { isConsoleRole } from '@/features/admin/consoleRoles';
import { useAuthContext } from './hooks/useAuthContext';
import { hasStudentExperience } from './roles';

export const AuthPage = ({ children }: { children: React.ReactNode }) => {
  const { role, appUser, isBootstrapLoading } = useAuthContext();
  const navigate = useNavigate();
  // A sign-in handed over from musicatlas.io (`#sign_in=…`, `#google_hint=…`)
  // goes straight on to Auth0 (SignInPage). It must not wait here while a
  // session this browser already has loads: that session is about to be
  // replaced, and loading it can take up to a minute. Read once, because the
  // sign-in page strips the fragment straight away.
  const { hash } = useLocation();
  const [handedOver] = useState(
    () => hasSignInHandoff(hash) || hasGoogleHint(hash),
  );
  const currentPath = window.location.pathname;
  const isSignupCompletionPath =
    currentPath.startsWith('/auth/join/student') ||
    currentPath.startsWith('/auth/join/teacher');

  useEffect(() => {
    if (isBootstrapLoading || !appUser || isSignupCompletionPath) {
      return;
    }

    // Admins and content editors both live in the console; /console then routes
    // each of them to the landing page their role can actually open.
    if (isConsoleRole(role)) {
      navigate(AdminRoutes.root());
      return;
    }

    if (role === 'teacher' || hasStudentExperience(role)) {
      navigate(ProfileRoutes.root());
    }
  }, [appUser, isBootstrapLoading, isSignupCompletionPath, navigate, role]);

  if (isBootstrapLoading && !handedOver) {
    return <FullScreenLoading />;
  }

  if (!appUser || isSignupCompletionPath) {
    return <>{children}</>;
  }

  return <>{children}</>;
};
