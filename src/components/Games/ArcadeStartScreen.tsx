import type { ReactNode } from 'react';
import { ArcadeInstrumentPicker } from './ArcadeInstrumentPicker';
import type { ArcadeInstrument } from './arcadeInstrument';

// ── Chord game start screen ────────────────────────────────────────────────
// What Board Choice, Chord Press and Chord Connection show under their header
// before play: the instrument picker first, at the same height in every
// game, then the game's own settings (Board Choice's level and tempo), then
// Start. Top-aligned rather than centred, so a game with more settings
// doesn't move the picker.

export interface ArcadeStartScreenProps {
  instrument: ArcadeInstrument;
  onInstrumentChange: (instrument: ArcadeInstrument) => void;
  onStart: () => void;
  /** One line under the picker on what the game asks. */
  prompt?: ReactNode;
  /** The game's own settings, between the picker and Start. */
  children?: ReactNode;
}

export function ArcadeStartScreen({
  instrument,
  onInstrumentChange,
  onStart,
  prompt,
  children,
}: ArcadeStartScreenProps) {
  return (
    <div
      data-arcade-start
      className="flex min-h-0 flex-1 flex-col items-center gap-8 overflow-y-auto px-6 pb-10 pt-12"
    >
      <ArcadeInstrumentPicker
        value={instrument}
        onChange={onInstrumentChange}
      />
      {prompt && (
        <p className="m-0 text-center text-xs uppercase tracking-[0.2em] text-white/50">
          {prompt}
        </p>
      )}
      {children}
      <button
        type="button"
        onClick={onStart}
        className="rounded-[10px] border border-white/10 bg-white/5 px-10 py-3 text-sm font-semibold uppercase tracking-[0.15em] text-[#e8e8f0] backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        Start
      </button>
    </div>
  );
}
