/* eslint-disable react/jsx-sort-props */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PianoKeyboard } from '@/components/PianoKeyboard';
import { Fretboard } from '@/components/guitar';
import type { FretMarker } from '@/components/guitar/types';
import { useInstrumentStore } from '@/features/learn/useInstrumentStore';
import type { MidiNoteEvent } from '@/hooks/music/useMidiInput';
import { useChordNotation } from '@/lib/chordNotation';
import { midiAt } from '@/lib/guitar/fretboard';
import type { FretPosition } from '@/lib/guitar/types';
import {
  buildChord,
  CHORD_INTERVALS,
  chordName,
  DEFAULT_CHORD_POOL,
  equalPitchClassSets,
  jazzChordName,
  KEYBOARD_BINDINGS,
  noteNamer,
  pc,
  toEvents,
  uniquePitchClasses,
  type ChordType,
} from '../ChordPressGame';
import { playGrandPianoNote } from '../chordPressAudio';
import { TrialPrompt, type TrialActivityProps } from './TrialPrompt';

// ── Chord Press, as a Tone Trial challenge ─────────────────────────────────
// A chord is named; play its notes, in any octave, and check. A wrong check
// is a strike and names what's missing and what's extra; change the notes
// and check again. The page loads the sounds before the trial starts.

/** The guitar's neck, nut to twelfth fret: every note in every octave. */
const GUITAR_WINDOW = { min: 0, max: 12 };
const GUITAR_BOARD_HEIGHT = 180;
/** The computer keys play from C3. */
const KEYBOARD_BASE_MIDI = 48;

const COLOR = { open: '#a78bfa', right: '#22c55e', wrong: '#f87171' };

const BTN: React.CSSProperties = {
  padding: '9px 28px',
  borderRadius: 10,
  border: '1.5px solid #a78bfa',
  backgroundColor: 'rgba(167,139,250,0.14)',
  color: '#ddd6fe',
  fontSize: 12,
  fontWeight: 400,
  cursor: 'pointer',
  letterSpacing: 2,
  textTransform: 'uppercase',
  transition: 'all 0.18s ease',
};

const BTN_OUTLINE: React.CSSProperties = {
  ...BTN,
  border: '1.5px solid rgba(255,255,255,0.15)',
  backgroundColor: 'rgba(255,255,255,0.03)',
  color: 'var(--color-text-dim, #6b7280)',
};

const randomChord = () => ({
  rootPc: Math.floor(Math.random() * 12),
  type: DEFAULT_CHORD_POOL[
    Math.floor(Math.random() * DEFAULT_CHORD_POOL.length)
  ] as ChordType,
});

/** A selection's notes as one string, so a checked one can be told apart. */
const signature = (notes: number[]) =>
  [...notes].sort((a, b) => a - b).join(',');

export interface ChordPressTrialProps extends TrialActivityProps {
  /** Sounds a fretted note (the Learn guitar's voice). */
  pluck?: (position: FretPosition) => void;
}

