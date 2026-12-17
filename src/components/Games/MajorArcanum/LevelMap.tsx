// ── Major Arcanum's level map ───────────────────────────────────────────────
// Four modes, six levels each, every level's keys with their Melody and
// Chords marked as they're cleared (Peter, 2026-10-20). A level opens when
// the one before is cleared, a mode when the last one is; anything open can
// be played again. Expert and Maestro need a MIDI keyboard. The Circle (any
// key, free play) is for subscribers: "Upgrade to Access the Circle".

import { Check, Circle, Keyboard, Lock, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ART_FRAME,
  CAPTION,
  CARD_META,
  PANEL,
  TAB,
  TAB_ACTIVE,
} from '@/components/kit/libraryLook';
import { cn } from '@/components/utilities';
import {
  ARCANUM_LEVELS,
  ARCANUM_MODES,
  LEVEL_KEYS,
  MODES,
  levelBpm,
  type ArcanumLevel,
  type ArcanumMode,
  type ArcanumPart,
} from '@/curriculum/engine/majorArcanum/levels';
import {
  currentLevel,
  isCleared,
  levelCleared,
  levelOpen,
  modeOpen,
  nextTask,
  type ArcanumProgress,
  type ArcanumTask,
} from '@/curriculum/engine/majorArcanum/progress';
import { ArcadeHeaderArt } from '../ArcadeGameHeader';
import {
  ARCADE_PRIMARY_LG,
  ARCADE_SECONDARY,
  ARCADE_TITLE,
} from '../arcadeChrome';
import { keyLook } from './keyMapping';

/** What a mode asks of the player, in a line. */
const MODE_LINES: Record<ArcanumMode, string> = {
  novice: 'Melodies on 1–5 in short phrases · root-position triads',
  pro: 'Melodies on 1–8 · 7th chords join the triads',
  expert: 'Melodies over two octaves · triads in every inversion',
  maestro: 'Melodies over three octaves · 7th chords in every inversion',
};

const PART_NAMES: Record<ArcanumPart, string> = {
  melody: 'Melody',
  chords: 'Chords',
};

export const taskTitle = (task: ArcanumTask) =>
  `${PART_NAMES[task.part]} in ${keyLook(task.keyPc).keyName.replace(' Major', '')}`;

interface LevelMapProps {
  progress: ArcanumProgress;
  loading: boolean;
  saveFailed: boolean;
  midiConnected: boolean;
  /** 'MIDI Active · IAC Driver', as the keyboard hook says it. */
  midiStatus: string;
  isPremium: boolean;
  /** The level to show first (after a run, the one just played). */
  focus?: { mode: ArcanumMode; level: ArcanumLevel } | null;
  /** The level the player has chosen: the Circle plays at its difficulty. */
  onChoose: (mode: ArcanumMode, level: ArcanumLevel) => void;
  onPlay: (task: ArcanumTask) => void;
  onOpenCircle: () => void;
  onUpgrade: () => void;
}

