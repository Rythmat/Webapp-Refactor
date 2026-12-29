import { describe, expect, it } from 'vitest';
import { formatCountdown, liveClassCodeOf } from '../useClassCode';

/**
 * A class code works for 10 minutes. The API only sends `code` while it's
 * live; the page also ends it the moment `codeExpiresAt` passes.
 */

const NOW = 1_800_000_000_000;
const inMs = (ms: number) => new Date(NOW + ms);

describe('liveClassCodeOf', () => {
  it('gives a code that hasn’t expired, with whole seconds left', () => {
    expect(
      liveClassCodeOf({ code: 'ABCD2345', codeExpiresAt: inMs(600_000) }, NOW),
    ).toEqual({
      code: 'ABCD2345',
      expiresAt: inMs(600_000),
      secondsLeft: 600,
    });
    // Part of a second left still shows as one.
    expect(
      liveClassCodeOf({ code: 'ABCD2345', codeExpiresAt: inMs(1) }, NOW)
        ?.secondsLeft,
    ).toBe(1);
  });

  it('takes the expiry as the API’s string too', () => {
    expect(
      liveClassCodeOf(
        {
          code: 'ABCD2345',
          codeExpiresAt: inMs(90_000).toISOString() as unknown as Date,
        },
        NOW,
      )?.secondsLeft,
    ).toBe(90);
  });

  it('gives nothing once it expires, or when there is none', () => {
    expect(
      liveClassCodeOf({ code: 'ABCD2345', codeExpiresAt: inMs(0) }, NOW),
    ).toBeNull();
    expect(
      liveClassCodeOf({ code: 'ABCD2345', codeExpiresAt: inMs(-1) }, NOW),
    ).toBeNull();
    expect(liveClassCodeOf({ code: '', codeExpiresAt: inMs(60) }, NOW)).toBe(
      null,
    );
    expect(
      liveClassCodeOf({ code: 'ABCD2345', codeExpiresAt: null }, NOW),
    ).toBe(null);
    expect(liveClassCodeOf(undefined, NOW)).toBeNull();
  });
});

describe('formatCountdown', () => {
  it('is m:ss', () => {
    expect(formatCountdown(600)).toBe('10:00');
    expect(formatCountdown(599)).toBe('9:59');
    expect(formatCountdown(61)).toBe('1:01');
    expect(formatCountdown(9)).toBe('0:09');
    expect(formatCountdown(0)).toBe('0:00');
  });
});
