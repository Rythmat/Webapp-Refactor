// ── Dragging the tempo ──────────────────────────────────────────────────────
//
// The tempo control (TempoControl: the Studio's, Board Choice's) changes
// under a click and drag (owner, 2026-12-29): right and up raise it, left
// and down lower it, and a drag the whole length of the screen moves it
// 120 BPM (across the window's width, or down its height). A press that
// moves less than a few pixels is a click, which puts the field into typing.
//
// The tempo follows the pointer's distance from where the drag began, so
// rounding never adds up. Pushed past an end, it stops there and the drag
// starts over from that point, so turning back moves it at once.

/** A drag across the whole screen, either way, moves the tempo this far. */
export const BPM_PER_SCREEN = 120;
/** How far a press moves before it is a drag: less is a click. */
export const DRAG_SLOP_PX = 3;

export interface ScreenSize {
  width: number;
  height: number;
}

/** Whether a press that has moved (dx, dy) px has become a drag. */
export function pastSlop(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= DRAG_SLOP_PX;
}

export interface TempoDrag {
  /** The tempo, a whole BPM, for the pointer at (x, y). */
  move(x: number, y: number, screen: ScreenSize): number;
}

/**
 * A drag that began with the pointer at (x, y) and the tempo at `bpm`,
 * kept within `min`–`max`.
 */
export function startTempoDrag(
  start: { bpm: number; x: number; y: number },
  range: { min: number; max: number },
): TempoDrag {
  let { bpm: from, x: x0, y: y0 } = start;
  return {
    move(x, y, screen) {
      const across = screen.width > 0 ? (x - x0) / screen.width : 0;
      // Screen y grows downward: a move up raises the tempo.
      const up = screen.height > 0 ? (y0 - y) / screen.height : 0;
      const raw = from + (across + up) * BPM_PER_SCREEN;
      const next = Math.min(range.max, Math.max(range.min, raw));
      if (next !== raw) {
        from = next;
        x0 = x;
        y0 = y;
      }
      return Math.round(next);
    },
  };
}
