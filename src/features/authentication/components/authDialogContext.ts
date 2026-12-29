import { createContext, useContext } from 'react';

/**
 * The Login / Join for Free popup's state (AuthDialogProvider), apart from
 * the popup so its readers don't load the forms.
 */

/** Which form the popup shows (`student-sign-up`: "I am a student"). */
export type AuthDialogMode = 'sign-in' | 'sign-up' | 'student-sign-up';

export type AuthDialogValue = {
  /** The form on screen, or null while the popup is closed. */
  mode: AuthDialogMode | null;
  open: (mode: AuthDialogMode) => void;
};

export const AuthDialogContext = createContext<AuthDialogValue | null>(null);

/** Opens the Login / Join for Free popup (inside an AuthDialogProvider). */
export const useAuthDialog = (): AuthDialogValue => {
  const value = useContext(AuthDialogContext);
  if (!value) {
    throw new Error('useAuthDialog must be used inside <AuthDialogProvider>.');
  }
  return value;
};

/** The popup's form while it's open, else null (also outside a provider). */
export const useAuthDialogMode = () =>
  useContext(AuthDialogContext)?.mode ?? null;
