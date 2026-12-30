import { describe, expect, it } from 'vitest';
import {
  BEAT_REWARD,
  clockRuns,
  COUNT_IN_BEATS,
  initialTrialState,
  MAX_BEATS,
  MAX_STRIKES,
  nextBeatIsDownbeat,
  pickActivity,
  START_BEATS,
  TRIAL_ACTIVITIES,
  trialReducer,
  type TrialAction,
  type TrialActivity,
  type TrialState,
} from '../ToneTrial/toneTrialRules';

// ── Tone Trial's rules (owner, 2026-12-30) ──────────────────────────────────
// Board Choice, Chord Press and Chord Connection as one game: a challenge at
// random, up until it's answered right; the trial ends when the clock runs
// out or on the third wrong answer.
//
// Run: npx vitest run src/components/Games/__tests__/toneTrialRules.test.ts

const run = (state: TrialState, ...actions: TrialAction[]) =>
  actions.reduce(trialReducer, state);
const beats = (n: number): TrialAction[] =>
  Array.from({ length: n }, () => ({ type: 'beat' }));

/** A trial counted in, its first challenge up. */
const playing = (activity: TrialActivity = 'boardChoice') =>
  run(
    initialTrialState(),
    { type: 'start', activity },
    ...beats(COUNT_IN_BEATS + 1),
  );

describe('Tone Trial’s rules', () => {
  it('draws each of the three activities', () => {
    expect(pickActivity(() => 0)).toBe('boardChoice');
    expect(pickActivity(() => 0.5)).toBe('chordPress');
    expect(pickActivity(() => 0.99)).toBe('chordConnection');
    // Math.random's top end can't fall off the list.
    expect(TRIAL_ACTIVITIES).toContain(pickActivity(() => 1));
  });

  it('counts in four clicks, then starts the clock on the next beat', () => {
    let state = run(initialTrialState(), {
      type: 'start',
      activity: 'chordPress',
    });
    expect(state.phase).toBe('countIn');
    expect(clockRuns(state)).toBe(true);
    state = run(state, ...beats(COUNT_IN_BEATS));
    expect(state.phase).toBe('countIn');
    expect(state.countInBeat).toBe(COUNT_IN_BEATS);
    expect(state.beatsLeft).toBe(START_BEATS);
    state = run(state, { type: 'beat' });
    expect(state.phase).toBe('playing');
    expect(state.challenge.activity).toBe('chordPress');
    expect(state.beatsLeft).toBe(START_BEATS - 1);
  });

  it('ends when the beats run out', () => {
    const state = run(playing(), ...beats(START_BEATS - 2));
    expect(state.phase).toBe('playing');
    expect(state.beatsLeft).toBe(1);
    const over = run(state, { type: 'beat' });
    expect(over.phase).toBe('over');
    expect(over.end).toBe('time');
    expect(clockRuns(over)).toBe(false);
  });

  it('ends on the third wrong answer, the challenge up till then', () => {
    let state = run(playing(), { type: 'wrong' }, { type: 'wrong' });
    expect(state.phase).toBe('playing');
    expect(state.strikes).toBe(2);
    expect(state.challenge.id).toBe(playing().challenge.id);
    state = run(state, { type: 'wrong' });
    expect(state.strikes).toBe(MAX_STRIKES);
    expect(state.phase).toBe('over');
    expect(state.end).toBe('strikes');
    // Nothing counts after it ends.
    expect(run(state, { type: 'solved', bpm: 100 }).score).toBe(0);
  });

  it('scores the tempo for a solve and earns beats back, up to the cap', () => {
    const start = run(playing('chordPress'), ...beats(20));
    const solved = run(start, { type: 'solved', bpm: 90 });
    expect(solved.score).toBe(90);
    expect(solved.solved).toBe(1);
    expect(solved.beatsLeft).toBe(start.beatsLeft + BEAT_REWARD.chordPress);
    // Chord Connection's twelve would overflow a near-full bank.
    const full = run(playing('chordConnection'), { type: 'solved', bpm: 60 });
    expect(full.beatsLeft).toBe(MAX_BEATS);
  });

  it('holds the clock between a solve and the next challenge', () => {
    const solved = run(playing(), { type: 'solved', bpm: 100 });
    expect(solved.advancing).toBe(true);
    expect(clockRuns(solved)).toBe(false);
    // A stray beat or answer meanwhile changes nothing.
    expect(run(solved, { type: 'beat' })).toEqual(solved);
    expect(run(solved, { type: 'wrong' })).toEqual(solved);
    const next = run(solved, { type: 'next', activity: 'chordConnection' });
    expect(next.advancing).toBe(false);
    expect(next.challenge).toEqual({
      id: solved.challenge.id + 1,
      activity: 'chordConnection',
    });
    expect(clockRuns(next)).toBe(true);
  });

  it('starts again fresh, and goes back to the start screen', () => {
    const over = run(playing(), ...beats(START_BEATS));
    expect(over.phase).toBe('over');
    const again = run(over, { type: 'start', activity: 'boardChoice' });
    expect(again).toMatchObject({
      phase: 'countIn',
      beatsLeft: START_BEATS,
      strikes: 0,
      score: 0,
      solved: 0,
      end: null,
    });
    // A new challenge id, so the board mounts fresh.
    expect(again.challenge.id).toBeGreaterThan(over.challenge.id);
    expect(run(over, { type: 'reset' }).phase).toBe('ready');
  });

  it('accents the count-in’s first click and each bar of the bank', () => {
    let state = run(initialTrialState(), {
      type: 'start',
      activity: 'boardChoice',
    });
    const accents: boolean[] = [];
    for (let i = 0; i < COUNT_IN_BEATS + 9; i++) {
      accents.push(nextBeatIsDownbeat(state));
      state = trialReducer(state, { type: 'beat' });
    }
    expect(accents).toEqual([
      // One, two, three, four…
      true,
      false,
      false,
      false,
      // …and the trial's first bar, and its second.
      true,
      false,
      false,
      false,
      true,
      false,
      false,
      false,
      true,
    ]);
  });
});
