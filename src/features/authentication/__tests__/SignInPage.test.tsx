// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildSignInHandoffUrl,
  type SignInHandoff,
} from '@/auth/signInHandoff';
import { REDIRECT_WATCHDOG_MS, SignInPage } from '../SignInPage';

/**
 * A One Tap pick handed over from musicatlas.io (`#google_hint=…`) goes
 * straight on to Auth0's Google login, once, and leaves no email in the URL.
 */

const auth = vi.hoisted(() => ({
  error: null as string | null,
  isAuth0Loading: false,
  isAuth0Authenticated: false,
  signInWithGoogleHint: vi.fn(async () => {}),
  continueSignInHandoff: vi.fn(async () => {}),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuthContext: () => auth }));
vi.mock('../components/SignInForm', () => ({
  SignInForm: () => <div data-testid="sign-in-form" />,
}));

const HashProbe = () => <span data-testid="hash">{useLocation().hash}</span>;

const renderAt = (entry: string) =>
  render(
    <StrictMode>
      <MemoryRouter initialEntries={[entry]}>
        <SignInPage />
        <HashProbe />
      </MemoryRouter>
    </StrictMode>,
  );

const hintFor = (email: string, t = Date.now()) =>
  `/auth/sign-in#google_hint=${encodeURIComponent(email)}&t=${t}`;

beforeEach(() => {
  auth.error = null;
  auth.isAuth0Loading = false;
  auth.isAuth0Authenticated = false;
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SignInPage', () => {
  it('shows the form without a hint', () => {
    renderAt('/auth/sign-in?continue=%2Fstudio');
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
    expect(auth.signInWithGoogleHint).not.toHaveBeenCalled();
  });

  it('continues a fresh hint to Google once and strips it from the URL', () => {
    renderAt(hintFor('a+b@gmail.com'));
    expect(screen.getByRole('status')).toHaveTextContent('Signing you in…');
    expect(screen.queryByTestId('sign-in-form')).toBeNull();
    expect(auth.signInWithGoogleHint).toHaveBeenCalledOnce();
    expect(auth.signInWithGoogleHint).toHaveBeenCalledWith('a+b@gmail.com');
    expect(screen.getByTestId('hash').textContent).toBe('');
  });

  it('ignores a stale hint (but still strips it)', () => {
    renderAt(hintFor('ada@gmail.com', Date.now() - 10 * 60_000));
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
    expect(auth.signInWithGoogleHint).not.toHaveBeenCalled();
    expect(screen.getByTestId('hash').textContent).toBe('');
  });

  it('signs in again for someone already signed in (they picked an account)', () => {
    auth.isAuth0Authenticated = true;
    renderAt(hintFor('ada@gmail.com'));
    expect(auth.signInWithGoogleHint).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('Signing you in…');
  });

  it('falls back to the form when the attempt errors', () => {
    auth.error = 'Google sign-in failed. Please try again.';
    renderAt(hintFor('ada@gmail.com'));
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
  });
});

/**
 * The homepage popup's sign-in handed over from musicatlas.io
 * (`#sign_in=…`, see signInHandoff) goes straight on to Auth0, once, and
 * leaves nothing in the URL; from anywhere else it's ignored.
 */
describe('SignInPage with a handoff from the homepage popup', () => {
  const HANDOFF: SignInHandoff = {
    params: {
      login_ticket: 'ticket-1',
      realm: 'Username-Password-Authentication',
    },
    returnTo: '/home',
    attempt: { email: 'ada@example.com', returnTo: '/home' },
  };

  const setReferrer = (value: string) =>
    Object.defineProperty(document, 'referrer', {
      value,
      configurable: true,
    });

  const handoffAt = (t = Date.now()) =>
    new URL(buildSignInHandoffUrl(HANDOFF, t)).hash;

  beforeEach(() => setReferrer('https://musicatlas.io/'));
  afterEach(() => setReferrer(''));

  it('continues a fresh handoff once and strips it from the URL', () => {
    renderAt(`/auth/sign-in${handoffAt()}`);
    expect(screen.getByRole('status')).toHaveTextContent('Signing you in…');
    expect(auth.continueSignInHandoff).toHaveBeenCalledOnce();
    expect(auth.continueSignInHandoff).toHaveBeenCalledWith(HANDOFF);
    expect(auth.signInWithGoogleHint).not.toHaveBeenCalled();
    expect(screen.getByTestId('hash').textContent).toBe('');
  });

  it('ignores one from anywhere but the marketing host (but still strips it)', () => {
    setReferrer('https://evil.example/');
    renderAt(`/auth/sign-in${handoffAt()}`);
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
    expect(auth.continueSignInHandoff).not.toHaveBeenCalled();
    expect(screen.getByTestId('hash').textContent).toBe('');
  });

  it('ignores a stale one', () => {
    renderAt(`/auth/sign-in${handoffAt(Date.now() - 10 * 60_000)}`);
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
    expect(auth.continueSignInHandoff).not.toHaveBeenCalled();
  });

  it('does not wait for Auth0 to start up', () => {
    // Its silent session check can take up to a minute.
    auth.isAuth0Loading = true;
    renderAt(`/auth/sign-in${handoffAt()}`);
    expect(auth.continueSignInHandoff).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('Signing you in…');
  });

  it('signs in again for someone already signed in (maybe as someone else)', () => {
    auth.isAuth0Authenticated = true;
    renderAt(`/auth/sign-in${handoffAt()}`);
    expect(auth.continueSignInHandoff).toHaveBeenCalledOnce();
    expect(screen.queryByTestId('sign-in-form')).toBeNull();
  });

  describe('when the redirect never leaves', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('shows the form again instead of a spinner', () => {
      renderAt(`/auth/sign-in${handoffAt()}`);
      act(() => vi.advanceTimersByTime(REDIRECT_WATCHDOG_MS - 1));
      expect(screen.getByRole('status')).toHaveTextContent('Signing you in…');
      act(() => vi.advanceTimersByTime(1));
      expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
      expect(auth.continueSignInHandoff).toHaveBeenCalledOnce();
    });
  });
});
