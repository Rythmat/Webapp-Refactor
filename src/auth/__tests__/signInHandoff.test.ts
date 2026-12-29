import { describe, expect, it } from 'vitest';
import {
  buildSignInHandoffUrl,
  hasSignInHandoff,
  readSignInHandoff,
  SIGN_IN_HANDOFF_MAX_AGE_MS,
  stripSignInHandoff,
  type SignInHandoff,
} from '../signInHandoff';

/**
 * The homepage popup's sign-in, carried from musicatlas.io to the app host:
 * only fresh, well-formed payloads that came from the marketing host count.
 */

const NOW = 1_800_000_000_000;
const MARKETING = 'https://musicatlas.io/';

const TICKET_SIGN_IN: SignInHandoff = {
  params: {
    login_ticket: 'tkt-123_abc',
    realm: 'Username-Password-Authentication',
  },
  returnTo: '/home',
  attempt: { email: 'ada@example.com', returnTo: '/home' },
};

const SIGN_UP: SignInHandoff = {
  ...TICKET_SIGN_IN,
  signupProfile: {
    email: 'ada@example.com',
    fullName: 'Ada Lovelace',
    nickname: 'Ada',
    birthDate: '1990-12-10',
  },
};

const STUDENT_SIGN_UP: SignInHandoff = {
  params: {
    login_ticket: 'tkt-456_def',
    realm: 'Username-Password-Authentication',
  },
  returnTo: '/classroom',
  attempt: { email: 'ada@students.musicatlas.io', returnTo: '/classroom' },
  studentSignup: { code: 'ABCD2345', username: 'Ada' },
};

const hashOf = (url: string) => new URL(url).hash;

const handoffHash = (handoff: unknown, t = NOW) =>
  `#${new URLSearchParams({ sign_in: JSON.stringify(handoff), t: String(t) })}`;

const read = (hash: string, referrer = MARKETING, now = NOW) =>
  readSignInHandoff(hash, { now, referrer });

describe('buildSignInHandoffUrl', () => {
  it("points at the app host's sign-in page", () => {
    const url = new URL(buildSignInHandoffUrl(TICKET_SIGN_IN, NOW));
    expect(url.origin).toBe('https://app.musicatlas.io');
    expect(url.pathname).toBe('/auth/sign-in');
    // Nothing in the query: it would reach the server's logs.
    expect(url.search).toBe('');
  });

  it('round-trips through readSignInHandoff', () => {
    for (const handoff of [TICKET_SIGN_IN, SIGN_UP, STUDENT_SIGN_UP]) {
      const hash = hashOf(buildSignInHandoffUrl(handoff, NOW));
      expect(read(hash)).toEqual(handoff);
    }
  });

  it('round-trips a redirect without a ticket (Google, Auth0 page)', () => {
    const handoff: SignInHandoff = {
      params: { screen_hint: 'login', connection: 'google-oauth2' },
      returnTo: '/home',
    };
    expect(read(hashOf(buildSignInHandoffUrl(handoff, NOW)))).toEqual(handoff);
  });

  it('keeps names outside ASCII', () => {
    const handoff: SignInHandoff = {
      ...SIGN_UP,
      signupProfile: { ...SIGN_UP.signupProfile!, fullName: 'Zoë Ōkubo' },
    };
    expect(read(hashOf(buildSignInHandoffUrl(handoff, NOW)))).toEqual(handoff);
  });
});

