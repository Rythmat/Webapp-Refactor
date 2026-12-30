/* eslint-disable react/jsx-sort-props */
import { useMemo, useState, type CSSProperties } from 'react';
import { PianoKeyboard } from '@/components/PianoKeyboard';
import { useChordNotation } from '@/lib/chordNotation';
import {
  createRound,
  displayChordName,
  toPlaybackEvents,
  type ChordOption,
  type ChordType,
} from '../BoardChoiceGame';
import { GuitarChordBoard } from '../GuitarChordBoard';
import { guitarVoicing } from '../guitarVoicings';
import { TrialPrompt, type TrialActivityProps } from './TrialPrompt';

// ── Board Choice, as a Tone Trial challenge ────────────────────────────────
// A chord is named; four boards show four chords; pick the one that plays
// it. A wrong board turns red and stays out, a strike; the right one ends
// the challenge. Root-position triads, Board Choice's first level, as the
// arcade game started on.

const CHORD_POOL: ChordType[] = ['maj', 'min', 'dim'];
/** The boards' octave: C3, on the piano's C3–B5. */
const BASE_OCTAVE_ROOT = 48;
const PIANO_RANGE = { startC: 3, endC: 5 };
/** A guitar option's neck, in px: the 2 × 2 grid's cells are about 400 wide. */
const GUITAR_BOARD_HEIGHT = 160;

const GREEN = '#22c55e';
const RED = '#ef4444';
const MUTED = '#94a3b8';

type OptionState = 'open' | 'right' | 'missed' | 'other';

/** An option's look once answered: right green, missed red, the rest dim. */
const LOOK: Record<
  Exclude<OptionState, 'open'>,
  { color: string; border: string; bg: string }
> = {
  right: {
    color: GREEN,
    border: 'rgba(34,197,94,0.5)',
    bg: 'rgba(34,197,94,0.06)',
  },
  missed: {
    color: RED,
    border: 'rgba(248,113,113,0.5)',
    bg: 'rgba(248,113,113,0.06)',
  },
  other: {
    color: MUTED,
    border: 'rgba(255,255,255,0.06)',
    bg: 'rgba(255,255,255,0.02)',
  },
};

export function BoardChoiceTrial({
  guitar,
  onWrong,
  onSolved,
}: TrialActivityProps) {
  const [round] = useState(() =>
    createRound({ chordPool: CHORD_POOL, baseOctaveRoot: BASE_OCTAVE_ROOT }),
  );
  const [missed, setMissed] = useState<ReadonlySet<string>>(() => new Set());
  const [solved, setSolved] = useState(false);
  const notation = useChordNotation();

  const target = round.options.find((option) => option.isCorrect)?.spec;
  const label = target
    ? displayChordName(target, round.targetLabel, notation)
    : round.targetLabel;

  // On guitar, each option's chord on the neck: its root-position box.
  const voicings = useMemo(
    () =>
      guitar
        ? new Map(
            round.options.map((option) => [
              option.id,
              guitarVoicing({
                pcs: option.midi,
                rootPc: option.spec?.rootPc,
                type: option.spec?.type,
                bassPc: Math.min(...option.midi),
                searched: !option.spec,
              }),
            ]),
          )
        : null,
    [guitar, round],
  );

  const pick = (option: ChordOption) => {
    if (solved || missed.has(option.id)) return;
    if (option.isCorrect) {
      setSolved(true);
      onSolved();
      return;
    }
    setMissed((prev) => new Set(prev).add(option.id));
    onWrong();
  };

  const stateOf = (option: ChordOption): OptionState => {
    if (missed.has(option.id)) return 'missed';
    if (!solved) return 'open';
    return option.isCorrect ? 'right' : 'other';
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <TrialPrompt activity="Board Choice">
        Pick the {guitar ? 'fretboard' : 'keyboard'} that plays{' '}
        <span className="font-normal">{label}</span>
      </TrialPrompt>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
          maxWidth: 820,
          width: '100%',
        }}
      >
        {round.options.map((option, i) => {
          const state = stateOf(option);
          const look =
            state === 'open'
              ? {
                  color: round.optionColors.get(option.id) ?? '#60a5fa',
                  border: 'rgba(255,255,255,0.08)',
                  bg: 'rgba(255,255,255,0.03)',
                }
              : LOOK[state];
          const closed = solved || state === 'missed';
          const style: CSSProperties = {
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 12,
            border: `1px solid ${look.border}`,
            backgroundColor: look.bg,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.3)',
            padding: '6px 10px',
            cursor: closed ? 'default' : 'pointer',
            transition: 'all 0.18s ease',
            width: '100%',
          };
          return (
            <button
              key={option.id}
              type="button"
              aria-label={`Board ${i + 1}`}
              data-state={state}
              onClick={() => pick(option)}
              disabled={closed}
              style={style}
            >
              <div style={{ pointerEvents: 'none', width: '100%' }}>
                {guitar ? (
                  <GuitarChordBoard
                    notes={voicings?.get(option.id) ?? null}
                    color={look.color}
                    height={GUITAR_BOARD_HEIGHT}
                  />
                ) : (
                  <PianoKeyboard
                    startC={PIANO_RANGE.startC}
                    endC={PIANO_RANGE.endC}
                    playingNotes={toPlaybackEvents(
                      option.midi,
                      look.color,
                      option.id,
                    )}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
