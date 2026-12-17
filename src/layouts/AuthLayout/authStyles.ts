/**
 * Landing-look recipes for the auth pages (MagneticButton can't stretch to
 * full width, which the auth column needs).
 */

/** Full-width light pill: the landing's primary action. */
export const AUTH_PRIMARY_BUTTON =
  'inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#151518] disabled:pointer-events-none disabled:opacity-50';

/**
 * Text field to match the pills. 16px text so iOS doesn't zoom in on focus;
 * dark `color-scheme` and the text-fill colour keep autofilled values light.
 * The border colour comes from `.dashboard-root`, which resets it everywhere.
 */
export const AUTH_INPUT =
  'h-10 w-full rounded-full border bg-white/[0.04] px-4 text-base text-white caret-white [color-scheme:dark] placeholder:text-white/35 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-50 [&:-webkit-autofill]:[-webkit-text-fill-color:#fff]';

/** Inline text action (looks like a link, may be a button). */
export const AUTH_TEXT_LINK =
  'rounded-sm text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:pointer-events-none disabled:opacity-50';