export function LevelMap({
  progress,
  loading,
  saveFailed,
  midiConnected,
  midiStatus,
  isPremium,
  focus,
  onChoose,
  onPlay,
  onOpenCircle,
  onUpgrade,
}: LevelMapProps) {
  const [mode, setMode] = useState<ArcanumMode>(
    focus?.mode ?? currentLevel(progress).mode,
  );
  const [level, setLevel] = useState<ArcanumLevel>(
    focus?.level ?? currentLevel(progress).level,
  );
  // The account's progress arrives after the map opens: start where it says.
  useEffect(() => {
    if (focus || loading) return;
    const at = currentLevel(progress);
    setMode(at.mode);
    setLevel(at.level);
    // Once, when the progress has loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const onChooseRef = useRef(onChoose);
  onChooseRef.current = onChoose;
  useEffect(() => {
    onChooseRef.current(mode, level);
  }, [mode, level]);

  const config = MODES[mode];
  const needsMidi = config.midiRequired && !midiConnected;
  const open = levelOpen(progress, mode, level);
  const next = nextTask(progress, mode, level);
  const main: ArcanumTask = next ?? {
    mode,
    level,
    keyPc: LEVEL_KEYS[level][0],
    part: 'melody',
  };

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-[#101012]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        {/* The game's cover, its name and the Circle */}
        <div
          className={`relative flex min-h-40 flex-col justify-end gap-3 p-6 ${ART_FRAME}`}
        >
          <div aria-hidden className="absolute inset-0 -z-0">
            <ArcadeHeaderArt title="Major Arcanum" aspect={4.5} />
          </div>
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-md">
              <h2 className={ARCADE_TITLE}>Choose your level</h2>
              <p className={`mt-1 ${CAPTION} text-[0.8125rem] leading-5`}>
                Clear a key with a streak in Melody and a streak in Chords:
                phrases in a row without a miss.
              </p>
            </div>
            {isPremium ? (
              <button
                type="button"
                onClick={onOpenCircle}
                className={`${ARCADE_SECONDARY} bg-[#101012]/60 backdrop-blur-sm`}
              >
                <Circle /> The Circle: any key
              </button>
            ) : (
              <button
                type="button"
                onClick={onUpgrade}
                className={`${ARCADE_SECONDARY} bg-[#101012]/60 backdrop-blur-sm`}
              >
                <Lock /> Upgrade to Access the Circle
              </button>
            )}
          </div>
        </div>

        {/* Modes */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1" role="tablist">
            {ARCANUM_MODES.map((m) => {
              const isOpen = modeOpen(progress, m);
              const before = ARCANUM_MODES[ARCANUM_MODES.indexOf(m) - 1];
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={m === mode}
                  disabled={!isOpen}
                  title={
                    isOpen
                      ? undefined
                      : `Clear all six ${MODES[before].label} levels to open ${MODES[m].label}`
                  }
                  onClick={() => {
                    setMode(m);
                    setLevel(currentLevelIn(progress, m));
                  }}
                  className={cn(
                    TAB,
                    'gap-1.5',
                    m === mode && TAB_ACTIVE,
                    !isOpen &&
                      'cursor-not-allowed text-white/25 hover:text-white/25',
                  )}
                >
                  {!isOpen && <Lock size={12} />}
                  {MODES[m].label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3 px-1">
            <span className={CAPTION}>{MODE_LINES[mode]}</span>
            {config.midiRequired && (
              <span className="flex items-center gap-1 rounded-full bg-white/[0.08] px-2 py-0.5 text-[0.75rem] text-white/80">
                <Keyboard size={12} />
                {midiConnected
                  ? 'MIDI keyboard connected'
                  : 'Needs a MIDI keyboard: connect one to play'}
              </span>
            )}
          </div>
        </div>

        {/* Levels */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ARCANUM_LEVELS.map((l) => {
            const isOpen = levelOpen(progress, mode, l);
            const done = levelCleared(progress, mode, l);
            return (
              <button
                key={l}
                type="button"
                disabled={!isOpen}
                aria-pressed={l === level}
                onClick={() => setLevel(l)}
                className={cn(
                  PANEL,
                  'flex flex-col gap-2.5 p-3 text-left transition-colors',
                  l === level
                    ? 'ring-1 ring-white/40'
                    : isOpen
                      ? 'hover:bg-white/[0.09]'
                      : 'cursor-not-allowed opacity-40',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.875rem] font-normal text-white">
                    Level {l}
                  </span>
                  {done ? (
                    <Check size={16} className="text-white" />
                  ) : !isOpen ? (
                    <Lock size={14} className="text-white/40" />
                  ) : null}
                </div>
                <div className="flex flex-col gap-1.5">
                  {LEVEL_KEYS[l].map((keyPc) => {
                    const look = keyLook(keyPc);
                    return (
                      <span
                        key={keyPc}
                        className="flex items-center gap-2 text-[0.8125rem] text-white/80"
                      >
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: look.keyColor }}
                        />
                        <span className="w-6">
                          {look.keyName.replace(' Major', '')}
                        </span>
                        {(['melody', 'chords'] as const).map((part) => {
                          const cleared = isCleared(progress, {
                            mode,
                            level: l,
                            keyPc,
                            part,
                          });
                          return (
                            <span
                              key={part}
                              className={`flex items-center gap-0.5 text-[0.6875rem] ${
                                cleared ? 'text-white' : 'text-white/25'
                              }`}
                            >
                              {cleared && <Check size={10} />}
                              {PART_NAMES[part]}
                            </span>
                          );
                        })}
                      </span>
                    );
                  })}
                </div>
                <span className={CARD_META}>{levelBpm(mode, l)} BPM</span>
              </button>
            );
          })}
        </div>

        {/* The level chosen: its parts */}
        <div className={`${PANEL} p-4`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.875rem] font-normal text-white">
              {config.label} · Level {level}
            </span>
            <span className={CAPTION}>
              A streak: {config.streakPhrases.melody} Melody phrases or{' '}
              {config.streakPhrases.chords} Chords phrases in a row
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {LEVEL_KEYS[level].map((keyPc) => (
              <div key={keyPc} className="flex flex-wrap items-center gap-2">
                <span className="flex w-24 items-center gap-2 text-[0.875rem] text-white/80">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: keyLook(keyPc).keyColor }}
                  />
                  {keyLook(keyPc).keyName}
                </span>
                {(['melody', 'chords'] as const).map((part) => {
                  const task = { mode, level, keyPc, part };
                  const done = isCleared(progress, task);
                  return (
                    <button
                      key={part}
                      type="button"
                      disabled={!open || needsMidi}
                      onClick={() => onPlay(task)}
                      className={`${ARCADE_SECONDARY} h-8 px-3 text-[0.75rem] disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      {done && <Check />}
                      {done ? `Replay ${PART_NAMES[part]}` : PART_NAMES[part]}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={!open || needsMidi}
            onClick={() => onPlay(main)}
            className={`${ARCADE_PRIMARY_LG} mt-4 w-full disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <Play />
            {next ? `Play ${taskTitle(next)}` : `Replay Level ${level}`}
          </button>
          {saveFailed && (
            <p className="mt-2 text-[0.75rem] text-amber-300">
              Your progress couldn’t be saved just now. It will be saved with
              your next cleared part.
            </p>
          )}
          <p className={`mt-3 flex flex-wrap items-center gap-1.5 ${CAPTION}`}>
            <span
              aria-hidden
              className={`size-1.5 rounded-full ${
                midiConnected ? 'bg-white' : 'bg-white/25'
              }`}
            />
            {midiStatus}
            {!config.midiRequired &&
              ' · or play on the computer keyboard: the letters show on the keys.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/** The furthest open level of a mode. */
function currentLevelIn(
  progress: ArcanumProgress,
  mode: ArcanumMode,
): ArcanumLevel {
  let at: ArcanumLevel = 1;
  for (const l of ARCANUM_LEVELS) if (levelOpen(progress, mode, l)) at = l;
  return at;
}
