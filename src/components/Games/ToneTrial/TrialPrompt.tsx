import type { ReactNode } from 'react';
import { MicroLabel } from '@/components/kit';

// ── A challenge's heading ──────────────────────────────────────────────────
// The challenges change at random, so each says which activity it is and
// what it asks, over its board.

export interface TrialActivityProps {
  /** Played on the guitar's neck; the piano's keyboard otherwise. */
  guitar: boolean;
  /** A wrong answer: a strike. The challenge stays up, to try again. */
  onWrong: () => void;
  /** Answered right: the trial moves on. Called once. */
  onSolved: () => void;
}

export function TrialPrompt({
  activity,
  children,
}: {
  activity: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <MicroLabel>{activity}</MicroLabel>
      <p className="m-0 text-lg font-normal tracking-wide text-[#ddd6fe]">
        {children}
      </p>
    </div>
  );
}
