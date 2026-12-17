// ── How a run ends ──────────────────────────────────────────────────────────
// A streak won: congratulations, the XP it earned, and what's left of the
// level ("Next up: Chords in G"); a level cleared: congratulations and the
// next level or this one again (Peter, 2026-10-20). A run that ends without a
// streak: the best the player managed, and a try again. Both with how the run
// went: the score, the notes hit, the longest combo.

import { ArrowRight, Map as MapIcon, RotateCcw, Trophy } from 'lucide-react';
import { FixedDigits } from '@/components/common/FixedDigits';
import { MicroLabel } from '@/components/kit';
import { CAPTION, TAB } from '@/components/kit/libraryLook';
import {
  MODES,
  type ArcanumLevel,
  type ArcanumMode,
} from '@/curriculum/engine/majorArcanum/levels';
import type { ArcanumTask } from '@/curriculum/engine/majorArcanum/progress';
import { ARCADE_PRIMARY, ARCADE_SECONDARY } from '../arcadeChrome';
import { winXpLine } from '../scoring/ArcadeStreak';
import type { StreakWin } from '../scoring/useArcadeStreakReward';
import { taskTitle } from './LevelMap';

/** How the run went, whichever way it ended. */
interface RunStats {
  score: number;
  /** The longest run of notes in a row. */
  maxStreak: number;
  hits: number;
  /** Notes hit, of the notes played past, in percent. */
  accuracy: number;
}

export type RunOutcome = RunStats &
  (
    | {
        kind: 'won';
        task: ArcanumTask;
        /** Free play on the Circle: nothing to clear. */
        free: boolean;
        /** The level's next part, if any is left. */
        next: ArcanumTask | null;
        /** The level was cleared by this streak. */
        levelDone: boolean;
        /** The level after it, if the level was cleared (null after Maestro 6). */
        after: { mode: ArcanumMode; level: ArcanumLevel } | null;
        /** The mode was cleared by this streak. */
        modeDone: boolean;
      }
    | {
        kind: 'over';
        task: ArcanumTask;
        free: boolean;
        bestPhrases: number;
        target: number;
      }
  );

interface RunResultProps {
  outcome: RunOutcome;
  win: StreakWin | null;
  onPlay: (task: ArcanumTask) => void;
  onLevel: (mode: ArcanumMode, level: ArcanumLevel) => void;
  onMap: () => void;
}

const PRIMARY = ARCADE_PRIMARY;
const SECONDARY = ARCADE_SECONDARY;

/** The run in three numbers. */
function RunNumbers({ outcome }: { outcome: RunStats }) {
  const numbers = [
    { label: 'Score', value: outcome.score.toLocaleString() },
    { label: 'Notes hit', value: `${outcome.accuracy}%` },
    { label: 'Best combo', value: String(outcome.maxStreak) },
  ];
  return (
    <div className="flex items-center gap-6 rounded-xl bg-white/[0.06] px-6 py-3">
      {numbers.map((n) => (
        <div key={n.label} className="flex flex-col items-center gap-1">
          <MicroLabel className="font-normal">{n.label}</MicroLabel>
          <FixedDigits
            text={n.value}
            className="text-xl font-medium text-white"
          />
        </div>
      ))}
    </div>
  );
}

/** A run that missed its streak, said as it went. */
function overTitle(outcome: Extract<RunOutcome, { kind: 'over' }>) {
  if (outcome.hits === 0) return 'Let’s try that again';
  if (outcome.bestPhrases >= outcome.target - 1) return 'So close!';
  return 'Keep going';
}

