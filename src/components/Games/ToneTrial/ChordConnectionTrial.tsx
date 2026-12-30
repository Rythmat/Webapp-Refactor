/* eslint-disable react/jsx-sort-props */
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PianoKeyboard } from '@/components/PianoKeyboard';
import {
  FRETBOARD_HEIGHT_UNITS,
  fretboardWidthUnits,
} from '@/components/guitar/Fretboard';
import type { PlaybackEvent } from '@/contexts/PlaybackContext/helpers';
import { useChordNotation } from '@/lib/chordNotation';
import {
  chordSignature,
  CONNECTION_COLORS,
  createRound,
  DEFAULT_CHORD_POOL,
  displayChordName,
  KEYBOARD_HEIGHT,
  KEYBOARD_WIDTH,
  type KeyboardOption,
  type MatchColumnItem,
} from '../ChordConnectionGame';
import { GuitarChordBoard } from '../GuitarChordBoard';
import { GAME_BOARD_FRETS, guitarVoicing } from '../guitarVoicings';
import { TrialPrompt, type TrialActivityProps } from './TrialPrompt';

// ── Chord Connection, as a Tone Trial challenge ────────────────────────────
// Four chord names, four boards: connect each name to its board, one pair at
// a time. A right connection holds, green; a wrong one flashes red, a strike,
// and comes undone to try again. All four connected ends the challenge.

const PAIRS = 4;
/** The boards' octave: C3. */
const BASE_OCTAVE_ROOT = 48;
/** How long a wrong connection shows before it comes undone. */
const MISS_MS = 650;
// On guitar, each board is a neck GAME_BOARD_FRETS frets long, as tall as a
// keyboard; the widest window (five frets up the neck) sets every box's width.
const GUITAR_BOARD_WIDTH = Math.ceil(
  (KEYBOARD_HEIGHT * fretboardWidthUnits({ min: 1, max: GAME_BOARD_FRETS })) /
    FRETBOARD_HEIGHT_UNITS,
);

interface Pair {
  chordId: string;
  keyboardId: string;
}

