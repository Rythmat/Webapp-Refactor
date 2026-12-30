// ── Tone Trial's rules ─────────────────────────────────────────────────────
// Board Choice, Chord Press and Chord Connection as one arcade game (owner,
// 2026-12-30): each challenge is one of the three, drawn at random, and it
// stays up until it is answered right. A trial ends when its clock runs out
// or on the third wrong answer.
//
// The clock is a bank of beats that ticks at the tempo chosen on the start
// screen, with the metronome: a faster tempo drains it faster and makes each
// solve worth more (the tempo is its points, as Board Choice's was). A solve
// adds beats back, more for the longer activities. Pure, so the page only
// dispatches.

export type TrialActivity = 'boardChoice' | 'chordPress' | 'chordConnection';

export const TRIAL_ACTIVITIES: readonly TrialActivity[] = [
  'boardChoice',
  'chordPress',
  'chordConnection',
];

/** The tempos a trial plays at: the Studio's tempo control, 60 to 120. */
export const MIN_BPM = 60;
export const MAX_BPM = 120;
export const DEFAULT_BPM = 100;

export const COUNT_IN_BEATS = 4;
/** The bank a trial starts with, eight bars, and the most it can hold. */
export const START_BEATS = 32;
export const MAX_BEATS = 32;
export const MAX_STRIKES = 3;

/** Beats a solve earns back: a bar for one pick, more for the longer two. */
export const BEAT_REWARD: Record<TrialActivity, number> = {
  boardChoice: 4,
  chordPress: 8,
  chordConnection: 12,
};

/** Each of the three equally likely, every challenge. */
export function pickActivity(
  random: () => number = Math.random,
): TrialActivity {
  const i = Math.floor(random() * TRIAL_ACTIVITIES.length);
  return TRIAL_ACTIVITIES[
    Math.min(Math.max(i, 0), TRIAL_ACTIVITIES.length - 1)
  ];
}

export type TrialPhase = 'ready' | 'countIn' | 'playing' | 'over';

export interface TrialChallenge {
  /** Counts up with every challenge, so each one mounts fresh. */
  id: number;
  activity: TrialActivity;
}

export interface TrialState {
  phase: TrialPhase;
  /** Count-in clicks so far. */
  countInBeat: number;
  beatsLeft: number;
  strikes: number;
  score: number;
  solved: number;
  challenge: TrialChallenge;
  /** Between a solve and the next challenge: the clock holds. */
  advancing: boolean;
  /** Why it ended, once it has. */
  end: 'time' | 'strikes' | null;
}

export type TrialAction =
  /** Start (or play again): the count-in, then the given first challenge. */
  | { type: 'start'; activity: TrialActivity }
  /** One beat of the clock. */
  | { type: 'beat' }
  | { type: 'wrong' }
  | { type: 'solved'; bpm: number }
  | { type: 'next'; activity: TrialActivity }
  /** Back to the start screen. */
  | { type: 'reset' };

export const initialTrialState = (
  activity: TrialActivity = 'boardChoice',
): TrialState => ({
  phase: 'ready',
  countInBeat: 0,
  beatsLeft: START_BEATS,
  strikes: 0,
  score: 0,
  solved: 0,
  challenge: { id: 0, activity },
  advancing: false,
  end: null,
});

/** Whether a challenge is up and taking answers. */
export const answering = (state: TrialState): boolean =>
  state.phase === 'playing' && !state.advancing;

/** Whether the clock is running: counting in, or a challenge is up. */
export const clockRuns = (state: TrialState): boolean =>
  state.phase === 'countIn' || answering(state);

/**
 * Whether the clock's next beat is a downbeat, for the metronome's accent:
 * the count-in's first click, then each beat that starts a bar of the bank
 * (the dots are drawn in bars of four).
 */
export const nextBeatIsDownbeat = (state: TrialState): boolean =>
  state.phase === 'countIn' && state.countInBeat < COUNT_IN_BEATS
    ? state.countInBeat === 0
    : state.beatsLeft % 4 === 0;

export function trialReducer(
  state: TrialState,
  action: TrialAction,
): TrialState {
  switch (action.type) {
    case 'start':
      return {
        ...initialTrialState(action.activity),
        phase: 'countIn',
        challenge: { id: state.challenge.id + 1, activity: action.activity },
      };
    case 'reset':
      return {
        ...initialTrialState(state.challenge.activity),
        challenge: state.challenge,
      };
    case 'beat': {
      // Four clicks counted in, then the next beat is the trial's first:
      // the first challenge comes up on it, and the clock starts draining.
      if (state.phase === 'countIn') {
        return state.countInBeat < COUNT_IN_BEATS
          ? { ...state, countInBeat: state.countInBeat + 1 }
          : { ...state, phase: 'playing', beatsLeft: state.beatsLeft - 1 };
      }
      if (state.phase !== 'playing' || state.advancing) return state;
      const beatsLeft = Math.max(0, state.beatsLeft - 1);
      return beatsLeft === 0
        ? { ...state, beatsLeft, phase: 'over', end: 'time' }
        : { ...state, beatsLeft };
    }
    case 'wrong': {
      if (state.phase !== 'playing' || state.advancing) return state;
      const strikes = state.strikes + 1;
      return strikes >= MAX_STRIKES
        ? { ...state, strikes, phase: 'over', end: 'strikes' }
        : { ...state, strikes };
    }
    case 'solved':
      if (state.phase !== 'playing' || state.advancing) return state;
      return {
        ...state,
        advancing: true,
        solved: state.solved + 1,
        score: state.score + action.bpm,
        beatsLeft: Math.min(
          MAX_BEATS,
          state.beatsLeft + BEAT_REWARD[state.challenge.activity],
        ),
      };
    case 'next':
      if (state.phase !== 'playing' || !state.advancing) return state;
      return {
        ...state,
        advancing: false,
        challenge: { id: state.challenge.id + 1, activity: action.activity },
      };
  }
}
