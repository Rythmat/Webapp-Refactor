/* eslint-disable react/jsx-sort-props */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { startTone } from '@/audio/core/toneBridge';
import { PianoKeyboard } from '@/components/PianoKeyboard';
import { Fretboard } from '@/components/guitar';
import type { FretMarker } from '@/components/guitar/types';
import type { PlaybackEvent } from '@/contexts/PlaybackContext/helpers';
import {
  buildSpellingMap,
  formatNoteName,
  MIDI_ROOT_TO_KEY,
  spellChord,
} from '@/curriculum/engine/genreGeneration/enharmonicEngine';
import { useInstrumentStore } from '@/features/learn/useInstrumentStore';
import type { MidiNoteEvent } from '@/hooks/music/useMidiInput';
import { useOptionalLearnInputStable } from '@/learn/context/LearnInputContext';
import { formatChord, useChordNotation } from '@/lib/chordNotation';
import { midiAt } from '@/lib/guitar/fretboard';
import type { FretPosition } from '@/lib/guitar/types';
import { ArcadeGameHeader } from './ArcadeGameHeader';
import { ArcadeStartScreen } from './ArcadeStartScreen';
import { useArcadeInstrument } from './arcadeInstrument';
import { playGrandPianoNote } from './chordPressAudio';
import { useArcadeGuitarVoice } from './useArcadeGuitarVoice';
import { useGameAudio, type GameAudioEngine } from './useGameAudio';

// Clicking a key sounds through the shared PianoKeyboard's Tone sampler, while
// the computer-keyboard bindings play the jam synth — so both have to be up
// before the keyboard is worth touching. Hoisted so the warm-up effect isn't
// restarted by a new array each render.
const CHORD_PRESS_ENGINES: GameAudioEngine[] = ['piano-sampler', 'jam-synth'];
// On guitar the neck plays the Learn guitar's own voice (useArcadeGuitarVoice).
const NO_ENGINES: GameAudioEngine[] = [];

/** The guitar's neck, nut to twelfth fret: every note in every octave. */
const GUITAR_WINDOW = { min: 0, max: 12 };
const GUITAR_BOARD_HEIGHT = 180;

type ChordType = 'maj' | 'min' | 'dim' | 'aug' | '7' | 'maj7' | 'min7';

type KeyboardBinding = {
  key: string;
  offset: number;
};

const CHORD_INTERVALS: Record<ChordType, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  '7': [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
};

/**
 * A chord's root as the app spells it: the twelve key centers (C D♭ D E♭ E F
 * F♯ G A♭ A B♭ B) for every quality, with the ♭ and ♯ glyphs.
 */
function rootName(rootPc: number) {
  return formatNoteName(MIDI_ROOT_TO_KEY[((rootPc % 12) + 12) % 12]);
}

/**
 * Notes named in the chord's own spelling, as the answer's feedback lists
 * them: its tones as the chord spells them from its root (D♭ minor's third is
 * F♭), anything else as the root's key spells it.
 */
export function noteNamer(rootPc: number, intervals: number[] | null) {
  const root = MIDI_ROOT_TO_KEY[((rootPc % 12) + 12) % 12];
  const names = buildSpellingMap(root);
  if (intervals)
    spellChord(root, intervals).forEach((name, i) =>
      names.set((((rootPc + intervals[i]) % 12) + 12) % 12, name),
    );
  return (value: number) => names.get(value) ?? rootName(value);
}

const DEFAULT_CHORD_POOL: ChordType[] = ['maj', 'min', 'dim', 'aug'];

const KEYBOARD_BINDINGS: KeyboardBinding[] = [
  { key: 'a', offset: 0 },
  { key: 'w', offset: 1 },
  { key: 's', offset: 2 },
  { key: 'e', offset: 3 },
  { key: 'd', offset: 4 },
  { key: 'f', offset: 5 },
  { key: 't', offset: 6 },
  { key: 'g', offset: 7 },
  { key: 'y', offset: 8 },
  { key: 'h', offset: 9 },
  { key: 'u', offset: 10 },
  { key: 'j', offset: 11 },
];

function pc(note: number) {
  return ((note % 12) + 12) % 12;
}

function uniquePitchClasses(notes: number[]): number[] {
  const s = new Set(notes.map(pc));
  return [...s].sort((a, b) => a - b);
}