interface Line extends Pair {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

function toPlaybackEvents(
  item: KeyboardOption,
  color: string,
): PlaybackEvent[] {
  return item.midi.map((note) => ({
    id: `${item.id}-${note}`,
    type: 'note',
    midi: note,
    time: 0,
    duration: 1,
    velocity: 1,
    color,
  }));
}

export function ChordConnectionTrial({
  guitar,
  onWrong,
  onSolved,
}: TrialActivityProps) {
  const [round] = useState(() =>
    createRound({
      chordPool: DEFAULT_CHORD_POOL,
      baseOctaveRoot: BASE_OCTAVE_ROOT,
      pairs: PAIRS,
    }),
  );
  const [matched, setMatched] = useState<Pair[]>([]);
  const [miss, setMiss] = useState<Pair | null>(null);
  const [activeChord, setActiveChord] = useState<string | null>(null);
  const [activeKeyboard, setActiveKeyboard] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const notation = useChordNotation();
  const solved = matched.length === round.chords.length;

  const boardWidth = guitar ? GUITAR_BOARD_WIDTH : KEYBOARD_WIDTH;

  // On guitar, each board's chord on the neck: its root-position box.
  const voicings = useMemo(
    () =>
      guitar
        ? new Map(
            round.keyboards.map((item) => [
              item.id,
              guitarVoicing({
                pcs: item.midi,
                rootPc: item.spec.rootPc,
                type: item.spec.type,
              }),
            ]),
          )
        : null,
    [guitar, round],
  );

  // A miss comes undone after a moment.
  useEffect(() => {
    if (!miss) return;
    const timer = window.setTimeout(() => setMiss(null), MISS_MS);
    return () => window.clearTimeout(timer);
  }, [miss]);

  const isMatched = (id: string) =>
    matched.some((p) => p.chordId === id || p.keyboardId === id);

  const connect = (chordId: string, keyboardId: string) => {
    const chord = round.chords.find((item) => item.id === chordId);
    const board = round.keyboards.find((item) => item.id === keyboardId);
    setActiveChord(null);
    setActiveKeyboard(null);
    if (!chord || !board) return;
    if (chordSignature(chord.spec) !== chordSignature(board.spec)) {
      setMiss({ chordId, keyboardId });
      onWrong();
      return;
    }
    const next = [...matched, { chordId, keyboardId }];
    setMatched(next);
    setMiss(null);
    if (next.length === round.chords.length) onSolved();
  };

  // Either end first: a name then its board, or a board then its name.
  const clickChord = (id: string) => {
    if (solved || isMatched(id)) return;
    if (activeChord === id) setActiveChord(null);
    else if (activeKeyboard) connect(id, activeKeyboard);
    else setActiveChord(id);
  };

  const clickKeyboard = (id: string) => {
    if (solved || isMatched(id)) return;
    if (activeKeyboard === id) setActiveKeyboard(null);
    else if (activeChord) connect(activeChord, id);
    else setActiveKeyboard(id);
  };

  const containerRef = useRef<HTMLDivElement | null>(null);
  const chordRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const keyboardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const computeLines = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    const pairs = [
      ...matched.map((p) => ({ ...p, color: CONNECTION_COLORS.correct })),
      ...(miss ? [{ ...miss, color: CONNECTION_COLORS.incorrect }] : []),
    ];
    setLines(
      pairs.flatMap((pair) => {
        const from = chordRefs.current[pair.chordId];
        const to = keyboardRefs.current[pair.keyboardId];
        if (!from || !to) return [];
        const a = from.getBoundingClientRect();
        const b = to.getBoundingClientRect();
        return [
          {
            ...pair,
            x1: a.right - box.left,
            y1: a.top + a.height / 2 - box.top,
            x2: b.left - box.left,
            y2: b.top + b.height / 2 - box.top,
          },
        ];
      }),
    );
  }, [matched, miss]);

  useLayoutEffect(() => {
    computeLines();
  }, [computeLines]);

  useEffect(() => {
    window.addEventListener('resize', computeLines);
    return () => window.removeEventListener('resize', computeLines);
  }, [computeLines]);

  const ringOf = (id: string, active: boolean) =>
    isMatched(id)
      ? CONNECTION_COLORS.correct
      : miss && (miss.chordId === id || miss.keyboardId === id)
        ? CONNECTION_COLORS.incorrect
        : active
          ? CONNECTION_COLORS.idle
          : null;

  const renderChord = (item: MatchColumnItem) => {
    const ring = ringOf(item.id, activeChord === item.id);
    const done = isMatched(item.id);
    return (
      <button
        key={item.id}
        ref={(node) => {
          chordRefs.current[item.id] = node;
        }}
        type="button"
        data-chord={item.id}
        onClick={() => clickChord(item.id)}
        disabled={done || solved}
        style={{
          width: boardWidth,
          height: KEYBOARD_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          padding: '12px 16px',
          borderRadius: 10,
          border: `1.5px solid ${ring ?? 'rgba(255,255,255,0.1)'}`,
          backgroundColor: ring ? `${ring}1f` : 'rgba(255,255,255,0.03)',
          color: done
            ? CONNECTION_COLORS.correct
            : ring
              ? '#ddd6fe'
              : 'var(--color-text, #e2e8f0)',
          cursor: done || solved ? 'default' : 'pointer',
          transition: 'all 0.18s ease',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 400 }}>
          {displayChordName(item.spec, item.label, notation)}
        </span>
        {done && (
          <span
            style={{
              fontSize: 9,
              fontWeight: 400,
              letterSpacing: 1,
              textTransform: 'uppercase',
              color: CONNECTION_COLORS.correct,
            }}
          >
            Matched
          </span>
        )}
      </button>
    );
  };

  const renderBoard = (item: KeyboardOption, index: number) => {
    const ring = ringOf(item.id, activeKeyboard === item.id);
    const done = isMatched(item.id);
    const color = done ? CONNECTION_COLORS.correct : CONNECTION_COLORS.idle;
    // Two octaves from the lowest note's, so every keyboard is one size.
    const startOctave = Math.floor(Math.min(...item.midi) / 12);
    let endOctave = Math.floor(Math.max(...item.midi) / 12);
    if (endOctave === startOctave) endOctave += 1;
    return (
      <button
        key={item.id}
        ref={(node) => {
          keyboardRefs.current[item.id] = node;
        }}
        type="button"
        aria-label={`${guitar ? 'Fretboard' : 'Keyboard'} ${index + 1}`}
        data-board={item.id}
        onClick={() => clickKeyboard(item.id)}
        disabled={done || solved}
        style={{
          display: 'inline-flex',
          padding: 0,
          border: 'none',
          background: 'transparent',
          borderRadius: 8,
          outline: `2px solid ${ring ?? 'transparent'}`,
          outlineOffset: 4,
          cursor: done || solved ? 'default' : 'pointer',
          transition: 'outline-color 0.18s ease',
          width: 'fit-content',
        }}
      >
        {guitar ? (
          <div
            style={{
              pointerEvents: 'none',
              width: GUITAR_BOARD_WIDTH,
              height: KEYBOARD_HEIGHT,
            }}
          >
            <GuitarChordBoard
              notes={voicings?.get(item.id) ?? null}
              color={color}
              height={KEYBOARD_HEIGHT}
            />
          </div>
        ) : (
          <div style={{ pointerEvents: 'none' }}>
            <PianoKeyboard
              startC={startOctave}
              endC={endOctave}
              playingNotes={toPlaybackEvents(item, color)}
            />
          </div>
        )}
      </button>
    );
  };

  const columnLabel: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 400,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: 'var(--color-text-dim, #6b7280)',
    margin: '0 0 4px',
    textAlign: 'center',
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <TrialPrompt activity="Chord Connection">
        Connect each chord to its {guitar ? 'fretboard' : 'keyboard'} ·{' '}
        <span className="font-normal tabular-nums">
          {matched.length}/{round.chords.length}
        </span>
      </TrialPrompt>

      <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
        <svg
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          {lines.map((line) => (
            <line
              key={`${line.chordId}-${line.keyboardId}`}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={line.color}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* One grid for both columns, so each name's row lines up with a
            board's, and the lines run straight across. */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'auto auto',
            justifyContent: 'space-evenly',
            width: '100%',
            rowGap: 12,
            alignItems: 'center',
            padding: '0 8px',
          }}
        >
          <h3 style={columnLabel}>Chords</h3>
          <h3 style={columnLabel}>{guitar ? 'Fretboards' : 'Keyboards'}</h3>
          {round.chords.map((chord, i) => {
            const board = round.keyboards[i];
            return (
              <Fragment key={chord.id}>
                {renderChord(chord)}
                {board && renderBoard(board, i)}
              </Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
