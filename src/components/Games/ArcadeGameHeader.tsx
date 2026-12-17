import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArtCover } from '@/components/art/ArtCover';
import { FixedDigits } from '@/components/common/FixedDigits';
import { MicroLabel } from '@/components/kit';
import { RAIL_BUTTON } from '@/components/kit/libraryLook';
import { GameRoutes } from '@/constants/routes';
import { PILL_ZONE } from '@/daw/ui/Pill';
import { VolumeDial } from './VolumeDial';
import { artForTitle } from './arcadeGames';
import { StreakMeter } from './scoring/ArcadeStreak';

/**
 * A game's cover art (lib/art, as on its Arcade tile), still, under a wash
 * dark enough for text to read: for a game's start or level screen. The bar
 * itself carries no art (owner, 2026-12-05).
 */
export const ArcadeHeaderArt = ({
  title,
  aspect = 10,
}: {
  title: string;
  /** Width ÷ height of the box it fills. */
  aspect?: number;
}) => {
  // The words sit on the left: the lines fade out toward them (270°).
  const art = artForTitle(title);
  return (
    <>
      <ArtCover
        seed={art.seed}
        kind={art.kind}
        variant={art.variant}
        mode={art.mode}
        palette={art.palette ?? 'white'}
        density="hero"
        aspect={aspect}
        fade={270}
      />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,16,18,0.92), rgba(16,16,18,0.55) 45%, rgba(16,16,18,0.2))',
        }}
      />
    </>
  );
};

export interface HeaderStat {
  label: string;
  /** A number or text is drawn in fixed-width digits; a node as it is. */
  value: ReactNode;
}

interface ArcadeGameHeaderProps {
  title: string;
  /**
   * Where the player is, beside the title: 'Novice · Level 1 · Melody in C'.
   * Shown on wide screens only.
   */
  context?: ReactNode;
  /**
   * The centre pill's controls — mode toggles, levels, tempo, pause,
   * settings — built from arcadeChrome's ARCADE_SEGMENT / ARCADE_CHIP.
   */
  controls?: ReactNode;
  /** Labelled stats on the right (score, lives, accuracy…). */
  stats?: HeaderStat[];
  /** The game's volume: a knob at the bar's far right. */
  volume?: { value: number; onChange: (v: number) => void };
}

/**
 * The shared arcade game header: one 44px bar like the Studio's, Globe's and
 * Office's top bars (owner, 2026-12-05). Left, back to the Arcade and the
 * game's name; centre, the game's controls in one pill; right, the streak
 * (when the page counts one), the stats and the volume. Every game renders
 * one at the top of its window, so the chrome sits in the same places in
 * every game.
 */
export function ArcadeGameHeader({
  title,
  context,
  controls,
  stats,
  volume,
}: ArcadeGameHeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="relative z-30 grid h-11 w-full shrink-0 grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-2 border-b border-white/[0.06] bg-[#101012] px-2">
      {/* The sides keep their width; the centre pill gives way and scrolls. */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(GameRoutes.root())}
          aria-label="Back to Arcade"
          title="Back to Arcade"
          className={RAIL_BUTTON}
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="shrink-0 whitespace-nowrap text-[0.9375rem] font-normal text-white">
          {title}
        </h1>
        {context && (
          <span className="hidden max-w-64 truncate text-[0.75rem] text-white/50 xl:inline">
            {context}
          </span>
        )}
      </div>

      <div className="flex min-w-0 justify-center">
        {controls && (
          <div
            role="toolbar"
            aria-label={`${title} controls`}
            className={`${PILL_ZONE} max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          >
            {controls}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-4 pr-1">
        <StreakMeter />
        {stats?.map((s, i) => (
          <div
            key={s.label}
            className={`items-baseline gap-1.5 ${i > 0 ? 'hidden xl:flex' : 'flex'}`}
          >
            <MicroLabel className="font-normal">{s.label}</MicroLabel>
            <span className="text-[0.9375rem] font-medium text-white">
              {typeof s.value === 'string' || typeof s.value === 'number' ? (
                <FixedDigits text={String(s.value)} />
              ) : (
                s.value
              )}
            </span>
          </div>
        ))}
        {volume && (
          <VolumeDial value={volume.value} onChange={volume.onChange} compact />
        )}
      </div>
    </header>
  );
}
