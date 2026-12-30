import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiErrorMessage } from '@/auth/apiError';
import { usernameProblem } from '@/auth/studentLogin';
import {
  CLASS_CODE_LENGTH,
  lookUpClassCode,
  normalizeClassCode,
  type ClassCodeClassroom,
} from '@/auth/studentSignup';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { cn } from '@/components/utilities';
import { Env } from '@/constants/env';
import {
  AutofillProgression,
  EmailMelody,
  FailureProgression,
  PasswordMelody,
} from '@/constants/musicalConstants';
import {
  AuthRoutes,
  ClassroomRoutes,
  LegalRoutes,
  ProfileRoutes,
} from '@/constants/routes';
import { useAuthContext } from '@/contexts/AuthContext';
import { hasStudentExperience } from '@/contexts/AuthContext/roles';
import { useJoinClassroom } from '@/hooks/data';
import { useMusicalForm } from '@/hooks/useMusicalForm';
import { AuthAlert } from '@/layouts/AuthLayout/AuthAlert';
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BUTTON,
  AUTH_TEXT_LINK,
} from '@/layouts/AuthLayout/authStyles';
import { AuthFormSwitch, legalLinkTarget } from './AuthFormSwitch';

/**
 * Set when the student sign-up is shown in the homepage popup (AuthDialog)
 * rather than on its own page: its links switch the popup's form instead.
 */
export type StudentFormPopup = {
  /** Back to the ordinary sign-up form. */
  onSignUp: () => void;
  onSignIn: () => void;
};

type Field = 'username' | 'password' | 'confirmPassword';
const FIELDS: Field[] = ['username', 'password', 'confirmPassword'];
type Values = Record<Field, string>;
type Problems = Partial<Record<Field, string>>;

const EMPTY: Values = { username: '', password: '', confirmPassword: '' };

/** Marks a field the form turned down. */
const INVALID = 'ring-1 ring-danger-light/70';

/** Code slots: big enough to read, and 8 of them fit a 320px screen. */
const CODE_SLOT =
  'h-12 w-10 border-white/15 bg-white/[0.04] text-lg font-medium uppercase text-white max-[359px]:w-8 max-sm:w-9';

const problemsOf = (values: Values): Problems => {
  const problems: Problems = {};
  const username = usernameProblem(values.username);
  if (username) problems.username = username;
  if (!values.password) problems.password = 'Choose a password.';
  if (!values.confirmPassword) {
    problems.confirmPassword = 'Type your password again.';
  } else if (values.password && values.confirmPassword !== values.password) {
    problems.confirmPassword = 'The passwords don’t match.';
  }
  return problems;
};

/** The `?code=` a join link (Invite students, its QR code) carries. */
const codeFromSearch = (search: string) => {
  const code = normalizeClassCode(
    new URLSearchParams(search).get('code') ?? '',
  );
  return code.length === CLASS_CODE_LENGTH ? code : '';
};