function equalPitchClassSets(a: number[], b: number[]) {
  const aa = uniquePitchClasses(a);
  const bb = uniquePitchClasses(b);
  if (aa.length !== bb.length) return false;
  return aa.every((v, i) => v === bb[i]);
}

function buildChord(rootMidi: number, type: ChordType): number[] {
  return CHORD_INTERVALS[type].map((interval) => rootMidi + interval);
}

export function chordName(rootPc: number, type: ChordType) {
  const root = rootName(rootPc);
  switch (type) {
    case 'maj':
      return `${root} Major`;
    case 'min':
      return `${root} Minor`;
    case 'dim':
      return `${root} Diminished`;
    case 'aug':
      return `${root} Augmented`;
    case '7':
      return `${root} Dominant 7`;
    case 'maj7':
      return `${root} Major 7`;
    case 'min7':
      return `${root} Minor 7`;
  }
}

/**
 * The chord as a jazz symbol ("D♭−"), its root spelled as the app spells a
 * key center. Hybrid shows chordName, and so does Roman: it needs a key and
 * this game has none. Display only — the answer is checked by pitch class.
 */
/**
 * A spelled note with its octave, the octave its letter is written in: C♭4
 * sounds as B3.
 */
export function withOctave(name: string, midi: number) {
  const accidental = name.includes('♭') ? -1 : name.includes('♯') ? 1 : 0;
  return `${name}${Math.floor((midi - accidental) / 12) - 1}`;
}

export function jazzChordName(rootPc: number, type: ChordType) {
  return formatChord({ root: pc(rootPc), quality: type }, 'jazz');
}

function toEvents(midi: number[], color?: string): PlaybackEvent[] {
  const now = Date.now();
  return midi.map((value) => ({
    id: `selected-${value}`,
    type: 'note',
    midi: value,
    time: now,
    duration: 1,
    velocity: 1,
    color,
  }));
}

// ── Styles ─────────────────────────────────────────────────────────────────

