import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useLearnInstrument } from '@/features/learn/useInstrumentStore';

// ── Arcade instrument ──────────────────────────────────────────────────────
// What Tone Trial's chord challenges (Board Choice, Chord Press, Chord
// Connection) are played on: the piano's keyboard or the guitar's neck.
// Chosen on its start screen and kept on this device (under the key the
// three separate games shared). A player who hasn't chosen yet starts on
// guitar when Learn is open on guitar.

export type ArcadeInstrument = 'piano' | 'guitar';

export const ARCADE_INSTRUMENTS: readonly ArcadeInstrument[] = [
  'piano',
  'guitar',
];

interface ArcadeInstrumentState {
  /** Null until the player picks one. */
  instrument: ArcadeInstrument | null;
  setInstrument: (instrument: ArcadeInstrument) => void;
}

const isArcadeInstrument = (value: unknown): value is ArcadeInstrument =>
  value === 'piano' || value === 'guitar';

export const useArcadeInstrumentStore = create<ArcadeInstrumentState>()(
  persist(
    (set) => ({
      instrument: null,
      setInstrument: (instrument) => set({ instrument }),
    }),
    {
      name: 'music-atlas-arcade-instrument',
      version: 1,
      partialize: (state) => ({ instrument: state.instrument }),
      // A value from an older build, or a hand-edited one, reads as no choice.
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<ArcadeInstrumentState>;
        return {
          ...current,
          instrument: isArcadeInstrument(stored.instrument)
            ? stored.instrument
            : null,
        };
      },
    },
  ),
);

/** Tone Trial's instrument, and the setter its start screen calls. */
export function useArcadeInstrument(): [
  ArcadeInstrument,
  (instrument: ArcadeInstrument) => void,
] {
  const stored = useArcadeInstrumentStore((s) => s.instrument);
  const setInstrument = useArcadeInstrumentStore((s) => s.setInstrument);
  const learn = useLearnInstrument();
  return [stored ?? (learn === 'guitar' ? 'guitar' : 'piano'), setInstrument];
}
