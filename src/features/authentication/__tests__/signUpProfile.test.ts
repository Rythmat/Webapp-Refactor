import { describe, expect, it } from 'vitest';
import {
  ageOn,
  birthdayProblem,
  firstName,
  parseIsoDate,
  signUpNickname,
  signUpProblems,
  toIsoDate,
  type SignUpValues,
} from '../signUpProfile';

/** The sign-up form's rules: the age limit, the nickname, the field checks. */

const TODAY = new Date(2026, 11, 17); // 17 Dec 2026, local

const VALID: SignUpValues = {
  email: 'ada@example.com',
  password: 'correct horse',
  confirmPassword: 'correct horse',
  fullName: 'Ada Lovelace',
  birthDate: '2000-03-04',
  nickname: '',
};

describe('dates', () => {
  it('round-trips a local calendar date', () => {
    expect(toIsoDate(new Date(2000, 2, 4))).toBe('2000-03-04');
    expect(parseIsoDate('2000-03-04')).toEqual(new Date(2000, 2, 4));
  });

  it('turns down days the month doesn’t have', () => {
    expect(parseIsoDate('2001-02-29')).toBeNull();
    expect(parseIsoDate('2004-02-29')).not.toBeNull();
    expect(parseIsoDate('4 March 2000')).toBeNull();
  });

  it('counts a year only once the birthday has come', () => {
    expect(ageOn(new Date(2013, 11, 18), TODAY)).toBe(12);
    expect(ageOn(new Date(2013, 11, 17), TODAY)).toBe(13);
  });
});

describe('birthdayProblem', () => {
  it('accepts someone who turns 13 today', () => {
    expect(birthdayProblem('2013-12-17', TODAY)).toBeNull();
  });

  it('turns down anyone under 13', () => {
    expect(birthdayProblem('2013-12-18', TODAY)).toBe(
      'You must be at least 13 years old to create an account.',
    );
    expect(birthdayProblem('2020-01-01', TODAY)).toMatch(/at least 13/);
  });

  it('asks for a birthday, and a real one', () => {
    expect(birthdayProblem('', TODAY)).toBe('Choose your birthday.');
    expect(birthdayProblem('1899-12-31', TODAY)).toBe('Choose a valid date.');
    expect(birthdayProblem('2027-01-01', TODAY)).toMatch(/future/);
  });
});

describe('nickname', () => {
  it('defaults to the first name', () => {
    expect(firstName('  Ada   King Lovelace ')).toBe('Ada');
    expect(signUpNickname('', 'Ada Lovelace')).toBe('Ada');
    expect(signUpNickname('   ', 'Ada Lovelace')).toBe('Ada');
  });

  it('keeps one the user chose', () => {
    expect(signUpNickname('  The  Countess ', 'Ada Lovelace')).toBe(
      'The Countess',
    );
  });
});

describe('signUpProblems', () => {
  it('has nothing to say about a complete form', () => {
    expect(signUpProblems(VALID, TODAY)).toEqual({});
  });

  it('names each field that needs fixing', () => {
    expect(
      signUpProblems(
        {
          email: 'ada@',
          password: 'one',
          confirmPassword: 'two',
          fullName: '  ',
          birthDate: '2015-06-01',
          nickname: 'x'.repeat(51),
        },
        TODAY,
      ),
    ).toEqual({
      email: 'Enter a valid email address.',
      confirmPassword: 'Passwords don’t match.',
      fullName: 'Enter your full name.',
      birthDate: 'You must be at least 13 years old to create an account.',
      nickname: 'Use at most 50 characters.',
    });
  });

  it('asks for every required field', () => {
    expect(
      Object.keys(
        signUpProblems(
          {
            ...VALID,
            email: '',
            password: '',
            confirmPassword: '',
            fullName: '',
            birthDate: '',
          },
          TODAY,
        ),
      ),
    ).toEqual([
      'email',
      'password',
      'confirmPassword',
      'fullName',
      'birthDate',
    ]);
  });
});
