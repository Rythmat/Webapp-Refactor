import type { SignInHandoff } from '@/auth/signInHandoff';
import { GetAuthMeData } from '../MusicAtlasContext/musicAtlas.generated';

/**
 * An ACCOUNT role. Not to be confused with the several scoped `editor` roles
 * elsewhere in the app — a classroom co-teacher (ClassroomTeacherRole) and a
 * collab-room member (CollabRole) both use that word for something unrelated.
 * Compare against this union through the helpers in features/admin/consoleRoles
 * rather than by writing `role === 'editor'` inline, so the account meaning
 * stays greppable. Likewise `student` and `artist` go through
 * hasStudentExperience (./roles).
 */
export type UserRole = 'admin' | 'teacher' | 'student' | 'editor' | 'artist';

export type AuthOrganization = {
  id: string;
  auth0OrgId: string | null;
  slug: string | null;
  name: string;
};

export type AuthOrganizationMembership = {
  id: string;
  organizationId: string;
  role: string;
  status: string;
  organization: AuthOrganization;
  createdAt: Date;
  updatedAt: Date;
};

export type AuthAppUser = Omit<GetAuthMeData, 'role'> & {
  role: UserRole;
  auth0Sub: string | null;
  avatarUrl: string | null;
  organizations: AuthOrganizationMembership[];
};

export type AuthContextData = {
  userId: string | null;
  token: string | null;
  appSessionId: string | null;
  expiresAt: number | null;
  error: string | null;
  role: UserRole | null;
  isAuth0Loading: boolean;
  isAuth0Authenticated: boolean;
  isPending: boolean;
  isBootstrapLoading: boolean;
  appUser: AuthAppUser | null;
};

export type CreateTeacherParams = {
  code: string;
  nickname: string;
  fullName: string;
};

/** What the student sign-up form sends (see signUpAsClassStudent). */
export type ClassStudentSignUpInput = {
  /** A live class code, already checked and normalized. */
  code: string;
  username: string;
  password: string;
};

/** How a student sign-up went. */
export type ClassStudentSignUpResult =
  | { status: 'redirecting' }
  /**
   * Turned down: `message` is for the student. `step: 'code'` when the class
   * code stopped working, so the form goes back to ask for a new one.
   */
  | { status: 'rejected'; message: string; step?: 'code' };

/** What the sign-up form sends (see signUpWithEmailAndPassword). */
export type PasswordSignUpInput = {
  email: string;
  password: string;
  fullName: string;
  /** Already defaulted to the first name when the user left it empty. */
  nickname: string;
  /** `YYYY-MM-DD`. */
  birthDate: string;
};

/** How an email/password sign-in went. */
export type PasswordSignInResult =
  /** On its way to Auth0 (and back to /auth/callback). */
  | { status: 'redirecting' }
  /** Turned down (wrong password, blocked, …): `message` is for the user. */
  | { status: 'rejected'; message: string };

export type AuthContextActions = {
  setToken: (token: string | null) => void;
  /**
   * Checks the credentials with Auth0 and signs in through the usual redirect
   * without showing Auth0's page (see src/auth/passwordLogin.ts). Where that
   * can't work, continues on Auth0's page with the email filled in.
   * `identifier` is an email or a student's username (src/auth/studentLogin.ts);
   * `returnTo` is where the app goes once signed in (default: as for any
   * sign-in from this page).
   */
  signInWithEmailAndPassword: (
    identifier: string,
    password: string,
    options?: { returnTo?: string },
  ) => Promise<PasswordSignInResult>;
  /**
   * Auth0's own sign-in page (where password reset lives), with `email`
   * filled in when given.
   */
  signInOnAuth0Page: (email?: string) => Promise<void>;
  signInWithUsernameAndPassword: (
    username: string,
    password: string,
  ) => Promise<void>;
  signInWithProvider: (provider: 'google' | 'apple') => Promise<void>;
  /** Auth0 Google login with `email` as `login_hint` (after One Tap / the GIS button). */
  signInWithGoogleHint: (
    email: string,
    options?: { returnTo?: string },
  ) => Promise<void>;
  /**
   * On the app host, finishes a sign-in the homepage popup started on
   * musicatlas.io (see src/auth/signInHandoff.ts).
   */
  continueSignInHandoff: (handoff: SignInHandoff) => Promise<void>;
  /** Sign-up on Auth0's page (the class and teacher join pages use it). */
  signUp: () => Promise<void>;
  /**
   * Creates the account with Auth0 from our own form, then signs in like
   * signInWithEmailAndPassword. The name, nickname and birthday are saved to
   * the new account once it's signed in (see src/auth/passwordSignup.ts).
   * Where our form can't create the account, continues on Auth0's sign-up
   * page with the email filled in.
   */
  signUpWithEmailAndPassword: (
    input: PasswordSignUpInput,
  ) => Promise<PasswordSignInResult>;
  /**
   * The student sign-up: a username and password for a class code the form
   * already checked. Creates the account with Auth0 from our form (under the
   * username's address), signs in, then makes it a student in the class
   * (see src/auth/studentSignup.ts).
   */
  signUpAsClassStudent: (
    input: ClassStudentSignUpInput,
  ) => Promise<ClassStudentSignUpResult>;
  signUpAsTeacher: (input: CreateTeacherParams) => Promise<void>;
  signOut: () => Promise<void>;
};

export type AuthContextValue = AuthContextData & AuthContextActions;