export function ChordPressTrial({
  guitar,
  onWrong,
  onSolved,
  pluck,
}: ChordPressTrialProps) {
  const [chord] = useState(randomChord);
  const [selected, setSelected] = useState<number[]>([]);
  // On guitar: the fretted spots, one per string, as a hand holds a chord.
  const [frets, setFrets] = useState<FretPosition[]>([]);
  const [solved, setSolved] = useState(false);
  // The last selection checked and found wrong: it stays wrong until a note
  // changes, and can't be checked (and struck) twice.
  const [missedSignature, setMissedSignature] = useState<string | null>(null);
  const leftHanded = useInstrumentStore((s) => s.leftHanded);
  const notation = useChordNotation();

  const targetMidi = useMemo(
    () => buildChord(60 + chord.rootPc, chord.type),
    [chord],
  );
  const selectedNotes = useMemo(
    () => (guitar ? frets.map((p) => midiAt(p.string, p.fret)) : selected),
    [frets, guitar, selected],
  );
  const status: 'open' | 'right' | 'wrong' = solved
    ? 'right'
    : missedSignature !== null && missedSignature === signature(selectedNotes)
      ? 'wrong'
      : 'open';

  const nameNote = useMemo(
    () => noteNamer(chord.rootPc, CHORD_INTERVALS[chord.type]),
    [chord],
  );
  const title =
    notation === 'jazz'
      ? jazzChordName(chord.rootPc, chord.type)
      : chordName(chord.rootPc, chord.type);

  const toggleNote = useCallback(
    (midi: number) => {
      if (solved) return;
      setSelected((prev) =>
        prev.includes(midi)
          ? prev.filter((value) => value !== midi)
          : [...prev, midi],
      );
    },
    [solved],
  );

  /**
   * Fret a spot, or lift the finger off it. A string holds one note, so
   * fretting another spot on a string moves the finger there.
   */
  const toggleFret = useCallback(
    (position: FretPosition) => {
      if (solved) return;
      const held = frets.find((p) => p.string === position.string);
      const others = frets.filter((p) => p.string !== position.string);
      if (held?.fret === position.fret) {
        setFrets(others);
        return;
      }
      pluck?.(position);
      setFrets([...others, position]);
    },
    [frets, pluck, solved],
  );

  const onMidiInput = useCallback(
    (event: MidiNoteEvent) => toggleNote(event.number),
    [toggleNote],
  );

  // The piano's computer keys (a w s e d …); the neck has none.
  const pressed = useRef(new Set<string>());
  useEffect(() => {
    if (guitar) return;
    const keys = new Map(
      KEYBOARD_BINDINGS.map(({ key, offset }) => [
        key,
        KEYBOARD_BASE_MIDI + offset,
      ]),
    );
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const midi = keys.get(key);
      if (midi === undefined || event.repeat || pressed.current.has(key))
        return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      pressed.current.add(key);
      event.preventDefault();
      void playGrandPianoNote(midi);
      toggleNote(midi);
    };
    const up = (event: KeyboardEvent) => {
      pressed.current.delete(event.key.toLowerCase());
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [guitar, toggleNote]);

  const check = () => {
    if (solved || status === 'wrong' || selectedNotes.length === 0) return;
    if (equalPitchClassSets(selectedNotes, targetMidi)) {
      setSolved(true);
      onSolved();
      return;
    }
    setMissedSignature(signature(selectedNotes));
    onWrong();
  };

  const clear = () => {
    if (solved) return;
    setSelected([]);
    setFrets([]);
  };

  const color = COLOR[status];
  const selectedEvents = useMemo(
    () => toEvents(selected, color),
    [selected, color],
  );
  // The fretted spots, filled in the selection's colour; named once checked.
  const fretMarkers = useMemo<FretMarker[]>(
    () =>
      frets.map(({ string, fret }) => {
        const midi = midiAt(string, fret);
        return {
          string,
          fret,
          midi,
          label: nameNote(pc(midi)),
          role: 'target',
        };
      }),
    [frets, nameNote],
  );

  const feedback = (() => {
    if (status === 'right')
      return (
        <div style={{ fontSize: 13, fontWeight: 400, color: COLOR.right }}>
          Correct!
        </div>
      );
    if (status !== 'wrong') return null;
    const sel = uniquePitchClasses(selectedNotes);
    const tgt = uniquePitchClasses(targetMidi);
    const missing = tgt.filter((v) => !sel.includes(v)).map(nameNote);
    const extra = sel.filter((v) => !tgt.includes(v)).map(nameNote);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 400, color: COLOR.wrong }}>
          Not quite.
        </div>
        {missing.length > 0 && (
          <div
            style={{ fontSize: 12, color: 'var(--color-text-dim, #6b7280)' }}
          >
            Missing:{' '}
            <span style={{ color: '#bae6fd' }}>{missing.join(', ')}</span>
          </div>
        )}
        {extra.length > 0 && (
          <div
            style={{ fontSize: 12, color: 'var(--color-text-dim, #6b7280)' }}
          >
            Extra: <span style={{ color: '#fca5a5' }}>{extra.join(', ')}</span>
          </div>
        )}
      </div>
    );
  })();

  const canCheck = !solved && status !== 'wrong' && selectedNotes.length > 0;
  const canClear = !solved && selectedNotes.length > 0;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <TrialPrompt activity="Chord Press">
        Play the notes of <span className="font-normal">{title}</span>
      </TrialPrompt>

      <div
        style={{
          borderRadius: 12,
          border: '1.5px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(255,255,255,0.02)',
          padding: 10,
          // The neck keeps its frets full size and scrolls when there's no
          // room; it doesn't size its own box.
          ...(guitar
            ? { width: 'min(100%, 680px)', boxSizing: 'border-box' }
            : {}),
        }}
      >
        {guitar ? (
          <Fretboard
            window={GUITAR_WINDOW}
            markers={fretMarkers}
            keyColor={color}
            showNoteNames={status !== 'open'}
            height={GUITAR_BOARD_HEIGHT}
            mirrored={leftHanded}
            scrollable
            onPositionClick={solved ? undefined : toggleFret}
          />
        ) : (
          <PianoKeyboard
            startC={3}
            endC={6}
            gaming
            onKeyClick={toggleNote}
            onMidiInput={onMidiInput}
            enableMidiInterface
            playingNotes={selectedEvents}
            showOctaveStart
          />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
        <button
          type="button"
          onClick={check}
          disabled={!canCheck}
          style={{
            ...BTN,
            opacity: canCheck ? 1 : 0.4,
            cursor: canCheck ? 'pointer' : 'default',
          }}
        >
          Check Answer
        </button>
        <button
          type="button"
          onClick={clear}
          disabled={!canClear}
          style={{
            ...BTN_OUTLINE,
            opacity: canClear ? 1 : 0.4,
            cursor: canClear ? 'pointer' : 'default',
          }}
        >
          Clear
        </button>
      </div>

      <div style={{ minHeight: 56, textAlign: 'center' }}>{feedback}</div>
    </div>
  );
}
