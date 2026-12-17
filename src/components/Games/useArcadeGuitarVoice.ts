import { useCallback, useEffect, useRef, useState } from 'react';
import {
  loadGuitarVoice,
  releaseGuitarVoice,
  strumGuitarChord,
} from '@/learn/audio/guitar/guitarVoice';
import { midiAt } from '@/lib/guitar/fretboard';
import type { FretPosition } from '@/lib/guitar/types';

/** How long a plucked note rings, in seconds. */
const RING_SECONDS = 1.4;
const VELOCITY = 90;

/**
 * The Learn guitar's voice (the player's own tone: amp or acoustic) for an
 * arcade game. `load` is called from the click that starts the game, so the
 * browser lets its audio start; `ready` holds until it can sound. The voice
 * is let go when the game unmounts, since the amp tone keeps a model running.
 */
export function useArcadeGuitarVoice() {
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle');
  const loaded = useRef(false);

  useEffect(
    () => () => {
      if (loaded.current) releaseGuitarVoice();
    },
    [],
  );

  const load = useCallback(() => {
    if (loaded.current) return;
    loaded.current = true;
    setState('loading');
    loadGuitarVoice()
      .catch((err: unknown) => {
        // Fail open, as useGameAudio does: a broken voice mustn't lock the
        // player out of the game.
        console.error('[arcade] guitar voice failed to load', err);
      })
      .finally(() => setState('ready'));
  }, []);

  /** One note, on the string it is fretted on. */
  const pluck = useCallback((position: FretPosition) => {
    strumGuitarChord(
      [midiAt(position.string, position.fret)],
      RING_SECONDS,
      VELOCITY,
      undefined,
      [position],
    );
  }, []);

  return { ready: state === 'ready', load, pluck };
}
