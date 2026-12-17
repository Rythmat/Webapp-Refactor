import { Map as MapIcon, Pause, Play, SlidersHorizontal } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ArcadeGameHeader } from '../ArcadeGameHeader';
import { ARCADE_CHIP, ARCADE_DIVIDER, ARCADE_SEGMENT } from '../arcadeChrome';

export type MixChannel = 'melody' | 'backing' | 'drums' | 'metronome';

export type Volumes = Record<MixChannel | 'master', number>;

const MIX: { channel: MixChannel; label: string }[] = [
  { channel: 'melody', label: 'Keys' },
  { channel: 'backing', label: 'Band' },
  { channel: 'drums', label: 'Drums' },
  { channel: 'metronome', label: 'Click' },
];

interface GameHeaderProps {
  /** 'Novice · Level 2', or 'The Circle'; null on the level map. */
  where: string | null;
  /** 'Melody in G'. */
  what: string;
  /** A run is on screen (playing, counting in, paused or just ended). */
  inRun: boolean;
  paused: boolean;
  canPause: boolean;
  bpm: number;
  metronomeEnabled: boolean;
  midiStatus: string;
  volumes: Volumes;
  score: number;
  combo: number;
  multiplier: number;
  onTogglePause: () => void;
  onToggleMetronome: () => void;
  onChangeVolume: (channel: MixChannel | 'master', value: number) => void;
  onOpenMap: () => void;
}

/** Major Arcanum on the Arcade's bar: the run's controls, score and volume. */
export function GameHeader({
  where,
  what,
  inRun,
  paused,
  canPause,
  bpm,
  metronomeEnabled,
  midiStatus,
  volumes,
  score,
  combo,
  multiplier,
  onTogglePause,
  onToggleMetronome,
  onChangeVolume,
  onOpenMap,
}: GameHeaderProps) {
  return (
    <ArcadeGameHeader
      title="Major Arcanum"
      context={inRun && where ? `${where} · ${what}` : undefined}
      controls={
        <>
          {inRun && (
            <>
              <button
                type="button"
                onClick={onTogglePause}
                disabled={!canPause}
                aria-pressed={paused}
                title={`${paused ? 'Resume' : 'Pause'} (Esc)`}
                className={ARCADE_SEGMENT}
              >
                {paused ? <Play /> : <Pause />}
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={onToggleMetronome}
                aria-pressed={metronomeEnabled}
                className={ARCADE_SEGMENT}
              >
                Metronome
              </button>
              <span className={ARCADE_CHIP}>{bpm} BPM</span>
              <span aria-hidden className={ARCADE_DIVIDER} />
            </>
          )}
          <Popover>
            <PopoverTrigger className={ARCADE_SEGMENT}>
              <SlidersHorizontal />
              Mix
            </PopoverTrigger>
            <PopoverContent
              align="center"
              sideOffset={8}
              className="w-64 rounded-xl border-white/10 bg-[#1a1a1e] p-4 text-white"
            >
              <div className="flex flex-col gap-3">
                {MIX.map(({ channel, label }) => (
                  <label
                    key={channel}
                    className="flex items-center justify-between gap-3 text-[0.8125rem] text-white/70"
                  >
                    {label}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(volumes[channel] * 100)}
                      onChange={(e) =>
                        onChangeVolume(channel, Number(e.target.value) / 100)
                      }
                      className="h-1 w-36 cursor-pointer accent-white"
                    />
                  </label>
                ))}
                <p className="flex items-center gap-1.5 border-t border-white/10 pt-3 text-[0.75rem] text-white/50">
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${
                      midiStatus.includes('Active') ? 'bg-white' : 'bg-white/25'
                    }`}
                  />
                  {midiStatus}
                </p>
              </div>
            </PopoverContent>
          </Popover>
          {inRun && (
            <button
              type="button"
              onClick={onOpenMap}
              className={ARCADE_SEGMENT}
            >
              <MapIcon />
              Level map
            </button>
          )}
        </>
      }
      stats={[
        { label: 'Score', value: score.toLocaleString() },
        { label: 'Combo', value: combo },
        { label: 'Multiplier', value: `×${multiplier}` },
      ]}
      volume={{
        value: volumes.master,
        onChange: (v) => onChangeVolume('master', v),
      }}
    />
  );
}
