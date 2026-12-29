// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { ClassCodeClassroom } from '@/auth/studentSignup';
import { StudentSignUpForm } from '../components/StudentSignUpForm';

/**
 * `/auth/join/student` ("I am a student"): a class code first, and only a
 * code that works opens the account step, which asks for a username and a
 * password twice, nothing else. Someone already signed in joins the class
 * with their own account instead.
 */

const CLASSROOM: ClassCodeClassroom = {
  code: 'ABCD2345',
  name: 'Year 9 Music',
  teacherName: 'Ms Lovelace',
  year: 2026,
};

type SignUpResult =
  | { status: 'redirecting' }
  | { status: 'rejected'; message: string; step?: 'code' };

const auth = vi.hoisted(() => ({
  appUser: null as null | { id: string },
  role: null as null | string,
  signUpAsClassStudent: vi.fn(),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuthContext: () => auth }));

const join = vi.hoisted(() => ({
  mutate: vi.fn(),
  reset: vi.fn(),
  isPending: false,
  error: null as unknown,
}));
vi.mock('@/hooks/data', () => ({ useJoinClassroom: () => join }));

const lookUp = vi.hoisted(() => vi.fn());
vi.mock('@/auth/studentSignup', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/auth/studentSignup')>()),
  lookUpClassCode: lookUp,
}));

vi.mock('@/hooks/useMusicalForm', () => ({
  useMusicalForm: () => ({
    playFailureProgression: vi.fn(),
    playSuccessProgression: vi.fn(),
    playTypingNote: vi.fn(),
    createInputProps: (
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    ) => ({ onChange, onKeyDown: () => {} }),
  }),
}));

const renderForm = (path = '/auth/join/student') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/auth/join/student" element={<StudentSignUpForm />} />
        <Route path="/classrooms/:classroomId" element={<p>Class home</p>} />
      </Routes>
    </MemoryRouter>,
  );

const typeCode = async (code: string) => {
  await act(async () => {
    fireEvent.change(screen.getByLabelText('Class code'), {
      target: { value: code },
    });
  });
};

const submitCode = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  });
};

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const toAccountStep = async () => {
  renderForm();
  await typeCode('abcd2345');
  await screen.findByRole('heading', { name: 'Create your student account' });
};

const createAccount = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
  });
};

// input-otp looks for password managers' badges over the code; jsdom has no
// layout to ask.
beforeAll(() => {
  document.elementFromPoint ??= () => null;
});

beforeEach(() => {
  auth.appUser = null;
  auth.role = null;
  auth.signUpAsClassStudent.mockReset();
  auth.signUpAsClassStudent.mockResolvedValue({
    status: 'redirecting',
  } satisfies SignUpResult);
  join.mutate.mockReset();
  join.reset.mockReset();
  join.error = null;
  lookUp.mockReset();
  lookUp.mockResolvedValue({ ok: true, value: CLASSROOM });
});

afterEach(() => {
  cleanup();
});