const BTN: React.CSSProperties = {
  padding: '9px 28px',
  borderRadius: 10,
  border: '1.5px solid #a78bfa',
  backgroundColor: 'rgba(167,139,250,0.14)',
  color: '#ddd6fe',
  fontSize: 12,
  fontWeight: 700,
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

// ── Component ──────────────────────────────────────────────────────────────

export type ChordPressGameProps = {
  arcade?: boolean;
  startC?: number;
  endC?: number;
  chordPool?: ChordType[];
  showChordName?: boolean;
  enableMIDI?: boolean;
  enableComputerKeyboard?: boolean;
  keyboardBaseOctave?: number;
  initialChord?: { rootPc: number; type: ChordType };
  targetNotes?: number[];
  targetLabel?: string;
  className?: string;
  onComplete?: () => void;
  onCorrect?: () => void;
  onWrong?: () => void;
};

export function ChordPressGame({
  arcade,
  startC = 3,
  endC = 5,
  chordPool = DEFAULT_CHORD_POOL,
  showChordName = true,
  enableMIDI = true,
  enableComputerKeyboard = true,
  keyboardBaseOctave = 4,
  initialChord,
  targetNotes,
  targetLabel,
  className,
  onComplete,
  onCorrect,
  onWrong,
}: ChordPressGameProps) {
  const baseOctaveRoot = 60; // middle C

  // The arcade asks first (its start screen); a lesson plays on the piano.
  const [arcadeInstrument, setArcadeInstrument] = useArcadeInstrument();
  const guitar = Boolean(arcade) && arcadeInstrument === 'guitar';
  const [started, setStarted] = useState(!arcade);
  const leftHanded = useInstrumentStore((s) => s.leftHanded);

  // The piano's engines start loading with the first render; the keyboard
  // stays covered until they can sound, so a player never presses keys in
  // silence. The guitar's voice loads from the Start click.
  const { ready: pianoReady } = useGameAudio(
    guitar ? NO_ENGINES : CHORD_PRESS_ENGINES,
  );
  const {
    ready: guitarReady,
    load: loadGuitar,
    pluck: pluckGuitar,
  } = useArcadeGuitarVoice();
  const audioReady = guitar ? guitarReady : pianoReady;

  const playNote = playGrandPianoNote;
  const pressedKeysRef = useRef<Set<string>>(new Set());

  const [seed] = useState(uuidv4());
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  // On guitar: the fretted spots, one per string, as a hand holds a chord.
  const [frets, setFrets] = useState<FretPosition[]>([]);
  const [checked, setChecked] = useState(false);
  const [current, setCurrent] = useState<{ rootPc: number; type: ChordType }>(
    () =>
      initialChord || {
        rootPc: Math.floor(Math.random() * 12),
        type: chordPool[Math.floor(Math.random() * chordPool.length)]!,
      },
  );

  const initialChordKey = initialChord
    ? `${initialChord.rootPc}:${initialChord.type}`
    : 'none';
  const targetNotesKey = targetNotes ? targetNotes.join(',') : 'none';
  const rangeStart = startC * 12;
  const rangeEnd = (endC + 1) * 12 - 1;
  const keyboardBaseMidi = keyboardBaseOctave * 12;

  const keyboardMap = useMemo(() => {
    const bindings = new Map<string, number>();
    KEYBOARD_BINDINGS.forEach(({ key, offset }) => {
      const midi = keyboardBaseMidi + offset;
      if (midi >= rangeStart && midi <= rangeEnd) {
        bindings.set(key, midi);
      }
    });
    return bindings;
  }, [keyboardBaseMidi, rangeStart, rangeEnd]);

  const targetMidi = useMemo(() => {
    if (targetNotes && targetNotes.length > 0) {
      return targetNotes;
    }
    const rootMidi = baseOctaveRoot + current.rootPc;
    return buildChord(rootMidi, current.type);
  }, [current, targetNotes]);

  // What's being played, as pitches, on either instrument.
  const selectedNotes = useMemo(
    () => (guitar ? frets.map((p) => midiAt(p.string, p.fret)) : selected),
    [frets, guitar, selected],
  );

  const isCorrect = useMemo(
    () => equalPitchClassSets(selectedNotes, targetMidi),
    [selectedNotes, targetMidi],
  );

  const missingAndExtra = useMemo(() => {
    const sel = uniquePitchClasses(selectedNotes);
    const tgt = uniquePitchClasses(targetMidi);
    const missing = tgt.filter((value) => !sel.includes(value));
    const extra = sel.filter((value) => !tgt.includes(value));
    return { missing, extra };
  }, [selectedNotes, targetMidi]);

  const resetSelection = useCallback(() => {
    setSelected([]);
    setFrets([]);
    setChecked(false);
    pressedKeysRef.current.clear();
    setSubmitted(false);
  }, []);

  const selectNextRandomChord = useCallback(() => {
    const pool = chordPool.length > 0 ? chordPool : DEFAULT_CHORD_POOL;
    const nextType = pool[Math.floor(Math.random() * pool.length)]!;
    setCurrent({
      rootPc: Math.floor(Math.random() * 12),
      type: nextType,
    });
  }, [chordPool]);

  useEffect(() => {
    if (targetNotes && targetNotes.length > 0) {
      resetSelection();
      return;
    }
    if (initialChord) {
      setCurrent(initialChord);
      resetSelection();
      return;
    }
    const pool = chordPool.length > 0 ? chordPool : DEFAULT_CHORD_POOL;
    const nextType = pool[Math.floor(Math.random() * pool.length)]!;
    setCurrent({
      rootPc: Math.floor(Math.random() * 12),
      type: nextType,
    });
    resetSelection();
  }, [
    initialChordKey,
    initialChord,
    chordPool,
    resetSelection,
    targetNotes,
    targetNotesKey,
  ]);

  const toggleNote = useCallback(
    (midi: number) => {
      if (checked && isCorrect) return;
      setSelected((prev) =>
        prev.includes(midi)
          ? prev.filter((value) => value !== midi)
          : [...prev, midi],
      );
    },
    [checked, isCorrect],
  );

  /**
   * Fret a spot, or lift the finger off it. A string holds one note, so
   * fretting another spot on a string moves the finger there.
   */
  const toggleFret = useCallback(
    (position: FretPosition) => {
      if (checked && isCorrect) return;
      const held = frets.find((p) => p.string === position.string);
      const others = frets.filter((p) => p.string !== position.string);
      if (held?.fret === position.fret) {
        setFrets(others);
        return;
      }
      pluckGuitar(position);
      setFrets([...others, position]);
    },
    [checked, frets, isCorrect, pluckGuitar],
  );

  const onMidiInput = useCallback(
    (event: MidiNoteEvent) => {
      toggleNote(event.number);
    },
    [toggleNote],
  );

  const learnInput = useOptionalLearnInputStable();
  const hasLearnContext = learnInput !== null;

  useEffect(() => {
    // Lesson input plays the keyboard; the guitar's neck is clicked.
    if (!learnInput || guitar) return;
    return learnInput.subscribeNoteOn(onMidiInput);
  }, [guitar, learnInput, onMidiInput]);

  useEffect(() => {
    // The bindings are piano keys (a w s e d …); the neck has none.
    if (!enableComputerKeyboard || guitar || !started) return;
    // Matches the overlay on the keyboard: no input until it can be heard.
    if (!audioReady) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!keyboardMap.has(key)) return;
      if (event.repeat) return;
      if (pressedKeysRef.current.has(key)) return;
      const midi = keyboardMap.get(key);
      if (typeof midi !== 'number') return;
      pressedKeysRef.current.add(key);
      event.preventDefault();
      playNote(midi);
      toggleNote(midi);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (pressedKeysRef.current.has(key)) {
        pressedKeysRef.current.delete(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    audioReady,
    enableComputerKeyboard,
    guitar,
    keyboardMap,
    playNote,
    started,
    toggleNote,
  ]);

  const selectedColor = !checked
    ? '#a78bfa'
    : isCorrect
      ? '#22c55e'
      : '#f87171';
  const selectedEvents: PlaybackEvent[] = useMemo(
    () => toEvents(selected, selectedColor),
    [selected, selectedColor],
  );

  const keyboardId = useMemo(() => `kbd-${seed}`, [seed]);
  const notation = useChordNotation();
  const title =
    targetLabel ??
    (notation === 'jazz'
      ? jazzChordName(current.rootPc, current.type)
      : chordName(current.rootPc, current.type));

  const handleContinue = useCallback(() => {
    if (!checked || submitted) return;
    if (onComplete) {
      setSubmitted(true);
      onComplete();
      return;
    }
    if (targetNotes && targetNotes.length > 0) {
      resetSelection();
      return;
    }
    if (initialChord) {
      resetSelection();
      return;
    }
    selectNextRandomChord();
    resetSelection();
  }, [
    checked,
    initialChord,
    onComplete,
    resetSelection,
    selectNextRandomChord,
    submitted,
    targetNotes,
  ]);

  // Notes named in the chord's spelling; a lesson's own notes have no chord
  // behind them, so they're named from their bass.
  const nameNote = useMemo(
    () =>
      targetNotes && targetNotes.length > 0
        ? noteNamer(Math.min(...targetNotes), null)
        : noteNamer(current.rootPc, CHORD_INTERVALS[current.type]),
    [current, targetNotes],
  );

  const feedback = useMemo(() => {
    if (!checked) return null;
    if (isCorrect)
      return (
        <div style={{ fontSize: 13, fontWeight: 600, color: '#22c55e' }}>
          Correct! Nice job.
        </div>
      );
    const miss = missingAndExtra.missing.map(nameNote).join(', ');
    const extra = missingAndExtra.extra.map(nameNote).join(', ');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#f87171' }}>
          Not quite.
        </div>
        {miss && (
          <div
            style={{
              fontSize: 12,
              color: 'var(--color-text-dim, #6b7280)',
            }}
          >
            Missing: <span style={{ color: '#bae6fd' }}>{miss}</span>
          </div>
        )}
        {extra && (
          <div
            style={{
              fontSize: 12,
              color: 'var(--color-text-dim, #6b7280)',
            }}
          >
            Extra: <span style={{ color: '#fca5a5' }}>{extra}</span>
          </div>
        )}
      </div>
    );
  }, [checked, isCorrect, missingAndExtra, nameNote]);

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

  const canCheck = selectedNotes.length > 0 && !(checked && isCorrect);
  const canClear = selectedNotes.length > 0 && !(checked && isCorrect);

  const body = (
    <>
      {/* Target chord */}
      {showChordName && (
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <span
            style={{
              fontSize: 18,
              fontWeight: 400,
              color: '#ddd6fe',
              letterSpacing: 1,
            }}
          >
            Select the notes from{' '}
            <span style={{ fontWeight: 700 }}>{title}</span>
          </span>
        </div>
      )}

      {/* Piano keyboard, or the guitar's neck */}
      <div
        style={{
          position: 'relative',
          borderRadius: 12,
          border: '1.5px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(255,255,255,0.02)',
          padding: 10,
          marginBottom: 16,
          // The neck keeps its frets full size and scrolls when there's no
          // room; it doesn't size its own box.
          ...(guitar
            ? { width: 'min(100%, 680px)', boxSizing: 'border-box' }
            : {}),
        }}
      >
        {/* Covers the keys (and swallows clicks) until the samples are up.
            The z-index has to clear the keyboard's own layering — black keys
            are pinned at `!z-10` — and any game chrome drawn over the board,
            so the veil is never painted through. */}
        {!audioReady && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 9999,
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(9,9,11,0.62)',
              backdropFilter: 'blur(2px)',
              color: '#ddd6fe',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            Loading sounds…
          </div>
        )}
        {guitar ? (
          <Fretboard
            window={GUITAR_WINDOW}
            markers={fretMarkers}
            keyColor={selectedColor}
            showNoteNames={checked}
            height={GUITAR_BOARD_HEIGHT}
            mirrored={leftHanded}
            scrollable
            onPositionClick={checked && isCorrect ? undefined : toggleFret}
          />
        ) : (
          <PianoKeyboard
            key={keyboardId}
            startC={3}
            endC={6}
            gaming={true}
            onKeyClick={toggleNote}
            onMidiInput={
              hasLearnContext ? undefined : enableMIDI ? onMidiInput : undefined
            }
            enableMidiInterface={hasLearnContext ? false : enableMIDI}
            playingNotes={selectedEvents}
            activeWhiteKeyColor={undefined}
            activeBlackKeyColor={undefined}
            showOctaveStart
          />
        )}
      </div>

      {/* Target notes hint */}
      <div
        style={{
          textAlign: 'right',
          fontSize: 10,
          color: 'var(--color-text-dim, #6b7280)',
          letterSpacing: 0.5,
          marginBottom: 16,
        }}
      >
        Target:{' '}
        {targetMidi
          // Any octave counts, and a neck has no octave numbers to read.
          .map((value) =>
            guitar
              ? nameNote(pc(value))
              : withOctave(nameNote(pc(value)), value),
          )
          .join(' ')}
      </div>

      {/* Action buttons */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <button
          onClick={() => {
            if (isCorrect) onCorrect?.();
            else onWrong?.();
            setChecked(true);
          }}
          disabled={!canCheck}
          style={{
            ...BTN,
            opacity: canCheck ? 1 : 0.4,
            pointerEvents: canCheck ? 'auto' : 'none',
          }}
        >
          Check Answer
        </button>
        <button
          onClick={resetSelection}
          disabled={!canClear}
          style={{
            ...BTN_OUTLINE,
            opacity: canClear ? 1 : 0.4,
            pointerEvents: canClear ? 'auto' : 'none',
          }}
        >
          Clear Selection
        </button>
      </div>

      {/* Feedback */}
      {feedback && (
        <div style={{ textAlign: 'center', marginBottom: 16 }}>{feedback}</div>
      )}

      {/* Continue */}
      {checked && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            onClick={handleContinue}
            disabled={submitted}
            style={{
              ...BTN,
              opacity: submitted ? 0.4 : 1,
              pointerEvents: submitted ? 'none' : 'auto',
            }}
          >
            Continue
          </button>
        </div>
      )}
    </>
  );

  if (arcade) {
    return (
      <div
        className={className}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          minHeight: 0,
        }}
      >
        <ArcadeGameHeader title="Chord Press" />
        {started ? (
          <div
            style={{
              flex: '1 1 0%',
              minHeight: 0,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {body}
          </div>
        ) : (
          <ArcadeStartScreen
            instrument={arcadeInstrument}
            onInstrumentChange={setArcadeInstrument}
            prompt={`Play the chord’s notes on the ${arcadeInstrument}`}
            onStart={() => {
              // Inside the click, so the browser lets the audio start.
              void startTone();
              if (guitar) loadGuitar();
              setStarted(true);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1
          style={{
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 5,
            color: '#a78bfa',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          Chord Press
        </h1>
        <p
          style={{
            fontSize: 12,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: '#71717a',
            marginTop: 6,
          }}
        >
          Play the chord tones on the keyboard
        </p>
      </div>
      {body}
    </div>
  );
}
