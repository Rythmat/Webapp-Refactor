import { FOCUS_RING, TRANSITION } from '@/daw/ui/styles';

// ── The Office's recipes (owner, 2026-11-09) ───────────────────────────────
// Built on the Studio's tokens and kit, so the Office reads as the Studio
// and the Globe do: pills on the rails, one stage card, a quiet Inspector.
// Colour stays for meaning (status, live, warnings), never decoration.

/**
 * One of a rail pill's segments, lit while it is the current page: by its
 * fill and its white text, not by weight (no bold in the Office; owner,
 * 2026-12-09).
 */
export const OFFICE_SEGMENT = `inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[0.8125rem] text-daw-pill-text hover:text-daw-text aria-[current=page]:bg-daw-pill-on aria-[current=page]:text-daw-text ${TRANSITION} ${FOCUS_RING} focus-visible:-outline-offset-2`;

/** A page in the stage: its gutters and its widest column. */
export const OFFICE_PAGE =
  'mx-auto flex w-full max-w-[86rem] flex-col gap-8 px-4 py-6 md:px-8 md:py-8';

/**
 * What a region of the Office's own two tabs wears (the dashboard, Lessons,
 * the rails, the Inspector, and the menus they open): the regular weight
 * everywhere, and the kit's type in rem. See ui/office.css.
 */
export const OFFICE_TYPE = 'office-regular office-scale';

/** A card on the stage: a step lighter than the stage itself. */
export const OFFICE_CARD =
  'rounded-[1.25rem] border border-white/[0.06] bg-white/[0.03]';

/** A list row in a card: the whole row is the link. */
export const OFFICE_ROW = `flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/[0.05] ${TRANSITION} ${FOCUS_RING}`;

/**
 * A row in one of the dashboard's ruled lists (Needs you, the inbox): the
 * whole row is the link. Its hover fill hangs half a rem past the text on
 * both sides, so the text keeps the section's left edge and never shifts.
 */
export const OFFICE_LIST_ROW = `-mx-2 flex items-center gap-3 rounded-lg px-2 hover:bg-white/[0.045] ${TRANSITION} ${FOCUS_RING} focus-visible:-outline-offset-2`;

/** A ruled list's item: a hairline under each, and over the first. */
export const OFFICE_LIST_ITEM = 'border-b border-daw-hairline first:border-t';

/** A section's title on a page: a size up from its rows, at their weight. */
export const OFFICE_SECTION_TITLE =
  'text-[1.125rem] font-normal leading-6 tracking-[-0.01em] text-daw-text';

/**
 * The kit's Button in the Office: regular weight (Glacial ships 400 and 700,
 * and the Office never uses the bold; owner, 2026-12-05) and its label in
 * rem, so it follows the app's scale. Pass it as the Button's className.
 */
export const OFFICE_BUTTON = 'font-normal text-[0.8125rem] leading-5';

/**
 * The title of one of the Office's own two tabs (the dashboard's greeting,
 * "Lessons"): the page's title but not its loudest line — on the dashboard
 * that is the lesson in the hero. Sized by the page's own width, so it
 * needs an `.office-dash` ancestor.
 */
export const OFFICE_HOME_TITLE =
  'text-[clamp(1.25rem,1.05rem+0.8cqi,1.5rem)] font-normal leading-tight tracking-[-0.02em] text-daw-text';

/** A page's title: big, regular weight, tight, as the console's and Learn's. */
export const OFFICE_PAGE_TITLE =
  'text-[clamp(1.75rem,3.2vw,2.5rem)] font-normal leading-tight tracking-[-0.02em] text-daw-text';