describe('the class code', () => {
  it('comes first, and a code that works opens the account step', async () => {
    renderForm();
    expect(
      screen.getByRole('heading', { name: 'Join your class' }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Username')).toBeNull();

    // Typed in lower case; checked as the student finishes typing it.
    await typeCode('abcd2345');
    expect(lookUp).toHaveBeenCalledWith(expect.any(String), 'ABCD2345');

    expect(
      await screen.findByRole('heading', {
        name: 'Create your student account',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Year 9 Music')).toBeInTheDocument();
    expect(screen.getByText('with Ms Lovelace')).toBeInTheDocument();
  });

  it('keeps the student on the code when it doesn’t work', async () => {
    lookUp.mockResolvedValue({
      ok: false,
      status: 404,
      message: 'That code isn’t working.',
    });
    renderForm();
    await typeCode('ABCD2345');

    expect(
      await screen.findByText('That code isn’t working.'),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Username')).toBeNull();
  });

  it('wants all 8 characters', async () => {
    renderForm();
    await typeCode('ABC');
    await submitCode();
    expect(
      screen.getByText('Class codes are 8 letters and numbers.'),
    ).toBeInTheDocument();
    expect(lookUp).not.toHaveBeenCalled();
  });

  it('checks a join link’s code as the page opens', async () => {
    renderForm('/auth/join/student?code=abcd-2345');
    expect(
      await screen.findByRole('heading', {
        name: 'Create your student account',
      }),
    ).toBeInTheDocument();
    expect(lookUp).toHaveBeenCalledWith(expect.any(String), 'ABCD2345');
  });
});

describe('the student account', () => {
  it('asks for a username and a password twice, nothing else', async () => {
    await toAccountStep();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Email/)).toBeNull();
    expect(screen.queryByLabelText('Full name')).toBeNull();
    expect(screen.queryByLabelText(/Nickname/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Birthday/ })).toBeNull();
  });

  it('turns down a username that won’t do, or passwords that don’t match', async () => {
    await toAccountStep();
    type('Username', 'ada lovelace');
    type('Password', 'correct horse');
    type('Confirm password', 'correct hose');
    await createAccount();

    expect(screen.getByText(/no spaces/)).toBeInTheDocument();
    expect(screen.getByText('The passwords don’t match.')).toBeInTheDocument();
    expect(auth.signUpAsClassStudent).not.toHaveBeenCalled();
  });

  it('creates the account with the code', async () => {
    await toAccountStep();
    type('Username', ' Ada_99 ');
    type('Password', 'correct horse');
    type('Confirm password', 'correct horse');
    await createAccount();

    expect(auth.signUpAsClassStudent).toHaveBeenCalledWith({
      code: 'ABCD2345',
      username: 'Ada_99',
      password: 'correct horse',
    });
    expect(screen.getByText('Creating your account…')).toBeInTheDocument();
  });

  it('shows why the account couldn’t be made', async () => {
    auth.signUpAsClassStudent.mockResolvedValue({
      status: 'rejected',
      message: 'That username is taken. Try another.',
    } satisfies SignUpResult);
    await toAccountStep();
    type('Username', 'ada');
    type('Password', 'correct horse');
    type('Confirm password', 'correct horse');
    await createAccount();

    expect(
      screen.getByText('That username is taken. Try another.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });

  it('goes back to the code when it stopped working meanwhile', async () => {
    auth.signUpAsClassStudent.mockResolvedValue({
      status: 'rejected',
      message: 'That code has expired.',
      step: 'code',
    } satisfies SignUpResult);
    await toAccountStep();
    type('Username', 'ada');
    type('Password', 'correct horse');
    type('Confirm password', 'correct horse');
    await createAccount();

    expect(
      screen.getByRole('heading', { name: 'Join your class' }),
    ).toBeInTheDocument();
    expect(screen.getByText('That code has expired.')).toBeInTheDocument();
  });

  it('can start over with a different code', async () => {
    await toAccountStep();
    fireEvent.click(
      screen.getByRole('button', { name: 'Use a different code' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Join your class' }),
    ).toBeInTheDocument();
  });
});

describe('already signed in', () => {
  it('a student joins the class with their own account', async () => {
    auth.appUser = { id: 'u1' };
    auth.role = 'student';
    join.mutate.mockImplementation(
      (_input, options: { onSuccess: (j: { classroomId: string }) => void }) =>
        options.onSuccess({ classroomId: 'class-1' }),
    );
    renderForm();
    await typeCode('ABCD2345');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Join this class' }),
    );
    expect(join.mutate).toHaveBeenCalledWith(
      { code: 'ABCD2345' },
      expect.anything(),
    );
    expect(screen.getByText('Class home')).toBeInTheDocument();
  });

  it('anyone else is told only student accounts can join', async () => {
    auth.appUser = { id: 'u1' };
    auth.role = 'teacher';
    renderForm();
    await typeCode('ABCD2345');

    expect(
      await screen.findByText(/Only student accounts can join a class/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Join this class' }),
    ).toBeNull();
  });
});
