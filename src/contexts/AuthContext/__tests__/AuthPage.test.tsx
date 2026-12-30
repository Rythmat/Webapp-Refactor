// @vitest-environment jsdom
/**
 * AuthPage holds /auth/* pages behind a spinner while the browser's session
 * loads, except for a sign-in handed over from musicatlas.io: that one goes
 * straight on to Auth0 (SignInPage) and replaces the session anyway.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthPage } from '../AuthPage';

const auth = vi.hoisted(() => ({
  role: null as string | null,
  appUser: null as { id: string } | null,
  isBootstrapLoading: true,
}));
vi.mock('../hooks/useAuthContext', () => ({ useAuthContext: () => auth }));
vi.mock('@/components/FullScreenLoading', () => ({
  FullScreenLoading: () => <div data-testid="loading" />,
}));

const renderAt = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthPage>
        <div data-testid="page" />
      </AuthPage>
    </MemoryRouter>,
  );

beforeEach(() => {
  auth.role = null;
  auth.appUser = null;
  auth.isBootstrapLoading = true;
});

afterEach(cleanup);

describe('AuthPage', () => {
  it('waits for the session to load', () => {
    renderAt('/auth/sign-in');
    expect(screen.getByTestId('loading')).toBeInTheDocument();
    expect(screen.queryByTestId('page')).toBeNull();
  });

  it('shows the page at once for a handoff from the homepage popup', () => {
    renderAt('/auth/sign-in#sign_in=%7B%7D&t=1');
    expect(screen.getByTestId('page')).toBeInTheDocument();
    expect(screen.queryByTestId('loading')).toBeNull();
  });

  it('shows the page at once for a One Tap pick', () => {
    renderAt('/auth/sign-in#google_hint=ada%40gmail.com&t=1');
    expect(screen.getByTestId('page')).toBeInTheDocument();
  });
});
