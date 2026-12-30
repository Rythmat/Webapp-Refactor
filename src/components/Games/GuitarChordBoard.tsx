import { Fretboard } from '@/components/guitar';
import { useInstrumentStore } from '@/features/learn/useInstrumentStore';
import {
  GAME_BOARD_FRETS,
  voicingMarkers,
  voicingWindow,
  type GuitarNote,
} from './guitarVoicings';

// ── A chord on the neck ────────────────────────────────────────────────────
// Tone Trial's Board Choice and Chord Connection boards: the Learn tab's
// fretboard with one chord's notes filled in its colour, unnamed (naming them
// would give the answer away, as the piano boards don't name their keys).
// Mirrored for a left-handed player, as Learn draws it.

export function GuitarChordBoard({
  notes,
  color,
  height,
}: {
  /** The voicing; null draws an empty board. */
  notes: readonly GuitarNote[] | null;
  color: string;
  height: number;
}) {
  const leftHanded = useInstrumentStore((s) => s.leftHanded);
  return (
    <Fretboard
      window={
        notes ? voicingWindow(notes) : { min: 0, max: GAME_BOARD_FRETS - 1 }
      }
      markers={notes ? voicingMarkers(notes) : []}
      keyColor={color}
      showNoteNames={false}
      height={height}
      mirrored={leftHanded}
    />
  );
}