describe('readSignInHandoff', () => {
  const hash = handoffHash(TICKET_SIGN_IN);

  it('takes a handoff from the marketing host (www too)', () => {
    expect(read(hash, 'https://musicatlas.io/')).toEqual(TICKET_SIGN_IN);
    expect(read(hash, 'https://www.musicatlas.io/features/studio')).toEqual(
      TICKET_SIGN_IN,
    );
  });

  it('ignores one that came from anywhere else, or from nowhere', () => {
    expect(read(hash, '')).toBeNull();
    expect(read(hash, 'https://evil.example/')).toBeNull();
    expect(read(hash, 'https://musicatlas.io.evil.example/')).toBeNull();
    expect(read(hash, 'https://app.musicatlas.io/')).toBeNull();
    expect(read(hash, 'http://musicatlas.io/')).toBeNull();
    expect(read(hash, 'not a url')).toBeNull();
  });

  it('expires', () => {
    expect(read(hash, MARKETING, NOW + SIGN_IN_HANDOFF_MAX_AGE_MS)).toEqual(
      TICKET_SIGN_IN,
    );
    expect(
      read(hash, MARKETING, NOW + SIGN_IN_HANDOFF_MAX_AGE_MS + 1),
    ).toBeNull();
    expect(read(hash, MARKETING, NOW - 60_000)).toBeNull();
    expect(read(handoffHash(TICKET_SIGN_IN, Number.NaN))).toBeNull();
    expect(read(`#sign_in=${encodeURIComponent('{}')}`)).toBeNull();
  });

  it('ignores a fragment without one, or one that is not JSON', () => {
    expect(read('')).toBeNull();
    expect(read('#google_hint=a%40b.c&t=1')).toBeNull();
    expect(read(`#sign_in=%7Bnope&t=${NOW}`)).toBeNull();
    expect(read(handoffHash([TICKET_SIGN_IN]))).toBeNull();
    expect(read(handoffHash('x'.repeat(9_000)))).toBeNull();
  });

  it('turns down anything off its whitelist', () => {
    const bad: unknown[] = [
      { ...TICKET_SIGN_IN, returnTo: '//evil.example/' },
      { ...TICKET_SIGN_IN, returnTo: '/\\evil.example/' },
      { ...TICKET_SIGN_IN, returnTo: 'https://evil.example/' },
      { ...TICKET_SIGN_IN, returnTo: undefined },
      { ...TICKET_SIGN_IN, params: undefined },
      { ...TICKET_SIGN_IN, params: { screen_hint: 'register' } },
      { ...TICKET_SIGN_IN, params: { connection: 'github' } },
      { ...TICKET_SIGN_IN, params: { login_ticket: 'a b' } },
      { ...TICKET_SIGN_IN, params: { login_ticket: '' } },
      { ...TICKET_SIGN_IN, params: { login_hint: 42 } },
      // A ticket without the attempt it belongs to.
      { ...TICKET_SIGN_IN, attempt: undefined },
      { ...TICKET_SIGN_IN, attempt: { email: 'a@b.c', returnTo: '//x' } },
      {
        ...SIGN_UP,
        signupProfile: { ...SIGN_UP.signupProfile, birthDate: 'soon' },
      },
      { ...SIGN_UP, signupProfile: { ...SIGN_UP.signupProfile, fullName: '' } },
      {
        ...STUDENT_SIGN_UP,
        studentSignup: { code: 'not-a-code', username: 'Ada' },
      },
      { ...STUDENT_SIGN_UP, studentSignup: { code: 'ABCD2345' } },
      { ...STUDENT_SIGN_UP, studentSignup: 'ABCD2345' },
    ];
    for (const payload of bad) {
      expect(read(handoffHash(payload)), JSON.stringify(payload)).toBeNull();
    }
  });

  it('drops keys it does not know', () => {
    const payload = {
      ...TICKET_SIGN_IN,
      extra: 'x',
      params: { ...TICKET_SIGN_IN.params, prompt: 'none', redirect_uri: 'x' },
    };
    expect(read(handoffHash(payload))).toEqual(TICKET_SIGN_IN);
  });
});

describe('hasSignInHandoff / stripSignInHandoff', () => {
  it('finds and strips the handoff, keeping anything else', () => {
    const hash = `${handoffHash(TICKET_SIGN_IN)}&keep=1`;
    expect(hasSignInHandoff(hash)).toBe(true);
    expect(stripSignInHandoff(hash)).toBe('#keep=1');
    expect(stripSignInHandoff(handoffHash(TICKET_SIGN_IN))).toBe('');
    expect(hasSignInHandoff('#keep=1')).toBe(false);
  });
});
