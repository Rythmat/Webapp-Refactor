// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MarketingNav } from '@/features/marketing/components/MarketingNav';
import { AuthDialogProvider } from '../components/AuthDialog';
import type { AuthFormPopup } from '../components/AuthFormSwitch';

/**
 * The public nav's Login and Join for Free open the sign-in and sign-up
 * forms in a popup over the page: nothing navigates, the forms switch in
 * place, and closing it leaves the page as it was.
 */

const auth = vi.hoisted(() => ({ appUser: null as { id: string } | null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuthContext: () => auth }));

const prepareAuthBridge = vi.hoisted(() => vi.fn());
vi.mock('@/auth/authBridge/client', () => ({ prepareAuthBridge }));

// Only "which host is this page on" changes; asking about a given hostname
// keeps the real answer.
const host = vi.hoisted(() => ({ marketing: false }));
vi.mock('@/constants/hosts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/constants/hosts')>();
  return {
    ...actual,
    isMarketingHost: (hostname?: string) =>
      hostname === undefined
        ? host.marketing
        : actual.isMarketingHost(hostname),
  };
});

// The forms themselves are tested on their own; here they only need to show
// which one is up and offer the switch.
vi.mock('../components/SignInForm', () => ({
  SignInForm: ({ popup }: { popup?: AuthFormPopup }) => (
    <div data-testid="sign-in-form">
      <input aria-label="Sign-in email" />
      <button type="button" onClick={popup?.onSwitch}>
        Create an account
      </button>
    </div>
  ),
}));
vi.mock('../components/SignUpForm', () => ({
  SignUpForm: ({ popup }: { popup?: AuthFormPopup }) => (
    <div data-testid="sign-up-form">
      <input aria-label="Sign-up email" />
      <button type="button" onClick={popup?.onSwitch}>
        Log in
      </button>
    </div>
  ),
}));

const LocationProbe = () => {
  const { pathname, search, hash } = useLocation();
  return <span data-testid="location">{`${pathname}${search}${hash}`}</span>;
};

const renderNav = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <AuthDialogProvider>
        <MarketingNav framed />
        <main>Landing page</main>
        <LocationProbe />
      </AuthDialogProvider>
    </MemoryRouter>,
  );

/** The nav renders its CTAs twice (desktop and phone bars, one hidden by CSS). */
const press = (name: string) =>
  fireEvent.click(screen.getAllByRole('button', { name })[0]!);

beforeEach(() => {
  auth.appUser = null;
  host.marketing = false;
  prepareAuthBridge.mockClear();
});

afterEach(() => {
  cleanup();
});

describe('Login / Join for Free popup', () => {
  it('replaces Open with Login and Join for Free', () => {
    renderNav();
    expect(screen.getAllByRole('button', { name: 'Login' })).toHaveLength(2);
    expect(
      screen.getAllByRole('button', { name: 'Join for Free' }),
    ).toHaveLength(2);
    expect(screen.queryByRole('link', { name: 'Open' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Login opens the sign-in form over the page, without navigating', () => {
    renderNav();
    press('Login');

    const dialog = screen.getByRole('dialog', {
      name: 'Log in to Music Atlas',
    });
    expect(within(dialog).getByTestId('sign-in-form')).toBeInTheDocument();
    expect(screen.getByTestId('location').textContent).toBe('/');
    // The form's first field has the focus.
    expect(document.activeElement).toBe(
      within(dialog).getByLabelText('Sign-in email'),
    );
  });

  it('Join for Free opens the sign-up form', () => {
    renderNav();
    press('Join for Free');

    const dialog = screen.getByRole('dialog', {
      name: 'Join Music Atlas for free',
    });
    expect(within(dialog).getByTestId('sign-up-form')).toBeInTheDocument();
    expect(screen.getByTestId('location').textContent).toBe('/');
  });

  it('switches between the forms in place', () => {
    renderNav();
    press('Login');
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));

    const dialog = screen.getByRole('dialog', {
      name: 'Join Music Atlas for free',
    });
    expect(within(dialog).getByTestId('sign-up-form')).toBeInTheDocument();
    expect(document.activeElement).toBe(
      within(dialog).getByLabelText('Sign-up email'),
    );

    fireEvent.click(within(dialog).getByRole('button', { name: 'Log in' }));
    expect(
      screen.getByRole('dialog', { name: 'Log in to Music Atlas' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('location').textContent).toBe('/');
  });

  it('closes back to the page with the close button or Escape', () => {
    renderNav();
    press('Login');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Landing page')).toBeInTheDocument();

    press('Join for Free');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('location').textContent).toBe('/');
  });

  it("loads the app host's sign-in bridge when the popup opens on musicatlas.io", () => {
    host.marketing = true;
    renderNav();
    expect(prepareAuthBridge).not.toHaveBeenCalled();

    press('Login');
    expect(prepareAuthBridge).toHaveBeenCalledOnce();
    // Switching forms keeps the same popup open.
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(prepareAuthBridge).toHaveBeenCalledOnce();
  });

  it('needs no bridge on the app host', () => {
    renderNav();
    press('Login');
    expect(prepareAuthBridge).not.toHaveBeenCalled();
  });

  it('gives someone already signed in the way into the app instead', () => {
    auth.appUser = { id: 'user-1' };
    renderNav();
    expect(screen.queryByRole('button', { name: 'Login' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Join for Free' })).toBeNull();
    for (const link of screen.getAllByRole('link', { name: 'Open' })) {
      expect(link).toHaveAttribute('href', '/auth/sign-in');
    }
  });
});
