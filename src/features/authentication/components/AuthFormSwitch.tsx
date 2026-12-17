import type { ReactNode } from 'react';
import { Link, type To } from 'react-router-dom';
import { cn } from '@/components/utilities';
import { AUTH_TEXT_LINK } from '@/layouts/AuthLayout/authStyles';

/**
 * Set when a sign-in or sign-up form is shown in the homepage popup
 * (AuthDialog) rather than on its own page.
 */
export type AuthFormPopup = {
  /** Switch the popup to the other form ("Create an account" / "Log in"). */
  onSwitch: () => void;
};

/**
 * "Create an account" / "Log in": on the page, a link to the other form's
 * page; in the popup, a switch to the other form, so nothing navigates.
 */
export const AuthFormSwitch = ({
  popup,
  to,
  disabled,
  children,
}: {
  popup?: AuthFormPopup;
  to: To;
  disabled: boolean;
  children: ReactNode;
}) =>
  popup ? (
    <button
      type="button"
      className={AUTH_TEXT_LINK}
      disabled={disabled}
      onClick={popup.onSwitch}
    >
      {children}
    </button>
  ) : (
    <Link
      className={cn(
        AUTH_TEXT_LINK,
        disabled && 'pointer-events-none opacity-50',
      )}
      aria-disabled={disabled || undefined}
      to={to}
    >
      {children}
    </Link>
  );

/** From the popup, Terms and Privacy open in a new tab so it stays as it was. */
export const legalLinkTarget = (popup?: AuthFormPopup) =>
  popup ? ({ target: '_blank', rel: 'noreferrer' } as const) : {};
