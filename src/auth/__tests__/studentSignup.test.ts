// @vitest-environment jsdom
import SuperJSON from 'superjson';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkStudentSignup,
  clearPendingStudentSignup,
  INVALID_CLASS_CODE,
  lookUpClassCode,
  normalizeClassCode,
  peekPendingStudentSignup,
  readPendingStudentSignup,
  savePendingStudentSignup,
} from '../studentSignup';

/**
 * The student sign-up's two public API checks (the class code, then the code
 * and username together), and the code and username kept in sessionStorage
 * across Auth0's redirect.
 */

const API = 'https://api.example';
const NOW = 1_800_000_000_000;

const fetchMock = vi.fn<typeof fetch>();

const superjson = (status: number, value: unknown) =>
  new Response(SuperJSON.stringify(value), { status });

const errorJson = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('normalizeClassCode', () => {
  it('capitalizes and drops anything but letters and digits', () => {
    expect(normalizeClassCode(' abcd-2345 ')).toBe('ABCD2345');
    expect(normalizeClassCode('ab cd 23 45')).toBe('ABCD2345');
  });
});

describe('lookUpClassCode', () => {
  it('gives the class a live code belongs to', async () => {
    const classroom = {
      code: 'ABCD2345',
      name: 'Year 9 Music',
      teacherName: 'Ms Lovelace',
      year: 2026,
    };
    fetchMock.mockResolvedValueOnce(superjson(200, classroom));

    await expect(lookUpClassCode(API, 'ABCD2345')).resolves.toEqual({
      ok: true,
      value: classroom,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      `${API}/classrooms/details/ABCD2345`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('calls any code that doesn’t work the same thing, mentioning the 10 minutes', async () => {
    fetchMock.mockResolvedValueOnce(errorJson(404, 'Invalid class code'));
    await expect(lookUpClassCode(API, 'ABCD2345')).resolves.toEqual({
      ok: false,
      status: 404,
      message: INVALID_CLASS_CODE,
    });
    expect(INVALID_CLASS_CODE).toMatch(/10 minutes/);
  });

  it('says so when Music Atlas can’t be reached', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(lookUpClassCode(API, 'ABCD2345')).resolves.toEqual({
      ok: false,
      status: 0,
      message: expect.stringMatching(/couldn’t reach Music Atlas/),
    });
  });

  it('doesn’t show a server error’s text', async () => {
    fetchMock.mockResolvedValueOnce(errorJson(500, 'PrismaClientKnownRequest'));
    const result = await lookUpClassCode(API, 'ABCD2345');
    expect(result).toMatchObject({ ok: false, status: 500 });
    expect(!result.ok && result.message).not.toMatch(/Prisma/);
  });
});

describe('checkStudentSignup', () => {
  it('posts the code and username', async () => {
    fetchMock.mockResolvedValueOnce(
      superjson(200, { ok: true, username: 'ada', classroomName: 'Year 9' }),
    );
    await expect(
      checkStudentSignup(API, { code: 'ABCD2345', username: 'ada' }),
    ).resolves.toEqual({
      ok: true,
      value: { ok: true, username: 'ada', classroomName: 'Year 9' },
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API}/auth/student-signup/check`);
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({
      code: 'ABCD2345',
      username: 'ada',
    });
  });

  it('passes on why the API turned it down', async () => {
    fetchMock.mockResolvedValueOnce(
      errorJson(409, 'That username is taken. Try another.'),
    );
    await expect(
      checkStudentSignup(API, { code: 'ABCD2345', username: 'ada' }),
    ).resolves.toEqual({
      ok: false,
      status: 409,
      message: 'That username is taken. Try another.',
    });
  });
});

describe('the pending sign-up', () => {
  const SIGNUP = { code: 'ABCD2345', username: 'Ada' };

  it('is kept for 30 minutes, then forgotten', () => {
    savePendingStudentSignup(SIGNUP, NOW);
    expect(peekPendingStudentSignup(NOW)).toEqual(SIGNUP);
    expect(peekPendingStudentSignup(NOW + 30 * 60_000)).toEqual(SIGNUP);
    expect(peekPendingStudentSignup(NOW + 30 * 60_000 + 1)).toBeNull();
    // Saved "later" than now: a clock that moved, not ours to trust.
    expect(peekPendingStudentSignup(NOW - 1)).toBeNull();
  });

  it('is cleared', () => {
    savePendingStudentSignup(SIGNUP, NOW);
    clearPendingStudentSignup();
    expect(peekPendingStudentSignup(NOW)).toBeNull();
  });

  it('ignores storage that isn’t one', () => {
    sessionStorage.setItem('musicAtlas:pendingStudentSignup', '{nope');
    expect(peekPendingStudentSignup(NOW)).toBeNull();
    sessionStorage.setItem(
      'musicAtlas:pendingStudentSignup',
      JSON.stringify({ ...SIGNUP }),
    );
    expect(peekPendingStudentSignup(NOW)).toBeNull();
  });

  it('only reads a plausible code and username', () => {
    expect(readPendingStudentSignup(SIGNUP)).toEqual(SIGNUP);
    expect(readPendingStudentSignup({ ...SIGNUP, extra: 1 })).toEqual(SIGNUP);
    for (const bad of [
      null,
      [],
      'ABCD2345',
      { ...SIGNUP, code: 'abcd2345' },
      { ...SIGNUP, code: 'ABCD234' },
      { ...SIGNUP, code: 'ABCD-2345' },
      { ...SIGNUP, username: '' },
      { ...SIGNUP, username: 'a'.repeat(65) },
      { ...SIGNUP, username: 42 },
    ]) {
      expect(readPendingStudentSignup(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});
