import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { prepareAuthBridge } from '@/auth/authBridge/client';
import {
  Dialog,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@/components/ui/dialog';
import { isMarketingHost } from '@/constants/hosts';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';
import { StudentSignUpForm } from './StudentSignUpForm';
import { AuthDialogContext, type AuthDialogMode } from './authDialogContext';

const TITLES: Record<AuthDialogMode, string> = {
  'sign-in': 'Log in to Music Atlas',
  'sign-up': 'Join Music Atlas for free',
  'student-sign-up': 'Join your class on Music Atlas',
};

/**
 * The public pages' Login and Join for Free popups: the sign-in and sign-up
 * forms of /auth/sign-in and /auth/sign-up, over the page, which is blurred
 * behind them. Nothing navigates until the form signs someone in (or creates
 * their account): a wrong password or a refused sign-up stays in the popup,
 * "Create an account" / "Log in" switch forms in place, and closing it leaves
 * the page as it was. On musicatlas.io the password checks go through the
 * app host (src/auth/authBridge) and the sign-in then finishes there (see
 * src/auth/signInHandoff.ts).
 */
export const AuthDialogProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<AuthDialogMode | null>(null);
  const value = useMemo(() => ({ mode, open: setMode }), [mode]);

  // On musicatlas.io the forms' Auth0 requests go through the app host's
  // bridge (src/auth/authBridge): load it while the visitor types.
  const opened = mode !== null;
  useEffect(() => {
    if (opened && isMarketingHost()) prepareAuthBridge();
  }, [opened]);

  return (
    <AuthDialogContext.Provider value={value}>
      {children}
      <AuthDialog mode={mode} onModeChange={setMode} />
    </AuthDialogContext.Provider>
  );
};

const AuthDialog = ({
  mode,
  onModeChange,
}: {
  mode: AuthDialogMode | null;
  onModeChange: (mode: AuthDialogMode | null) => void;
}) => {
  // The form stays on screen while the popup fades out after closing.
  const [shown, setShown] = useState<AuthDialogMode>(mode ?? 'sign-in');
  if (mode !== null && mode !== shown) setShown(mode);

  const contentRef = useRef<HTMLDivElement>(null);
  /** Set by a switch between forms, whose link the switch removes. */
  const switchedRef = useRef(false);
  const switchTo = (next: AuthDialogMode) => {
    switchedRef.current = true;
    onModeChange(next);
  };

  // Opening focuses the form's first field (Radix); a switch does the same.
  useEffect(() => {
    if (!switchedRef.current) return;
    switchedRef.current = false;
    contentRef.current?.querySelector<HTMLElement>('input, button')?.focus();
  }, [shown]);

  return (
    <Dialog
      open={mode !== null}
      onOpenChange={(open) => {
        if (!open) onModeChange(null);
      }}
    >
      <DialogPortal>
        {/* The content sits inside the overlay so a tall form scrolls with it
            (Radix's scrollable-overlay layout). */}
        <DialogOverlay className="grid place-items-center overflow-y-auto bg-black/30 p-4 backdrop-blur-md sm:p-6">
          <DialogPrimitive.Content
            ref={contentRef}
            aria-describedby={undefined}
            // `.dashboard-root` gives the forms the auth pages' tokens, and
            // the birthday calendar renders inside it.
            className="dashboard-root relative w-full max-w-[480px] rounded-2xl border bg-[#151518] px-3 pb-6 pt-10 shadow-[0_40px_72px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] duration-200 focus:outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:px-4"
            data-tab="home"
          >
            <DialogTitle className="sr-only">{TITLES[shown]}</DialogTitle>
            {shown === 'sign-up' ? (
              <SignUpForm
                popup={{
                  onSwitch: () => switchTo('sign-in'),
                  onStudent: () => switchTo('student-sign-up'),
                }}
              />
            ) : shown === 'student-sign-up' ? (
              <StudentSignUpForm
                popup={{
                  onSignUp: () => switchTo('sign-up'),
                  onSignIn: () => switchTo('sign-in'),
                }}
              />
            ) : (
              <SignInForm popup={{ onSwitch: () => switchTo('sign-up') }} />
            )}
            {/* After the form, so opening focuses the form's first field. */}
            <DialogPrimitive.Close className="absolute right-3 top-3 grid size-9 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70">
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogOverlay>
      </DialogPortal>
    </Dialog>
  );
};
