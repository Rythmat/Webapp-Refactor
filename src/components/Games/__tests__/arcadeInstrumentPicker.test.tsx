// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArcadeInstrumentPicker } from '../ArcadeInstrumentPicker';
import { ArcadeStartScreen } from '../ArcadeStartScreen';
import type { ArcadeInstrument } from '../arcadeInstrument';

function Picker({ start = 'piano' }: { start?: ArcadeInstrument }) {
  const [value, setValue] = useState<ArcadeInstrument>(start);
  return <ArcadeInstrumentPicker value={value} onChange={setValue} />;
}

const radio = (name: string) => screen.getByRole('radio', { name });

describe('the arcade’s instrument picker', () => {
  afterEach(cleanup);

  it('sets the piano and the guitar side by side, the chosen one checked', () => {
    render(<Picker start="guitar" />);
    const group = screen.getByRole('radiogroup', { name: 'Instrument' });
    const cards = [...group.querySelectorAll('[role="radio"]')];
    expect(cards.map((c) => c.textContent)).toEqual(['Piano', 'Guitar']);
    expect(radio('Guitar').getAttribute('aria-checked')).toBe('true');
    expect(radio('Piano').getAttribute('aria-checked')).toBe('false');
    // One tab stop: the chosen card.
    expect(radio('Guitar').tabIndex).toBe(0);
    expect(radio('Piano').tabIndex).toBe(-1);
  });

  it('lights each card from behind', () => {
    render(<Picker />);
    for (const name of ['Piano', 'Guitar']) {
      const light = radio(name).querySelector('[data-backlight]');
      expect(light, name).not.toBeNull();
      // Shown on hover and keyboard focus; a soft glow stays on the choice.
      expect(light!.className).toContain('group-hover:opacity-100');
      expect(light!.className).toContain('group-focus-visible:opacity-100');
    }
    expect(
      radio('Piano').querySelector('[data-backlight]')!.className,
    ).toContain('opacity-45');
    expect(
      radio('Guitar').querySelector('[data-backlight]')!.className,
    ).toContain('opacity-0');
  });

  it('chooses with a click or the arrow keys', () => {
    render(<Picker />);
    fireEvent.click(radio('Guitar'));
    expect(radio('Guitar').getAttribute('aria-checked')).toBe('true');
    fireEvent.keyDown(radio('Guitar'), { key: 'ArrowLeft' });
    expect(radio('Piano').getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(radio('Piano'));
    fireEvent.keyDown(radio('Piano'), { key: 'ArrowRight' });
    expect(radio('Guitar').getAttribute('aria-checked')).toBe('true');
  });
});

describe('the chord games’ start screen', () => {
  afterEach(cleanup);

  it('puts the picker first, then the game’s settings, then Start', () => {
    const onStart = vi.fn();
    const { container } = render(
      <ArcadeStartScreen
        instrument="piano"
        onInstrumentChange={() => {}}
        onStart={onStart}
      >
        <div data-testid="settings" />
      </ArcadeStartScreen>,
    );
    const screenEl = container.querySelector('[data-arcade-start]')!;
    const order = [...screenEl.children].map((el) =>
      el.querySelector('[role="radiogroup"]')
        ? 'picker'
        : (el.getAttribute('data-testid') ?? el.textContent),
    );
    expect(order).toEqual(['picker', 'settings', 'Start']);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(onStart).toHaveBeenCalledOnce();
  });
});
