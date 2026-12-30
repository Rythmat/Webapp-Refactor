// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { installDomShims } from '@/daw/ui/__tests__/dom';
import { TempoControl } from '../TempoControl';

// ── The tempo control on a page of its own (Board Choice's) ─────────────────
// The Studio's tempo control with no store behind it: the page holds the
// tempo and hears every change, and the control keeps what it sends to the
// page's range. The Studio's own, over the store and undo, is tested in
// bottombar/__tests__/songControls.test.tsx.
//
// Run: npx vitest run src/daw/shell/song/__tests__/TempoControl.test.tsx

installDomShims();
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const sent: number[] = [];
function Page({ start = 100 }: { start?: number }) {
  const [bpm, setBpm] = useState(start);
  return (
    <TempoControl
      value={bpm}
      min={60}
      max={120}
      onSet={(next) => {
        sent.push(next);
        setBpm(next);
      }}
    />
  );
}

const field = () =>
  screen.getByRole('spinbutton', { name: 'Tempo in beats per minute' });
const surface = () => screen.getByTestId('tempo-drag');
// jsdom's window is 1024 × 768: 120 BPM across, or up, the whole of it.
const at = (clientX: number, clientY: number) => ({
  pointerId: 1,
  button: 0,
  clientX,
  clientY,
});

describe('the tempo control, on a page of its own', () => {
  it('looks as the Studio’s: the number, BPM and Tap, in a named group', () => {
    render(<Page />);
    expect(screen.getByRole('group', { name: 'Tempo' })).toBeInTheDocument();
    expect(field()).toHaveValue(100);
    expect(screen.getByText('BPM')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Tap tempo/ }),
    ).toBeInTheDocument();
  });

  it('drags the page’s tempo as it moves, within its range', () => {
    sent.length = 0;
    render(<Page />);
    fireEvent.pointerDown(surface(), at(500, 400));
    // An eighth of the width: 15 BPM.
    fireEvent.pointerMove(surface(), at(628, 400));
    expect(field()).toHaveValue(115);
    // Far past the top of the range: it stops at 120 …
    fireEvent.pointerMove(surface(), at(1000, 0));
    expect(field()).toHaveValue(120);
    // … and comes straight back down when the drag turns.
    fireEvent.pointerMove(surface(), at(872, 0));
    expect(field()).toHaveValue(105);
    fireEvent.pointerMove(surface(), at(0, 768));
    fireEvent.pointerUp(surface(), at(0, 768));
    expect(field()).toHaveValue(60);
    expect(Math.min(...sent)).toBe(60);
    expect(Math.max(...sent)).toBe(120);
    expect(field()).not.toHaveFocus();
  });

  it('keeps a typed tempo to the range', () => {
    render(<Page />);
    fireEvent.change(field(), { target: { value: '200' } });
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(field()).toHaveValue(120);
    fireEvent.change(field(), { target: { value: '30' } });
    fireEvent.blur(field());
    expect(field()).toHaveValue(60);
    // Not a number: the tempo stays as it was.
    fireEvent.change(field(), { target: { value: '' } });
    fireEvent.blur(field());
    expect(field()).toHaveValue(60);
  });

  it('keeps a tapped tempo to the range', () => {
    render(<Page start={80} />);
    const tap = screen.getByRole('button', { name: /^Tap tempo/ });
    const now = vi.spyOn(performance, 'now');
    // Taps 400 ms apart: 150 BPM, past the top.
    for (const t of [0, 400, 800]) {
      now.mockReturnValue(t);
      fireEvent.click(tap);
    }
    expect(field()).toHaveValue(120);
  });
});
