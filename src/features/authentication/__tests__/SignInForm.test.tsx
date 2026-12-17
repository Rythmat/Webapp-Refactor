// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { __resetGisForTests } from '@/auth/google/gis';
import { SignInForm } from '../components/SignInForm';
import { fakeCredential, installFakeGis } from './googleTestUtils';

/**
 * The sign-in page: the email/password form on top (checked with Auth0 from
 * the page), then the official Google button + One Tap when GIS is available,
 * our own Google button when it isn't, and a link to our sign-up form.
 */

const CLIENT_ID = 'test-client.apps.googleusercontent.com';

const cfg = vi.hoisted(() => ({ enabled: true }));
vi.mock('@/auth/google/config', () => ({
  GOOGLE_CLIENT_ID: 'test-client.apps.googleusercontent.com',
  isGoogleIdentityEnabled: () => cfg.enabled,
  gisStateCookieDomain: () => undefined,
  ONE_TAP_ON_MARKETING: true,
}));

const auth = vi.hoisted(() => ({
  error: null as string | null,
  isAuth0Authenticated: false,
  signInWithEmailAndPassword: vi.fn(
    async (): Promise<
      { status: 'redirecting' } | { status: 'rejected'; message: string }
    > => ({ status: 'redirecting' }),
  ),
  signInOnAuth0Page: vi.fn(async () => {}),
  signInWithProvider: vi.fn(async () => {}),
  signInWithGoogleHint: vi.fn(async () => {}),
  signUp: vi.fn(async () => {}),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuthContext: () => auth }));

const playFailure = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useMusicalForm', () => ({
  useMusicalForm: () => ({
    playFailureProgression: playFailure,
    createInputProps: (
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    ) => ({ onChange, onKeyDown: () => {} }),
  }),
}));

const renderForm = () =>
  render(
    <StrictMode>
      <MemoryRouter>
        <SignInForm />
      </MemoryRouter>
    </StrictMode>,
  );

const gsiScript = () =>
  document.head.querySelector('script[src*="accounts.google.com/gsi/client"]');

