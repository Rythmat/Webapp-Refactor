// @vitest-environment jsdom
/**
 * /auth/callback: an error from Auth0 after a sign-in from our password form
 * (the browser dropped Auth0's cross-origin cookie) is recovered by going on
 * to Auth0's page with the email; any other error is shown with a way out.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  markTicketAttempt,
  peekTicketAttempt,
  ticketsUnsupported,
} from '@/auth/passwordLogin';
import { AuthCallbackPage } from '../AuthCallbackPage';

const loginWithRedirect = vi.hoisted(() => vi.fn(async () => {}));
vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({ error: undefined, loginWithRedirect }),
}));

vi.mock('@/contexts/AuthContext/hooks/useAuthContext', () => ({
  useAuthContext: () => ({ error: null }),
}));

vi.mock('@/constants/env', () => ({
  Env: { get: () => 'tenant.us.auth0.com' },
}));

const renderPage = () =>
  render(
    <StrictMode>
      <MemoryRouter>
        <AuthCallbackPage />
      </MemoryRouter>
    </StrictMode>,
  );

const COOKIE_ERROR =
  '/auth/callback?error=access_denied&error_description=Unable%20to%20configure%20verification%20page.&state=abc';

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  loginWithRedirect.mockClear();
});

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('AuthCallbackPage', () => {
  it('continues on Auth0’s page when a password-form sign-in couldn’t finish', () => {
    markTicketAttempt({ email: 'ada@example.com', returnTo: '/studio' });
    window.history.replaceState({}, '', COOKIE_ERROR);
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Continuing to sign in…',
    );
    expect(screen.queryByRole('alert')).toBeNull();
    expect(loginWithRedirect).toHaveBeenCalledOnce();
    expect(loginWithRedirect).toHaveBeenCalledWith({
      appState: { returnTo: '/studio' },
      authorizationParams: {
        screen_hint: 'login',
        login_hint: 'ada@example.com',
      },
    });
    expect(ticketsUnsupported('tenant.us.auth0.com')).toBe(true);
    expect(peekTicketAttempt()).toBeNull();
  });

  it('shows other callback errors as before', () => {
    window.history.replaceState({}, '', COOKIE_ERROR);
    renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to configure verification page.',
    );
    expect(loginWithRedirect).not.toHaveBeenCalled();
    expect(ticketsUnsupported('tenant.us.auth0.com')).toBe(false);
  });
});
