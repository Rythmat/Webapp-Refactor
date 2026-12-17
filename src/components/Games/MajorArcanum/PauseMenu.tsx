import { Map as MapIcon, Play, RotateCcw } from 'lucide-react';
import { PANEL } from '@/components/kit/libraryLook';
import { ARCADE_PRIMARY, ARCADE_SECONDARY } from '../arcadeChrome';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onMap: () => void;
}

/** A paused run: go on (Esc too), start it over, or back to the level map. */
export function PauseMenu({ onResume, onRestart, onMap }: PauseMenuProps) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 px-6 backdrop-blur-sm">
      <div
        role="dialog"
        aria-label="Paused"
        className={`${PANEL} flex w-full max-w-xs flex-col items-center gap-4 bg-[#1a1a1e] p-6 text-center`}
      >
        <h2 className="text-2xl text-white">Paused</h2>
        <div className="flex w-full flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={onResume}
            className={ARCADE_PRIMARY}
          >
            <Play /> Resume
          </button>
          <button
            type="button"
            onClick={onRestart}
            className={ARCADE_SECONDARY}
          >
            <RotateCcw /> Restart
          </button>
          <button type="button" onClick={onMap} className={ARCADE_SECONDARY}>
            <MapIcon /> Level map
          </button>
        </div>
        <p className="text-[0.75rem] text-white/50">Esc to resume</p>
      </div>
    </div>
  );
}
