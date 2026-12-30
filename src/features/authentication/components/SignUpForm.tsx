import { GraduationCap } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/components/utilities';
import {
  AutofillProgression,
  EmailMelody,
  FailureProgression,
  PasswordMelody,
} from '@/constants/musicalConstants';
import { AuthRoutes, LegalRoutes } from '@/constants/routes';
import { useAuthContext } from '@/contexts/AuthContext';
import { useMusicalForm } from '@/hooks/useMusicalForm';
import { AuthAlert } from '@/layouts/AuthLayout/AuthAlert';
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BUTTON,
  AUTH_TEXT_LINK,
} from '@/layouts/AuthLayout/authStyles';
import {
  birthdayProblem,
  firstName,
  MAX_FULL_NAME_LENGTH,
  MAX_NICKNAME_LENGTH,
  normalizeName,
  SIGN_UP_FIELDS,
  signUpNickname,
  signUpProblems,
  type SignUpField,
  type SignUpProblems,
  type SignUpValues,
} from '../signUpProfile';
import {
  AuthFormSwitch,
  legalLinkTarget,
  type AuthFormPopup,
} from './AuthFormSwitch';
import { BirthdayPicker } from './BirthdayPicker';

const EMPTY: SignUpValues = {
  email: '',
  password: '',
  confirmPassword: '',
  fullName: '',
  birthDate: '',
  nickname: '',
};

/** Marks a field the form turned down. */
const INVALID = 'ring-1 ring-danger-light/70';

/** The popup's handlers: the other forms it can switch to. */
export type SignUpFormPopup = AuthFormPopup & {
  /** "I am a student": the student sign-up (StudentSignUpForm). */
  onStudent: () => void;
};

/** "I am a student": an outlined pill, so it doesn't compete with Create. */
const STUDENT_BUTTON =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border bg-white/[0.04] px-5 text-[15px] font-medium text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50';

/**
 * At the very top of the sign-up: students don't make this account, they
 * join with their teacher's class code (`/auth/join/student`).
 */
const StudentButton = ({
  popup,
  disabled,
}: {
  popup?: SignUpFormPopup;
  disabled: boolean;
}) => {
  const label = (
    <>
      <GraduationCap aria-hidden className="size-[18px]" />I am a student
    </>
  );
  return popup ? (
    <button
      type="button"
      className={STUDENT_BUTTON}
      disabled={disabled}
      onClick={popup.onStudent}
    >
      {label}
    </button>
  ) : (
    <Link
      className={STUDENT_BUTTON}
      aria-disabled={disabled || undefined}
      to={AuthRoutes.signUpAsStudent()}
    >
      {label}
    </Link>
  );
};