export function RunResult({
  outcome,
  win,
  onPlay,
  onLevel,
  onMap,
}: RunResultProps) {
  const { task } = outcome;
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[#101012]/90 px-6 backdrop-blur-sm">
      <div className="flex max-w-lg flex-col items-center gap-4 text-center">
        {outcome.kind === 'won' ? (
          <>
            <span className="grid size-16 place-items-center rounded-full bg-white/[0.08]">
              <Trophy size={30} className="text-white" />
            </span>
            <h2 className="text-4xl text-white">
              {outcome.levelDone && !outcome.free
                ? outcome.after === null
                  ? 'You’ve conquered Major Arcanum!'
                  : outcome.modeDone
                    ? `${MODES[task.mode].label} conquered!`
                    : `Level ${task.level} complete!`
                : 'Congratulations!'}
            </h2>
            <p className={CAPTION}>
              Streak complete · {taskTitle(task)}
              {outcome.free ? ' (the Circle)' : ''}
            </p>
            {win && (
              <p
                className={
                  win.status === 'granted'
                    ? 'text-3xl font-normal text-white'
                    : 'text-sm text-white/70'
                }
              >
                {winXpLine(win)}
              </p>
            )}
            <RunNumbers outcome={outcome} />
            {outcome.modeDone && outcome.after && (
              <p className="text-sm text-white/70">
                {MODES[outcome.after.mode].label} is open:{' '}
                {MODE_NEWS[outcome.after.mode]}
              </p>
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {outcome.free ? (
                <>
                  <button
                    type="button"
                    className={PRIMARY}
                    onClick={() => onPlay(task)}
                  >
                    <RotateCcw size={16} /> Play again
                  </button>
                  <button
                    type="button"
                    className={SECONDARY}
                    onClick={() =>
                      onPlay({
                        ...task,
                        part: task.part === 'melody' ? 'chords' : 'melody',
                      })
                    }
                  >
                    {taskTitle({
                      ...task,
                      part: task.part === 'melody' ? 'chords' : 'melody',
                    })}
                  </button>
                  <button type="button" className={SECONDARY} onClick={onMap}>
                    <MapIcon size={16} /> Level map
                  </button>
                </>
              ) : outcome.next ? (
                <>
                  <button
                    type="button"
                    className={PRIMARY}
                    onClick={() => onPlay(outcome.next!)}
                  >
                    Next up: {taskTitle(outcome.next)} <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className={SECONDARY}
                    onClick={() => onPlay(task)}
                  >
                    <RotateCcw size={16} /> Replay {taskTitle(task)}
                  </button>
                </>
              ) : (
                <>
                  {outcome.after && (
                    <button
                      type="button"
                      className={PRIMARY}
                      onClick={() =>
                        onLevel(outcome.after!.mode, outcome.after!.level)
                      }
                    >
                      Go to {MODES[outcome.after.mode].label} Level{' '}
                      {outcome.after.level} <ArrowRight size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={outcome.after ? SECONDARY : PRIMARY}
                    onClick={() => onLevel(task.mode, task.level)}
                  >
                    <RotateCcw size={16} /> Replay Level {task.level}
                  </button>
                </>
              )}
            </div>
            {!outcome.free && (
              <button type="button" className={TAB} onClick={onMap}>
                Level map
              </button>
            )}
          </>
        ) : (
          <>
            <h2 className="text-4xl text-white">{overTitle(outcome)}</h2>
            <p className="text-white/70">
              {outcome.hits === 0
                ? 'Play the letters on the keys as each note reaches the line.'
                : `${taskTitle(task)}: your best was ${outcome.bestPhrases} of ${outcome.target} phrases in a row without a miss.`}
            </p>
            <RunNumbers outcome={outcome} />
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className={PRIMARY}
                onClick={() => onPlay(task)}
              >
                <RotateCcw size={16} /> Try again
              </button>
              <button type="button" className={SECONDARY} onClick={onMap}>
                <MapIcon size={16} /> Level map
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const MODE_NEWS: Record<ArcanumMode, string> = {
  novice: '',
  pro: 'melodies on 1–8, and 7th chords.',
  expert: 'two octaves of melody, and triads in every inversion.',
  maestro: 'three octaves of melody, and 7th chords in every inversion.',
};
