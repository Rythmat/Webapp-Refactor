// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SignUpForm } from '../components/SignUpForm';

/**
 * `/auth/sign-up`: our own form, in the sign-in page's look. It checks the
 * fields (passwords match, 13 or older), defaults the nickname to the first
 * name, and hands the rest to signUpWithEmailAndPassword.
 */

const auth = vi.hoisted(() => ({
  signUpWithEmailAndPassword: vi.fn(
    async (): Promise<
      { status: 'redirecting' } | { status: 'rejected'; message: string }
    > => ({ status: 'redirecting' }),
  ),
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

const THIS_YEAR = new Date().getFullYear();

const renderForm = () =>
  render(
    <MemoryRouter initialEntries={['/auth/sign-up?continue=/studio']}>
      <SignUpForm />
    </MemoryRouter>,
  );

const type = (label: RegExp | string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

/** Picks a day with the calendar: open it, choose month and year, click. */
const pickBirthday = (year: number, month: number, day: number) => {
  fireEvent.click(screen.getByRole('button', { name: /^Birthday/ }));
  const calendar = screen.getByRole('dialog', { name: 'Choose your birthday' });
  fireEvent.change(within(calendar).getByLabelText('Year'), {
    target: { value: String(year) },
  });
  fireEvent.change(within(calendar).getByLabelText('Month'), {
    target: { value: String(month - 1) },
  });
  const label = new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  fireEvent.click(within(calendar).getByRole('button', { name: label }));
};

/**
 * Lets the calendar finish closing: Radix hands focus back to the birthday
 * button on a zero-delay timer, which a person never beats but a test does.
 */
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

const fillValid = async () => {
  type('Email', 'ada@example.com');
  type('Password', 'correct horse');
  type('Confirm password', 'correct horse');
  type('Full name', 'Ada Lovelace');
  pickBirthday(2000, 3, 4);
  await settle();
};

const submit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
  });
};

beforeEach(() => {
  auth.signUpWithEmailAndPassword.mockClear();
  playFailure.mockClear();
});

afterEach(() => {
  cleanup();
});

describe('the page', () => {
  it('welcomes, with the fields in order and a way back to log in', () => {
    renderForm();
    expect(
      screen.getByRole('heading', { name: 'Welcome to Music Atlas' }),
    ).toBeInTheDocument();

    const order = [
      screen.getByLabelText('Email'),
      screen.getByLabelText('Password'),
      screen.getByLabelText('Confirm password'),
      screen.getByLabelText('Full name'),
      screen.getByRole('button', { name: /^Birthday/ }),
      screen.getByLabelText(/Nickname/),
      screen.getByRole('button', { name: 'Create account' }),
    ];
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1].compareDocumentPosition(order[i]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/sign-in?continue=/studio',
    );
    expect(screen.getByRole('link', { name: 'Terms' })).not.toHaveAttribute(
      'target',
    );
  });

  it('in the homepage popup, switches to log in in place', () => {
    const onSwitch = vi.fn();
    render(
      <MemoryRouter>
        <SignUpForm popup={{ onSwitch, onStudent: vi.fn() }} />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link', { name: 'Log in' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(onSwitch).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute(
      'target',
      '_blank',
    );
  });
});

