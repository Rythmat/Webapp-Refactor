// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installDomShims } from '@/daw/ui/__tests__/dom';
import ToneTrial from '../ToneTrial/ToneTrial';
import type { TrialActivityProps } from '../ToneTrial/TrialPrompt';
import {
  COUNT_IN_BEATS,
  START_BEATS,
  type TrialActivity,
} from '../ToneTrial/toneTrialRules';
import { useArcadeInstrumentStore } from '../arcadeInstrument';

// ── Tone Trial, the page (owner, 2026-12-30) ────────────────────────────────
// Its start screen (instrument, tempo), the count-in, a challenge at random
// that stays until it's solved, and the two ends: the clock running out and
// the third wrong answer. The activities are stubs here (their own test is
// toneTrialActivities.test.tsx).
//
// Run: npx vitest run src/components/Games/__tests__/toneTrial.test.tsx

const picks = vi.hoisted(() => ({ queue: [] as string[] }));

vi.mock('@/audio/AudioEngine', () => ({
  audioEngine: { metronome: { preload: vi.fn(), click: vi.fn() } },
}));
vi.mock('@/audio/core/toneBridge', () => ({ startTone: vi.fn() }));
vi.mock('../useGameAudio', () => ({ useGameAudio: () => ({ ready: true }) }));
vi.mock('../useArcadeGuitarVoice', () => ({
  useArcadeGuitarVoice: () => ({ ready: true, load: vi.fn(), pluck: vi.fn() }),
}));
vi.mock('../ChordPressGame', () => ({ CHORD_PRESS_ENGINES: [] }));
vi.mock('../ArcadeGameHeader', () => ({
  ArcadeGameHeader: ({
    title,
    stats,
  }: {
    title: string;
    stats: { label: string; value: React.ReactNode }[];
  }) => (
    <header>
      <h1>{title}</h1>
      {stats.map((s) => (
        <div key={s.label} data-stat={s.label}>
          {s.value}
        </div>
      ))}
    </header>
  ),
}));
vi.mock('../ToneTrial/toneTrialRules', async (importOriginal) => {
  const rules =
    await importOriginal<typeof import('../ToneTrial/toneTrialRules')>();
  return {
    ...rules,
    pickActivity: () =>
      (picks.queue.shift() as TrialActivity | undefined) ?? 'boardChoice',
  };
});

// Each activity a stub with a wrong answer and a right one to give.
const { stub } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    ({ guitar, onWrong, onSolved }: TrialActivityProps) => (
      <div data-activity={name} data-guitar={guitar}>
        <button type="button" onClick={onWrong}>
          miss
        </button>
        <button type="button" onClick={onSolved}>
          solve
        </button>
      </div>
    ),
}));
vi.mock('../ToneTrial/BoardChoiceTrial', () => ({
  BoardChoiceTrial: stub('boardChoice'),
}));
vi.mock('../ToneTrial/ChordPressTrial', () => ({
  ChordPressTrial: stub('chordPress'),
}));
vi.mock('../ToneTrial/ChordConnectionTrial', () => ({
  ChordConnectionTrial: stub('chordConnection'),
}));

installDomShims();

/** A beat at the default 100 BPM. */
const BEAT_MS = 600;
const tick = (beats: number) =>
  act(() => {
    vi.advanceTimersByTime(beats * BEAT_MS);
  });

const activity = () =>
  document.querySelector('[data-activity]')?.getAttribute('data-activity');
const lives = () =>
  screen.getByRole('img', { name: /lives$/ }).getAttribute('aria-label');
const score = () =>
  document.querySelector('[data-stat="Score"]')?.textContent ?? '';

function startTrial(queue: TrialActivity[] = []) {
  picks.queue = ['boardChoice', ...queue];
  const props = {
    onCorrect: vi.fn(),
    onWrong: vi.fn(),
    onRestart: vi.fn(),
  };
  render(<ToneTrial {...props} />);
  fireEvent.click(screen.getByRole('button', { name: 'Start' }));
  return props;
}