const FieldRow = ({
  id,
  label,
  problem,
  hint,
  children,
}: {
  id: string;
  label: string;
  problem?: string;
  hint?: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5 text-left">
    <label className="px-1 text-sm text-white/70" htmlFor={id}>
      {label}
    </label>
    {children}
    {problem ? (
      <p id={`${id}-problem`} className="px-1 text-xs text-danger-lighter">
        {problem}
      </p>
    ) : hint ? (
      <p id={`${id}-hint`} className="px-1 text-xs text-white/45">
        {hint}
      </p>
    ) : null}
  </div>
);

/** The class the code opened, above the account fields. */
const JoiningCard = ({ classroom }: { classroom: ClassCodeClassroom }) => (
  <div className="w-full rounded-2xl border bg-white/[0.04] px-5 py-4 text-left">
    <p className="text-xs uppercase tracking-[0.14em] text-white/45">Joining</p>
    <p className="mt-1 truncate text-lg text-white">{classroom.name}</p>
    <p className="text-sm text-white/55">with {classroom.teacherName}</p>
  </div>
);

/**
 * The student sign-up: `/auth/join/student`, and "I am a student" on the
 * sign-up form (page and popup).
 *
 * First the class code the teacher is showing (they make one on their class
 * page; it lasts 10 minutes). Only a code that works lets the student on, to
 * an account of just a username and a password: no email, name or birthday.
 * The account is created with Auth0 from the page and signed straight in,
 * then joins the class (AuthContext.signUpAsClassStudent). The student signs
 * in later with the username.
 *
 * Someone already signed in (a join link opened in the app) joins the class
 * with their own account instead.
 */
export const StudentSignUpForm = ({
  popup,
}: { popup?: StudentFormPopup } = {}) => {
  const { appUser, role, signUpAsClassStudent } = useAuthContext();
  const location = useLocation();
  const navigate = useNavigate();
  const apiBase = Env.get('VITE_MUSIC_ATLAS_API_URL', { nullable: true }) ?? '';
  // The popup never has a signed-in visitor (see AuthDialog), so only the
  // page joins with an existing account.
  const signedIn = Boolean(appUser) && !popup;

  const [code, setCode] = useState(() =>
    popup ? '' : codeFromSearch(location.search),
  );
  const [classroom, setClassroom] = useState<ClassCodeClassroom | null>(null);
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  const [values, setValues] = useState<Values>(EMPTY);
  const [problems, setProblems] = useState<Problems>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const join = useJoinClassroom();

  const ids: Record<Field, string> = {
    username: useId(),
    password: useId(),
    confirmPassword: useId(),
  };
  const codeLabelId = useId();
  const controls = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
  const codeInputRef = useRef<HTMLInputElement>(null);

  const textSounds = useMusicalForm({
    typingMelody: EmailMelody,
    failureProgression: FailureProgression,
    autofillProgression: AutofillProgression,
  });
  const passwordSounds = useMusicalForm({
    typingMelody: PasswordMelody,
    autofillProgression: AutofillProgression,
  });
  const playFailure = textSounds.playFailureProgression;

  // Back from Auth0 via the back button (page restored from bfcache).
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const checkCode = async (typed: string) => {
    const normalized = normalizeClassCode(typed);
    if (normalized.length !== CLASS_CODE_LENGTH) {
      setCodeError(`Class codes are ${CLASS_CODE_LENGTH} letters and numbers.`);
      playFailure();
      return;
    }
    setCodeError(null);
    setChecking(true);
    const result = await lookUpClassCode(apiBase, normalized);
    setChecking(false);
    if (result.ok) {
      setClassroom(result.value);
      textSounds.playSuccessProgression();
      return;
    }
    setCodeError(result.message);
    playFailure();
  };

  // A join link's code is checked as the page opens.
  const linkCodeRef = useRef(code);
  useEffect(() => {
    if (linkCodeRef.current) void checkCode(linkCodeRef.current);
    // Once, for the code the page opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A new step starts at its first field.
  useEffect(() => {
    if (!classroom) codeInputRef.current?.focus();
    else if (!signedIn) controls.current.username?.focus();
  }, [classroom, signedIn]);

  const onCodeChange = (next: string) => {
    setCode(normalizeClassCode(next));
    setCodeError(null);
    textSounds.playTypingNote();
  };

  const onCodeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checking) void checkCode(code);
  };

  const chooseAnotherCode = () => {
    setClassroom(null);
    setCode('');
    setFormError(null);
    join.reset();
  };

  const setValue = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setProblems((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  };

  const inputProps = (field: Field) => {
    const sounds = field === 'username' ? textSounds : passwordSounds;
    const problem = problems[field];
    return {
      id: ids[field],
      ref: (node: HTMLInputElement | null) => {
        controls.current[field] = node;
      },
      value: values[field],
      'aria-invalid': problem ? true : undefined,
      'aria-describedby': problem
        ? `${ids[field]}-problem`
        : field === 'username'
          ? `${ids[field]}-hint`
          : undefined,
      className: cn(AUTH_INPUT, problem && INVALID),
      ...sounds.createInputProps((event: ChangeEvent<HTMLInputElement>) =>
        setValue(field, event.target.value),
      ),
    };
  };

  const onAccountSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !classroom) return;

    const found = problemsOf(values);
    setProblems(found);
    const first = FIELDS.find((field) => found[field]);
    if (first) {
      controls.current[first]?.focus();
      playFailure();
      return;
    }

    setFormError(null);
    setPending(true);
    void signUpAsClassStudent({
      code: classroom.code,
      username: values.username.trim(),
      password: values.password,
    }).then((result) => {
      if (result.status === 'redirecting') return;
      setPending(false);
      playFailure();
      if (result.step === 'code') {
        setClassroom(null);
        setCode('');
        setCodeError(result.message);
        return;
      }
      setFormError(result.message);
    });
  };

  const onJoin = () => {
    if (!classroom) return;
    join.mutate(
      { code: classroom.code },
      {
        onSuccess: (joined) => {
          textSounds.playSuccessProgression();
          navigate(ClassroomRoutes.home({ classroomId: joined.classroomId }));
        },
        onError: () => playFailure(),
      },
    );
  };

  const signInLink = (
    <p className="text-sm text-white/55">
      Already have an account?{' '}
      <AuthFormSwitch
        popup={popup && { onSwitch: popup.onSignIn }}
        disabled={pending}
        to={{ pathname: AuthRoutes.signIn(), search: location.search }}
      >
        Log in
      </AuthFormSwitch>
    </p>
  );

  // ── 1. The class code ─────────────────────────────────────────────────────
  if (!classroom) {
    return (
      <div className="flex animate-fade-in-bottom flex-col items-center px-2 py-2 text-center sm:px-4 sm:py-4">
        <h1 className="text-balance text-[2.25rem] font-normal leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.75rem]">
          Join your class
        </h1>
        <p className="mt-3 max-w-[340px] text-base text-white/55">
          Type the class code your teacher is showing.
        </p>

        <form
          className="mt-8 flex w-full max-w-[400px] flex-col items-center gap-3"
          noValidate
          onSubmit={onCodeSubmit}
        >
          <fieldset
            className="flex w-full min-w-0 flex-col items-center gap-3"
            disabled={checking}
          >
            <span id={codeLabelId} className="sr-only">
              Class code
            </span>
            <InputOTP
              ref={codeInputRef}
              aria-labelledby={codeLabelId}
              aria-invalid={codeError ? true : undefined}
              containerClassName="justify-center gap-2 max-[359px]:gap-1"
              maxLength={CLASS_CODE_LENGTH}
              pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={onCodeChange}
              onComplete={(value: string) => void checkCode(value)}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className={CODE_SLOT}
                  />
                ))}
              </InputOTPGroup>
              <InputOTPGroup>
                {[4, 5, 6, 7].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className={CODE_SLOT}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>

            <button type="submit" className={cn(AUTH_PRIMARY_BUTTON, 'mt-3')}>
              Continue
            </button>
          </fieldset>

          {codeError && <AuthAlert className="w-full">{codeError}</AuthAlert>}
        </form>

        <p aria-live="polite" className="mt-4 min-h-5 text-sm text-white/55">
          {checking ? 'Checking the code…' : ''}
        </p>

        <div className="mt-4 flex flex-col items-center gap-2">
          {!signedIn && (
            <p className="text-sm text-white/55">
              Not a student?{' '}
              {popup ? (
                <button
                  type="button"
                  className={AUTH_TEXT_LINK}
                  onClick={popup.onSignUp}
                >
                  Create a regular account
                </button>
              ) : (
                <Link className={AUTH_TEXT_LINK} to={AuthRoutes.signUp()}>
                  Create a regular account
                </Link>
              )}
            </p>
          )}
          {!signedIn && signInLink}
        </div>
      </div>
    );
  }

  // ── Already signed in: join with this account ─────────────────────────────
  if (signedIn) {
    const canJoin = hasStudentExperience(role);
    return (
      <div className="flex animate-fade-in-bottom flex-col items-center px-2 py-2 text-center sm:px-4 sm:py-4">
        <h1 className="text-balance text-[2.25rem] font-normal leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.75rem]">
          Join your class
        </h1>
        <div className="mt-8 flex w-full max-w-[400px] flex-col items-center gap-3">
          <JoiningCard classroom={classroom} />
          {canJoin ? (
            <button
              type="button"
              className={AUTH_PRIMARY_BUTTON}
              disabled={join.isPending}
              onClick={onJoin}
            >
              {join.isPending ? 'Joining…' : 'Join this class'}
            </button>
          ) : (
            <AuthAlert className="w-full">
              Only student accounts can join a class. Log out, then join with a
              student account.
            </AuthAlert>
          )}
          {join.error && (
            <AuthAlert className="w-full">
              {apiErrorMessage(
                join.error,
                'We couldn’t add you to the class. Please try again.',
              )}
            </AuthAlert>
          )}
          <button
            type="button"
            className={cn(AUTH_TEXT_LINK, 'text-sm text-white/55')}
            onClick={chooseAnotherCode}
          >
            Use a different code
          </button>
          <Link
            className={cn(AUTH_TEXT_LINK, 'text-sm text-white/55')}
            to={ProfileRoutes.root()}
          >
            Back to Music Atlas
          </Link>
        </div>
      </div>
    );
  }

  // ── 2. The student account ────────────────────────────────────────────────
  return (
    <div className="flex animate-fade-in-bottom flex-col items-center px-2 py-2 text-center sm:px-4 sm:py-4">
      <h1 className="text-balance text-[2.25rem] font-normal leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.75rem]">
        Create your student account
      </h1>

      <div className="mt-8 flex w-full max-w-[400px] flex-col items-center gap-3">
        <JoiningCard classroom={classroom} />

        <form className="w-full" noValidate onSubmit={onAccountSubmit}>
          <fieldset
            className="flex w-full min-w-0 flex-col gap-3"
            disabled={pending}
          >
            <FieldRow
              id={ids.username}
              label="Username"
              problem={problems.username}
              hint="You’ll log in with this. Letters, numbers, - and _."
            >
              <input
                type="text"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={40}
                {...inputProps('username')}
              />
            </FieldRow>

            <FieldRow
              id={ids.password}
              label="Password"
              problem={problems.password}
            >
              <input
                type="password"
                name="new-password"
                autoComplete="new-password"
                {...inputProps('password')}
              />
            </FieldRow>

            <FieldRow
              id={ids.confirmPassword}
              label="Confirm password"
              problem={problems.confirmPassword}
            >
              <input
                type="password"
                name="confirm-password"
                autoComplete="new-password"
                {...inputProps('confirmPassword')}
              />
            </FieldRow>

            <button type="submit" className={cn(AUTH_PRIMARY_BUTTON, 'mt-1')}>
              Create account
            </button>
          </fieldset>
        </form>

        {formError && (
          <AuthAlert className="w-full">
            <span className="whitespace-pre-wrap">{formError}</span>
          </AuthAlert>
        )}

        <button
          type="button"
          className={cn(AUTH_TEXT_LINK, 'mt-1 text-sm text-white/55')}
          disabled={pending}
          onClick={chooseAnotherCode}
        >
          Use a different code
        </button>
        {signInLink}
      </div>

      <p aria-live="polite" className="mt-4 min-h-5 text-sm text-white/55">
        {pending ? 'Creating your account…' : ''}
      </p>

      <p className="mt-8 max-w-[340px] text-xs leading-relaxed text-white/40">
        By creating an account, you agree to our{' '}
        <Link
          className={AUTH_TEXT_LINK}
          to={LegalRoutes.termsOfService()}
          {...legalLinkTarget(popup && { onSwitch: popup.onSignIn })}
        >
          Terms
        </Link>{' '}
        and{' '}
        <Link
          className={AUTH_TEXT_LINK}
          to={LegalRoutes.privacyPolicy()}
          {...legalLinkTarget(popup && { onSwitch: popup.onSignIn })}
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
};