/** Label, control, then its problem (or a hint), in the sign-in form's look. */
const Field = ({
  id,
  labelId,
  label,
  optional,
  problem,
  hint,
  children,
}: {
  id: string;
  labelId?: string;
  label: string;
  optional?: boolean;
  problem?: string;
  hint?: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5 text-left">
    <label id={labelId} className="px-1 text-sm text-white/70" htmlFor={id}>
      {label}
      {optional && <span className="text-white/40"> (optional)</span>}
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

/**
 * `/auth/sign-up`: email, password (twice), full name, birthday and an
 * optional nickname, in the sign-in page's look. The account is created with
 * Auth0 from the page and signed straight in (see
 * signUpWithEmailAndPassword); the name, nickname and birthday are saved to
 * it once it's signed in. Under-13s are turned away here and again by the API.
 *
 * "I am a student", at the very top, leads to the student sign-up instead: a
 * class code, then a username and password (StudentSignUpForm).
 *
 * The homepage's Join for Free popup (AuthDialog) shows it too, with `popup`
 * set.
 */
export const SignUpForm = ({ popup }: { popup?: SignUpFormPopup } = {}) => {
  const { signUpWithEmailAndPassword } = useAuthContext();
  const location = useLocation();

  const [values, setValues] = useState<SignUpValues>(EMPTY);
  const [problems, setProblems] = useState<SignUpProblems>({});
  /** Why Auth0 (or the sign-in after it) turned the sign-up down. */
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const ids: Record<SignUpField, string> = {
    email: useId(),
    password: useId(),
    confirmPassword: useId(),
    fullName: useId(),
    birthDate: useId(),
    nickname: useId(),
  };
  const birthdayLabelId = useId();
  const controls = useRef<Partial<Record<SignUpField, HTMLElement | null>>>({});
  const bind = (field: SignUpField) => (node: HTMLElement | null) => {
    controls.current[field] = node;
  };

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

  const setValue = (field: SignUpField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setProblems((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  };

  const inputProps = (field: SignUpField) => {
    const sounds =
      field === 'password' || field === 'confirmPassword'
        ? passwordSounds
        : textSounds;
    const problem = problems[field];
    return {
      id: ids[field],
      ref: bind(field),
      value: values[field],
      'aria-invalid': problem ? true : undefined,
      'aria-describedby': problem
        ? `${ids[field]}-problem`
        : field === 'nickname'
          ? `${ids[field]}-hint`
          : undefined,
      className: cn(AUTH_INPUT, problem && INVALID),
      ...sounds.createInputProps((event: ChangeEvent<HTMLInputElement>) =>
        setValue(field, event.target.value),
      ),
    };
  };

  // Said as soon as a birthday is picked, rather than on submit.
  const onBirthDate = (value: string) => {
    setValue('birthDate', value);
    const problem = birthdayProblem(value);
    if (problem) {
      setProblems((current) => ({ ...current, birthDate: problem }));
      playFailure();
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const found = signUpProblems(values);
    setProblems(found);
    const first = SIGN_UP_FIELDS.find((field) => found[field]);
    if (first) {
      controls.current[first]?.focus();
      playFailure();
      return;
    }

    setFormError(null);
    setPending(true);
    void signUpWithEmailAndPassword({
      email: values.email.trim(),
      password: values.password,
      fullName: normalizeName(values.fullName),
      nickname: signUpNickname(values.nickname, values.fullName),
      birthDate: values.birthDate,
    }).then((result) => {
      if (result.status === 'redirecting') return;
      setPending(false);
      setFormError(result.message);
      playFailure();
    });
  };

  const defaultNickname = firstName(values.fullName);

  return (
    <div className="flex animate-fade-in-bottom flex-col items-center px-2 py-2 text-center sm:px-4 sm:py-4">
      <div className="mb-8 w-full max-w-[400px]">
        <StudentButton popup={popup} disabled={pending} />
      </div>

      <h1 className="text-balance text-[2.25rem] font-normal leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.75rem]">
        Welcome to Music Atlas
      </h1>
      <p className="mt-3 text-base text-white/55">Create your free account.</p>

      <div className="mt-8 flex w-full max-w-[400px] flex-col items-center gap-3">
        <form className="w-full" noValidate onSubmit={onSubmit}>
          <fieldset
            className="flex w-full min-w-0 flex-col gap-3"
            disabled={pending}
          >
            <Field id={ids.email} label="Email" problem={problems.email}>
              <input
                type="email"
                name="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                {...inputProps('email')}
              />
            </Field>

            <Field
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
            </Field>

            <Field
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
            </Field>

            <Field
              id={ids.fullName}
              label="Full name"
              problem={problems.fullName}
            >
              <input
                type="text"
                name="name"
                autoComplete="name"
                maxLength={MAX_FULL_NAME_LENGTH}
                {...inputProps('fullName')}
              />
            </Field>

            <Field
              id={ids.birthDate}
              labelId={birthdayLabelId}
              label="Birthday"
              problem={problems.birthDate}
            >
              <BirthdayPicker
                id={ids.birthDate}
                labelId={birthdayLabelId}
                value={values.birthDate}
                onChange={onBirthDate}
                invalid={Boolean(problems.birthDate)}
                describedBy={
                  problems.birthDate ? `${ids.birthDate}-problem` : undefined
                }
                disabled={pending}
                buttonRef={bind('birthDate')}
              />
            </Field>

            <Field
              id={ids.nickname}
              label="Nickname"
              optional
              problem={problems.nickname}
              hint={
                defaultNickname
                  ? `Leave blank to go by ${defaultNickname}.`
                  : 'Leave blank to go by your first name.'
              }
            >
              <input
                type="text"
                name="nickname"
                autoComplete="nickname"
                maxLength={MAX_NICKNAME_LENGTH}
                placeholder={defaultNickname || undefined}
                {...inputProps('nickname')}
              />
            </Field>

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

        <p className="mt-1 text-sm text-white/55">
          Already have an account?{' '}
          <AuthFormSwitch
            popup={popup}
            disabled={pending}
            to={{ pathname: AuthRoutes.signIn(), search: location.search }}
          >
            Log in
          </AuthFormSwitch>
        </p>
      </div>

      <p aria-live="polite" className="mt-4 min-h-5 text-sm text-white/55">
        {pending ? 'Creating your account…' : ''}
      </p>

      <p className="mt-8 max-w-[340px] text-xs leading-relaxed text-white/40">
        By creating an account, you agree to our{' '}
        <Link
          className={AUTH_TEXT_LINK}
          to={LegalRoutes.termsOfService()}
          {...legalLinkTarget(popup)}
        >
          Terms
        </Link>{' '}
        and{' '}
        <Link
          className={AUTH_TEXT_LINK}
          to={LegalRoutes.privacyPolicy()}
          {...legalLinkTarget(popup)}
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
};
