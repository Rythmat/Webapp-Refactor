// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RoundState as BoardRound } from '../BoardChoiceGame';
import type { RoundState as ConnectionRound } from '../ChordConnectionGame';
import { BoardChoiceTrial } from '../ToneTrial/BoardChoiceTrial';
import { ChordConnectionTrial } from '../ToneTrial/ChordConnectionTrial';
import { ChordPressTrial } from '../ToneTrial/ChordPressTrial';

// ── Tone Trial's three activities (owner, 2026-12-30) ───────────────────────
// Each stays up until it's answered right: a wrong answer is a strike
// (onWrong) and the player tries again; the right one is onSolved, once.
//
// Run: npx vitest run src/components/Games/__tests__/toneTrialActivities.test.tsx

const rounds = vi.hoisted(() => ({
  board: null as unknown,
  connection: null as unknown,
}));

// The boards draw nothing here; the rounds are kept, to know the answers.
vi.mock('@/components/PianoKeyboard', () => ({ PianoKeyboard: () => null }));
vi.mock('../GuitarChordBoard', () => ({ GuitarChordBoard: () => null }));
vi.mock('../chordPressAudio', () => ({ playGrandPianoNote: vi.fn() }));
vi.mock('../BoardChoiceGame', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../BoardChoiceGame')>();
  return {
    ...mod,
    createRound: (...args: Parameters<typeof mod.createRound>) =>
      (rounds.board = mod.createRound(...args)),
  };
});
vi.mock('../ChordConnectionGame', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../ChordConnectionGame')>();
  return {
    ...mod,
    createRound: (...args: Parameters<typeof mod.createRound>) =>
      (rounds.connection = mod.createRound(...args)),
  };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const handlers = () => ({ onWrong: vi.fn(), onSolved: vi.fn() });

describe('Board Choice, in Tone Trial', () => {
  it('strikes a wrong board and keeps it out, then solves on the right one', () => {
    const h = handlers();
    render(<BoardChoiceTrial guitar={false} {...h} />);
    const round = rounds.board as BoardRound;
    expect(screen.getByText('Board Choice')).toBeInTheDocument();
    expect(
      screen.getByText(/Pick the keyboard that plays/),
    ).toBeInTheDocument();
    const boards = screen.getAllByRole('button', { name: /^Board / });
    expect(boards).toHaveLength(4);
    const right = round.options.findIndex((o) => o.isCorrect);
    const wrong = (right + 1) % 4;

    fireEvent.click(boards[wrong]);
    expect(h.onWrong).toHaveBeenCalledOnce();
    expect(boards[wrong]).toBeDisabled();
    expect(boards[wrong]).toHaveAttribute('data-state', 'missed');
    // Picked again, it's no second strike.
    fireEvent.click(boards[wrong]);
    expect(h.onWrong).toHaveBeenCalledOnce();

    fireEvent.click(boards[right]);
    expect(h.onSolved).toHaveBeenCalledOnce();
    expect(boards[right]).toHaveAttribute('data-state', 'right');
    expect(boards.every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
  });

  it('names fretboards on guitar', () => {
    render(<BoardChoiceTrial guitar {...handlers()} />);
    expect(
      screen.getByText(/Pick the fretboard that plays/),
    ).toBeInTheDocument();
  });
});

describe('Chord Connection, in Tone Trial', () => {
  it('holds right connections, undoes wrong ones, and solves on the fourth', () => {
    vi.useFakeTimers();
    const h = handlers();
    const { container } = render(
      <ChordConnectionTrial guitar={false} {...h} />,
    );
    const round = rounds.connection as ConnectionRound;
    const chord = (i: number) =>
      container.querySelector<HTMLButtonElement>(
        `[data-chord="${round.chords[i].id}"]`,
      )!;
    const boardFor = (i: number) => {
      const spec = round.chords[i].spec;
      const item = round.keyboards.find(
        (k) => k.spec.rootPc === spec.rootPc && k.spec.type === spec.type,
      )!;
      return container.querySelector<HTMLButtonElement>(
        `[data-board="${item.id}"]`,
      )!;
    };

    // A wrong pair: a strike, and both ends free again after a moment.
    fireEvent.click(chord(0));
    fireEvent.click(boardFor(1));
    expect(h.onWrong).toHaveBeenCalledOnce();
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(chord(0)).not.toBeDisabled();
    expect(boardFor(1)).not.toBeDisabled();

    // Board first, then its name, works too.
    fireEvent.click(boardFor(0));
    fireEvent.click(chord(0));
    expect(chord(0)).toBeDisabled();
    expect(screen.getByText('1/4')).toBeInTheDocument();
    for (const i of [1, 2]) {
      fireEvent.click(chord(i));
      fireEvent.click(boardFor(i));
    }
    expect(h.onSolved).not.toHaveBeenCalled();
    fireEvent.click(chord(3));
    fireEvent.click(boardFor(3));
    expect(h.onSolved).toHaveBeenCalledOnce();
    expect(h.onWrong).toHaveBeenCalledOnce();
    expect(screen.getByText('4/4')).toBeInTheDocument();
  });
});

describe('Chord Press, in Tone Trial', () => {
  it('strikes a wrong check once, and solves when the notes are right', () => {
    // C major: the draw's root and quality both come out first.
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const h = handlers();
    render(<ChordPressTrial guitar={false} {...h} />);
    vi.mocked(Math.random).mockRestore();
    expect(screen.getByText('C Major')).toBeInTheDocument();
    const check = screen.getByRole('button', { name: 'Check Answer' });
    expect(check).toBeDisabled();

    // The computer keys: a is C, d is E, g is G.
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.click(check);
    expect(h.onWrong).toHaveBeenCalledOnce();
    expect(screen.getByText('Not quite.')).toBeInTheDocument();
    expect(screen.getByText('G')).toBeInTheDocument();
    // The same notes can't be checked (and struck) twice.
    expect(check).toBeDisabled();

    fireEvent.keyDown(window, { key: 'g' });
    expect(check).not.toBeDisabled();
    fireEvent.click(check);
    expect(h.onSolved).toHaveBeenCalledOnce();
    expect(h.onWrong).toHaveBeenCalledOnce();
    expect(screen.getByText('Correct!')).toBeInTheDocument();
  });
});
