import { PAGE_TITLE } from '@/components/kit/libraryLook';
import {
  OUTLINE_PILL,
  WHITE_PILL,
  WHITE_PILL_LG,
} from '@/components/kit/pills';
import { cn } from '@/components/utilities';
import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';

/**
 * Shared Arcade chrome class strings — a single source of truth so the app's
 * dark-glass idiom (base #101012 + white-opacity surfaces + subtle borders) isn't
 * re-scattered across the ~13 game modules. Mirrors the rest of the app
 * (ClassroomDashboard / ActivityCard) rather than the Arcade's old zinc/dark-hex.
 *
 * These cover CHROME only — page/panel backgrounds, cards, the header bar's
 * controls. Gameplay colors (feedback greens/reds, viz scales, cable codes,
 * musical key colours) are intentionally NOT tokenized here; they stay as-is
 * in each game. Chrome is white and white-alpha only, and Glacial is never
 * bold in the Arcade (owner, 2026-12-05): the kit's bold pills and titles
 * come here at the regular weight.
 */

/** Page/game root — the app base, continuous with the dashboard wrapper. */
export const ARCADE_ROOT = 'bg-[#101012]';

/** Interactive glass card (hub tiles, level-select cards). */
export const ARCADE_CARD =
  'rounded-2xl border border-white/10 bg-white/[0.03] transition-colors hover:border-white/25 hover:bg-white/[0.05]';

/** Static nested glass panel. */
export const ARCADE_PANEL = 'rounded-xl border border-white/10 bg-white/[0.02]';

/**
 * A control in the header bar's centre pill (ArcadeGameHeader puts them in
 * the Studio's PILL_ZONE): the Globe's segment, lit while it's pressed or the
 * current one — a mode, a level, a toggle that's on.
 */
export const ARCADE_SEGMENT = `inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[0.8125rem] text-daw-pill-text hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-daw-pill-text aria-pressed:bg-daw-pill-on aria-pressed:text-white aria-[current=true]:bg-daw-pill-on aria-[current=true]:text-white aria-checked:bg-daw-pill-on aria-checked:text-white [&_svg]:size-3.5 ${TRANSITION} ${FOCUS_RING}`;

/** A segment that only shows an icon (pause, settings). */
export const ARCADE_ICON_SEGMENT = `inline-flex size-8 shrink-0 items-center justify-center rounded-full text-daw-pill-text hover:text-white aria-pressed:bg-daw-pill-on aria-pressed:text-white disabled:opacity-40 [&_svg]:size-4 ${TRANSITION} ${FOCUS_RING}`;

/** A readout in the centre pill that isn't a control: "72 BPM", "Level 2 · G". */
export const ARCADE_CHIP =
  'inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-[0.8125rem] text-white/70';

/** A hairline between groups of controls in the centre pill. */
export const ARCADE_DIVIDER = 'mx-1 h-4 w-px shrink-0 bg-white/10';

/** The kit's white pill (the one primary action), at the regular weight. */
export const ARCADE_PRIMARY = cn(WHITE_PILL, 'font-normal');
export const ARCADE_PRIMARY_LG = cn(WHITE_PILL_LG, 'font-normal');

/** The kit's hairline pill, at the regular weight. */
export const ARCADE_SECONDARY = cn(OUTLINE_PILL, 'font-normal');

/** A screen's big title, at the regular weight. */
export const ARCADE_TITLE = cn(PAGE_TITLE, 'font-normal');