beforeEach(() => {
  cfg.enabled = true;
  auth.error = null;
  auth.isAuth0Authenticated = false;
  localStorage.clear();
  sessionStorage.clear();
  __resetGisForTests();
  delete window.google;
  gsiScript()?.remove();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('without Google Identity Services', () => {
  it('shows our own Google button, which goes to Auth0 Google login', () => {
    cfg.enabled = false;
    renderForm();

    fireEvent.click(
      screen.getByRole('button', { name: /continue with google/i }),
    );
    expect(auth.signInWithProvider).toHaveBeenCalledWith('google');
    expect(screen.getByText('Redirecting…')).toBeInTheDocument();
    expect(gsiScript()).toBeNull();
  });

  it('falls back to that button when the GIS script fails to load', async () => {
    renderForm();
    const script = gsiScript();
    expect(script).not.toBeNull();
    act(() => {
      script!.dispatchEvent(new Event('error'));
    });
    expect(
      await screen.findByRole('button', { name: /continue with google/i }),
    ).toBeInTheDocument();
  });

  it('links to our own sign-up form, not Auth0', () => {
    cfg.enabled = false;
    renderForm();
    expect(
      screen.getByRole('link', { name: 'Create an account' }),
    ).toHaveAttribute('href', '/auth/sign-up');
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('in the homepage popup, switches to sign-up in place', () => {
    cfg.enabled = false;
    const onSwitch = vi.fn();
    render(
      <MemoryRouter>
        <SignInForm popup={{ onSwitch }} />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole('link', { name: 'Create an account' }),
    ).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(onSwitch).toHaveBeenCalledOnce();
    // Terms and Privacy leave the popup as it is.
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(
      screen.getByRole('link', { name: 'Privacy Policy' }),
    ).toHaveAttribute('target', '_blank');
  });
});

describe('username or email and password', () => {
  const fill = (email: string, password: string) => {
    fireEvent.change(screen.getByLabelText('Username/Email'), {
      target: { value: email },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: password },
    });
  };

  it('sits above the Google button, with Log in under it', () => {
    cfg.enabled = false;
    renderForm();
    const order = [
      screen.getByLabelText('Username/Email'),
      screen.getByLabelText('Password'),
      screen.getByRole('button', { name: 'Log in' }),
      screen.getByRole('button', { name: /continue with google/i }),
    ];
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1].compareDocumentPosition(order[i]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    expect(
      screen.queryByRole('button', { name: 'Continue with email' }),
    ).toBeNull();
  });

  it('sends the credentials to sign in, and holds the form meanwhile', () => {
    cfg.enabled = false;
    renderForm();
    fill('  ada@example.com ', 'correct horse');
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(auth.signInWithEmailAndPassword).toHaveBeenCalledWith(
      'ada@example.com',
      'correct horse',
    );
    expect(screen.getByText('Signing you in…')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(
      screen.getByRole('button', { name: /continue with google/i }),
    ).toBeDisabled();
  });

  it('takes a username as well as an email', () => {
    cfg.enabled = false;
    renderForm();
    const field = screen.getByLabelText('Username/Email');
    // An email-type field would refuse a username before it was sent.
    expect(field).toHaveAttribute('type', 'text');
    expect(field).toHaveAttribute('autocomplete', 'username');
    fill('ada_lovelace', 'correct horse');
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(auth.signInWithEmailAndPassword).toHaveBeenCalledWith(
      'ada_lovelace',
      'correct horse',
    );
  });

  it('shows why a sign-in was turned down and goes back to the password', async () => {
    cfg.enabled = false;
    auth.signInWithEmailAndPassword.mockResolvedValueOnce({
      status: 'rejected',
      message: 'Wrong email or password.',
    });
    renderForm();
    fill('ada@example.com', 'wrong');
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Wrong email or password.',
    );
    expect(playFailure).toHaveBeenCalledOnce();
    const password = screen.getByLabelText('Password');
    expect(password).toBeEnabled();
    await waitFor(() => expect(password).toHaveFocus());

    // Typing again clears the message.
    fireEvent.change(password, { target: { value: 'right' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('opens Auth0’s page for a forgotten password, with the email filled in', () => {
    cfg.enabled = false;
    renderForm();
    fill('ada@example.com', '');
    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));
    expect(auth.signInOnAuth0Page).toHaveBeenCalledWith('ada@example.com');
    expect(auth.signInWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText('Redirecting…')).toBeInTheDocument();
  });
});

describe('with Google Identity Services', () => {
  it('renders the official button and prompts One Tap once (StrictMode)', async () => {
    const { gis, lastConfig } = installFakeGis();
    renderForm();

    await waitFor(() => expect(gis.renderButton).toHaveBeenCalled());
    expect(lastConfig()).toMatchObject({
      client_id: CLIENT_ID,
      auto_select: true,
      context: 'signin',
      itp_support: true,
      cancel_on_tap_outside: false,
    });
    expect(gis.renderButton.mock.calls.at(-1)?.[1]).toMatchObject({
      theme: 'outline',
      shape: 'pill',
      size: 'large',
      text: 'continue_with',
      width: expect.any(Number),
    });
    await waitFor(() => expect(gis.prompt).toHaveBeenCalledOnce());
    expect(
      screen.getByRole('button', { name: /trouble with google/i }),
    ).toBeInTheDocument();
  });

  it('does not auto-select right after a sign-out', async () => {
    localStorage.setItem('musicAtlas:googleAutoSelectOff', '1');
    const { gis, lastConfig } = installFakeGis();
    renderForm();
    await waitFor(() => expect(gis.initialize).toHaveBeenCalled());
    expect(lastConfig()?.auto_select).toBe(false);
  });

  it('turns a Google pick into the hinted Auth0 login', async () => {
    const { gis, respond } = installFakeGis();
    renderForm();
    await waitFor(() => expect(gis.initialize).toHaveBeenCalled());

    act(() => respond(fakeCredential('ada@gmail.com', CLIENT_ID)));
    expect(auth.signInWithGoogleHint).toHaveBeenCalledWith('ada@gmail.com');
    expect(gis.cancel).toHaveBeenCalled();
    expect(screen.getByText('Redirecting…')).toBeInTheDocument();

    // A second answer (One Tap and the button both firing) is ignored.
    act(() => respond(fakeCredential('ada@gmail.com', CLIENT_ID)));
    expect(auth.signInWithGoogleHint).toHaveBeenCalledOnce();
  });

  it('uses the plain Google login when the credential is unreadable', async () => {
    const { gis, respond } = installFakeGis();
    renderForm();
    await waitFor(() => expect(gis.initialize).toHaveBeenCalled());

    act(() => respond('not-a-token'));
    expect(auth.signInWithGoogleHint).not.toHaveBeenCalled();
    expect(auth.signInWithProvider).toHaveBeenCalledWith('google');
  });

  it('does not follow an automatic pick that comes straight back', async () => {
    sessionStorage.setItem('musicAtlas:googleLastAutoAt', String(Date.now()));
    const { gis, respond, lastConfig } = installFakeGis();
    renderForm();
    await waitFor(() => expect(gis.initialize).toHaveBeenCalled());
    expect(lastConfig()?.auto_select).toBe(false);

    act(() => respond(fakeCredential('ada@gmail.com', CLIENT_ID), 'auto'));
    expect(auth.signInWithGoogleHint).not.toHaveBeenCalled();
    expect(
      screen.getByText(/automatic sign-in didn’t finish/i),
    ).toBeInTheDocument();
  });

  it('stays off while Auth0 is signed in but the profile failed', () => {
    auth.isAuth0Authenticated = true;
    installFakeGis();
    renderForm();
    expect(
      screen.getByRole('button', { name: /continue with google/i }),
    ).toBeInTheDocument();
    expect(window.google?.accounts?.id?.initialize).not.toHaveBeenCalled();
  });
});

describe('errors', () => {
  it('shows the auth error as an alert', () => {
    cfg.enabled = false;
    auth.error = 'Login attempt failed. Please try again.';
    renderForm();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Login attempt failed. Please try again.',
    );
    // Not after a click here, so no failure chord.
    expect(playFailure).not.toHaveBeenCalled();
  });
});