beforeEach(() => {
  vi.useFakeTimers();
  // The instrument one test chooses is kept, as it is on a device.
  useArcadeInstrumentStore.setState({ instrument: 'piano' });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Tone Trial', () => {
  it('asks for the instrument and the tempo before it starts, and nothing else', () => {
    const { container } = render(<ToneTrial />);
    expect(
      screen.getByRole('heading', { name: 'Tone Trial' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('radiogroup', { name: 'Instrument' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Piano' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Guitar' })).toBeInTheDocument();
    expect(
      screen.getByRole('spinbutton', { name: 'Tempo in beats per minute' }),
    ).toHaveValue(100);
    expect(screen.getByText('Tempo')).toBeInTheDocument();
    // The picker, the tempo and Start: no synopsis (owner, 2026-12-30).
    const start = container.querySelector('[data-arcade-start]')!;
    expect(start.children).toHaveLength(3);
    expect(start.querySelector('p')).toBeNull();
    expect(start.lastElementChild).toBe(
      screen.getByRole('button', { name: 'Start' }),
    );
    expect(lives()).toBe('3 of 3 lives');
  });

  it('counts in, then puts up a challenge on the chosen instrument', () => {
    picks.queue = ['chordConnection'];
    render(<ToneTrial />);
    fireEvent.click(screen.getByRole('radio', { name: 'Guitar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(activity()).toBeUndefined();
    tick(1);
    expect(document.querySelector('[data-count-in]')?.textContent).toBe('1');
    tick(COUNT_IN_BEATS);
    expect(activity()).toBe('chordConnection');
    expect(
      document.querySelector('[data-activity]')?.getAttribute('data-guitar'),
    ).toBe('true');
    expect(
      screen.getByRole('progressbar', { name: 'Beats left' }),
    ).toHaveAttribute('aria-valuenow', String(START_BEATS - 1));
  });

  it('keeps a challenge up through wrong answers, and moves on when solved', () => {
    const props = startTrial(['chordPress']);
    tick(COUNT_IN_BEATS + 1);
    expect(activity()).toBe('boardChoice');
    fireEvent.click(screen.getByRole('button', { name: 'miss' }));
    expect(lives()).toBe('2 of 3 lives');
    expect(props.onWrong).toHaveBeenCalledOnce();
    expect(activity()).toBe('boardChoice');
    fireEvent.click(screen.getByRole('button', { name: 'solve' }));
    expect(props.onCorrect).toHaveBeenCalledOnce();
    expect(score()).toBe('100');
    // A moment on the solved board, then the next challenge.
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(activity()).toBe('chordPress');
  });

  it('ends on the third wrong answer', () => {
    const props = startTrial();
    tick(COUNT_IN_BEATS + 1);
    for (let i = 0; i < 3; i++)
      fireEvent.click(screen.getByRole('button', { name: 'miss' }));
    expect(screen.getByText('Three Strikes')).toBeInTheDocument();
    expect(activity()).toBeUndefined();
    expect(props.onWrong).toHaveBeenCalledTimes(3);
    expect(lives()).toBe('0 of 3 lives');
  });

  it('ends when the beats run out', () => {
    startTrial();
    tick(COUNT_IN_BEATS + 1);
    tick(START_BEATS - 2);
    expect(activity()).toBe('boardChoice');
    tick(1);
    expect(screen.getByText('Time’s Up')).toBeInTheDocument();
    expect(screen.getByText(/0 solved • 100 BPM • Piano/)).toBeInTheDocument();
  });

  it('plays again with the same settings, or goes back to them', () => {
    const props = startTrial();
    tick(COUNT_IN_BEATS + 1 + START_BEATS);
    expect(screen.getByText('Time’s Up')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Play Again' }));
    expect(props.onRestart).toHaveBeenCalledTimes(2);
    tick(COUNT_IN_BEATS + 1);
    expect(activity()).toBe('boardChoice');
    for (let i = 0; i < 3; i++)
      fireEvent.click(screen.getByRole('button', { name: 'miss' }));
    fireEvent.click(screen.getByRole('button', { name: 'Change Settings' }));
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });
});