describe('“I am a student”', () => {
  it('sits at the very top, above the welcome, and leads to the class code', () => {
    renderForm();
    const student = screen.getByRole('link', { name: /I am a student/ });
    expect(student).toHaveAttribute('href', '/auth/join/student');
    expect(
      student.compareDocumentPosition(
        screen.getByRole('heading', { name: 'Welcome to Music Atlas' }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('in the homepage popup, switches to the class code in place', () => {
    const onStudent = vi.fn();
    render(
      <MemoryRouter>
        <SignUpForm popup={{ onSwitch: vi.fn(), onStudent }} />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link', { name: /I am a student/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /I am a student/ }));
    expect(onStudent).toHaveBeenCalledOnce();
  });
});

describe('the birthday calendar', () => {
  it('fills in the chosen day and closes', () => {
    renderForm();
    pickBirthday(2000, 3, 4);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Birthday March 4, 2000' }),
    ).toBeInTheDocument();
  });

  it('can’t go past today', () => {
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: /^Birthday/ }));
    const calendar = screen.getByRole('dialog');
    expect(
      within(calendar).getByRole('button', { name: 'Next month' }),
    ).toBeDisabled();
    expect(
      within(within(calendar).getByLabelText('Year')).queryByRole('option', {
        name: String(THIS_YEAR + 1),
      }),
    ).toBeNull();
  });

  it('moves the highlighted day with the arrow keys', () => {
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: /^Birthday/ }));
    const calendar = screen.getByRole('dialog');
    fireEvent.change(within(calendar).getByLabelText('Year'), {
      target: { value: '2000' },
    });
    fireEvent.change(within(calendar).getByLabelText('Month'), {
      target: { value: '2' },
    });
    const highlighted = () =>
      within(calendar)
        .getAllByRole('button')
        .find((button) => button.getAttribute('tabindex') === '0')!;

    const start = highlighted().getAttribute('aria-label');
    fireEvent.keyDown(highlighted(), { key: 'ArrowDown' });
    expect(highlighted().getAttribute('aria-label')).not.toBe(start);
    expect(highlighted()).toHaveFocus();
  });

  it('says straight away when the birthday is under 13', () => {
    renderForm();
    pickBirthday(THIS_YEAR - 5, 1, 1);
    expect(
      screen.getByText(
        'You must be at least 13 years old to create an account.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Birthday/ })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(playFailure).toHaveBeenCalled();
  });
});

describe('creating the account', () => {
  it('sends the profile, with the first name as the nickname', async () => {
    renderForm();
    await fillValid();
    await submit();

    expect(auth.signUpWithEmailAndPassword).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'correct horse',
      fullName: 'Ada Lovelace',
      nickname: 'Ada',
      birthDate: '2000-03-04',
    });
    expect(screen.getByText('Creating your account…')).toBeInTheDocument();
  });

  it('keeps a nickname the user chose', async () => {
    renderForm();
    await fillValid();
    type(/Nickname/, 'Countess');
    await submit();
    expect(auth.signUpWithEmailAndPassword).toHaveBeenCalledWith(
      expect.objectContaining({ nickname: 'Countess' }),
    );
  });

  it('shows the first name as the nickname placeholder', () => {
    renderForm();
    type('Full name', 'Ada Lovelace');
    expect(screen.getByLabelText(/Nickname/)).toHaveAttribute(
      'placeholder',
      'Ada',
    );
    expect(screen.getByText('Leave blank to go by Ada.')).toBeInTheDocument();
  });

  it('won’t send passwords that don’t match', async () => {
    renderForm();
    await fillValid();
    type('Confirm password', 'correct hose');
    await submit();

    expect(auth.signUpWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText('Passwords don’t match.')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toHaveFocus();
  });

  it('won’t send a birthday under 13', async () => {
    renderForm();
    await fillValid();
    pickBirthday(THIS_YEAR - 12, 1, 1);
    await settle();
    await submit();

    expect(auth.signUpWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /^Birthday/ })).toHaveFocus();
  });

  it('asks for what’s missing', async () => {
    renderForm();
    await submit();
    expect(auth.signUpWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Choose your birthday.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('shows why Auth0 turned it down and lets the user try again', async () => {
    auth.signUpWithEmailAndPassword.mockResolvedValueOnce({
      status: 'rejected',
      message: 'That password is too common. Choose a different one.',
    });
    renderForm();
    await fillValid();
    await submit();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'That password is too common. Choose a different one.',
    );
    expect(
      screen.getByRole('button', { name: 'Create account' }),
    ).toBeEnabled();
    expect(playFailure).toHaveBeenCalled();
  });
});
