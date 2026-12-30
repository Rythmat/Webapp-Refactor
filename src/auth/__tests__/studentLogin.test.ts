import { describe, expect, it } from 'vitest';
import {
  isStudentLoginEmail,
  isUsernameIdentifier,
  loginEmailFor,
  studentLoginEmail,
  usernameProblem,
} from '../studentLogin';

/**
 * Student accounts sign in with a username: Auth0 holds them under an address
 * made from it, so the sign-in form turns anything without an `@` into that.
 * Must match the API's src/auth/student-login.ts.
 */

describe('the username’s address', () => {
  it('is the username, lowercased, at the student domain', () => {
    expect(studentLoginEmail('Ada_99')).toBe('ada_99@students.musicatlas.io');
    expect(studentLoginEmail('  ada  ')).toBe('ada@students.musicatlas.io');
  });

  it('is what the sign-in form asks Auth0 for, for a username', () => {
    expect(isUsernameIdentifier('ada')).toBe(true);
    expect(loginEmailFor(' Ada ')).toBe('ada@students.musicatlas.io');
  });

  it('leaves an email as typed', () => {
    expect(isUsernameIdentifier('ada@example.com')).toBe(false);
    expect(loginEmailFor(' Ada@Example.com ')).toBe('Ada@Example.com');
  });

  it('is recognized, and nothing else is', () => {
    expect(isStudentLoginEmail('ada@students.musicatlas.io')).toBe(true);
    expect(isStudentLoginEmail('ADA@Students.MusicAtlas.io')).toBe(true);
    expect(isStudentLoginEmail('ada@musicatlas.io')).toBe(false);
    expect(isStudentLoginEmail('ada@evilstudents.musicatlas.io')).toBe(false);
    expect(isStudentLoginEmail(null)).toBe(false);
    expect(isStudentLoginEmail(undefined)).toBe(false);
  });
});

describe('usernameProblem', () => {
  it('takes 3 to 20 letters, numbers, - and _', () => {
    for (const ok of ['ada', 'Ada_Lovelace-1815', 'a'.repeat(20), ' bob ']) {
      expect(usernameProblem(ok), ok).toBeNull();
    }
  });

  it('says what is wrong', () => {
    expect(usernameProblem('')).toBe('Choose a username.');
    expect(usernameProblem('   ')).toBe('Choose a username.');
    expect(usernameProblem('ab')).toMatch(/3 to 20 characters/);
    expect(usernameProblem('a'.repeat(21))).toMatch(/3 to 20 characters/);
    expect(usernameProblem('ada lovelace')).toMatch(/no spaces/);
    expect(usernameProblem('ada@example.com')).toMatch(/only letters/);
    expect(usernameProblem('zoë')).toMatch(/only letters/);
  });
});
