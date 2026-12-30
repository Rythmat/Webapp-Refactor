import { describe, expect, it } from 'vitest';
import {
  BPM_PER_SCREEN,
  DRAG_SLOP_PX,
  pastSlop,
  startTempoDrag,
} from '../tempoDrag';

// Run: npx vitest run src/daw/shell/song/__tests__/tempoDrag.test.ts

const screen = { width: 1200, height: 800 };
const range = { min: 40, max: 300 };
const start = (bpm = 120) => startTempoDrag({ bpm, x: 600, y: 400 }, range);

describe('dragging the tempo', () => {
  it('moves 120 BPM over the length of the screen', () => {
    expect(BPM_PER_SCREEN).toBe(120);
    // Across the whole width; half of it is half as far.
    expect(start(100).move(600 + 1200, 400, screen)).toBe(220);
    expect(start(100).move(600 + 600, 400, screen)).toBe(160);
    // Up the whole height.
    expect(start(100).move(600, 400 - 800, screen)).toBe(220);
  });

  it('raises the tempo right and up, and lowers it left and down', () => {
    expect(start().move(700, 400, screen)).toBe(130);
    expect(start().move(600, 300, screen)).toBe(135);
    expect(start().move(500, 400, screen)).toBe(110);
    expect(start().move(600, 500, screen)).toBe(105);
    // Right and down at once: the two add up.
    expect(start().move(700, 500, screen)).toBe(115);
  });

  it('moves in whole BPM, from the start, so rounding never adds up', () => {
    const drag = start();
    // 1 px is 0.1 BPM across this screen.
    for (let x = 601; x <= 604; x++)
      expect(drag.move(x, 400, screen)).toBe(120);
    expect(drag.move(606, 400, screen)).toBe(121);
    expect(drag.move(700, 400, screen)).toBe(130);
    expect(drag.move(600, 400, screen)).toBe(120);
  });

  it('stops at the ends, and turns back at once', () => {
    const drag = start(290);
    // Pushed far past 300 …
    expect(drag.move(600 + 1200, 400, screen)).toBe(300);
    // … a step back comes down from 300, not from where 300 was passed.
    expect(drag.move(600 + 1100, 400, screen)).toBe(290);
    const down = start(50);
    expect(down.move(600, 400 + 800, screen)).toBe(40);
    expect(down.move(600, 400 + 700, screen)).toBe(55);
  });

  it('is a click until the pointer moves past the slop', () => {
    expect(pastSlop(0, 0)).toBe(false);
    expect(pastSlop(2, 2)).toBe(false);
    expect(pastSlop(DRAG_SLOP_PX, 0)).toBe(true);
    expect(pastSlop(0, -DRAG_SLOP_PX)).toBe(true);
  });
});
