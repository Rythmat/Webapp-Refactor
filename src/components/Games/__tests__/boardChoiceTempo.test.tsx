// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PILL_ZONE } from '@/daw/ui/Pill';
import { installDomShims } from '@/daw/ui/__tests__/dom';
import { BoardChoiceGame } from '../BoardChoiceGame';

// ── Board Choice's tempo (owner, 2026-12-29) ────────────────────────────────
// The start screen sets the tempo with the Studio's own tempo control, in
// the Studio's pill, from 60 to 120 BPM; the tempo is each correct answer's
// points.
//
// Run: npx vitest run src/components/Games/__tests__/boardChoiceTempo.test.tsx

vi.mock('@/audio/AudioEngine', () => ({
  audioEngine: { metronome: { preload: vi.fn(), click: vi.fn() } },
}));
vi.mock('@/audio/core/toneBridge', () => ({ startTone: vi.fn() }));

installDomShims();
afterEach(cleanup);

const field = () =>
  screen.getByRole('spinbutton', { name: 'Tempo in beats per minute' });

describe('Board Choice’s tempo', () => {
  it('is the Studio’s tempo control, in the Studio’s pill', () => {
    render(<BoardChoiceGame />);
    const group = screen.getByRole('group', { name: 'Tempo' });
    expect(group.className).toContain(PILL_ZONE);
    expect(group).toContainElement(field());
    expect(field()).toHaveValue(100);
    expect(screen.getByText('Tempo — 100 pts per correct')).toBeInTheDocument();
    // The seven preset buttons it replaced are gone.
    expect(screen.queryByRole('button', { name: '60' })).toBeNull();
  });

  it('drags and types the tempo between 60 and 120', () => {
    render(<BoardChoiceGame />);
    const surface = screen.getByTestId('tempo-drag');
    const at = (clientX: number) => ({
      pointerId: 1,
      button: 0,
      clientX,
      clientY: 300,
    });
    // jsdom's window is 1024 wide: an eighth of it, left, is 15 BPM down.
    fireEvent.pointerDown(surface, at(500));
    fireEvent.pointerMove(surface, at(372));
    fireEvent.pointerUp(surface, at(372));
    expect(field()).toHaveValue(85);
    expect(screen.getByText('Tempo — 85 pts per correct')).toBeInTheDocument();
    fireEvent.change(field(), { target: { value: '160' } });
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(field()).toHaveValue(120);
    expect(screen.getByText('Tempo — 120 pts per correct')).toBeInTheDocument();
  });
});
