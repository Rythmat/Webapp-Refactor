// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// ── The top bar (milestones 2.5, 2.7, B4a) ─────────────────────────────────
// Three zones (project, views, share), the lesson anchors kept, '⋯', and
// the fold: in a window too narrow for the zones, the bar takes every fold
// step. The transport and the song are the bottom rail's, the Inspector's
// toggle the side rail's (B4a). The white Export pill (2.15) sits between
// '⋯' and the avatar, the bar's one primary button, and folds to its icon
// last; '⋯' has Find a command, the palette.
//
// Run: npx vitest run src/daw/shell/topbar/__tests__/TopBar.test.tsx

vi.mock('@/contexts/AuthContext/hooks/useAuthToken', () => ({
  useAuthToken: () => 'tok',
}));
vi.mock('@/components/ClassroomLayout/useTopRailStats', () => ({
  useTopRailStats: () => ({
    totalXp: 1250,
    level: 4,
    streakDays: 3,
    unlockedCount: 2,
    notificationCount: 0,
    userName: 'Ana Lee',
    avatarConfig: undefined,
  }),
}));
vi.mock('@/components/ui/UserAvatarPattern', () => ({
  UserAvatarPattern: () => null,
}));
vi.mock('@/daw/components/Prism/CircleOfFifths', () => ({
  CircleOfFifths: () => null,
}));
vi.mock('@/daw/hooks/useTransport', () => ({
  seekTo: vi.fn(),
  previewTempo: vi.fn(),
}));

import { useAppRail } from '@/layouts/DashboardLayout/appRailStore';
import { useMusicalTypingStore } from '@/daw/commands/musicalTypingStore';
import {
  DEFAULT_EXPORT_CHOICES,
  useExportDialogStore,
} from '@/daw/shell/export/exportDialogStore';
import { usePaletteStore } from '@/daw/shell/help/usePaletteStore';
import { useStore } from '@/daw/store';
import { TopBar } from '../TopBar';
import { FOLD_STEPS, MAX_FOLD } from '../useToolbarOverflow';

function renderBar() {
  return render(
    <MemoryRouter>
      <TopBar />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
  useMusicalTypingStore.setState({ enabled: false });
  useExportDialogStore.setState({
    isOpen: false,
    tab: 'audio',
    choices: DEFAULT_EXPORT_CHOICES,
  });
  usePaletteStore.setState({ isOpen: false, opener: null });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('the top bar', () => {
  it('has the project, transport and song-and-share zones, with the lesson anchors', () => {
    renderBar();
    for (const name of ['Project', 'Transport', 'Song and account']) {
      expect(screen.getByRole('group', { name })).toBeInTheDocument();
    }
    // The floating frame (S0): each zone's controls sit in pills.
    for (const name of [
      'Project name and menu',
      'Undo and redo',
      'Transport controls',
      'Position',
      'Song',
      'More',
    ]) {
      expect(screen.getByRole('group', { name })).toHaveClass('bg-daw-pill');
    }
    for (const id of ['file-menu', 'transport-bpm']) {
      expect(
        document.querySelector(`[data-tutorial-id="${id}"]`),
      ).not.toBeNull();
    }
    expect(screen.getByTestId('transport-play')).toBeInTheDocument();
    // The view tabs are the bottom rail's (2026-10-21).
    expect(screen.queryByRole('tab', { name: 'Mix' })).toBeNull();
    // Trimmed (2.7): no Back, Forward or Stop; Help, Settings and the
    // computer keyboard's switch are in '⋯'; Share is an icon; the typing
    // chip went to the bottom rail's Typing keys (2026-10-21).
    for (const id of [
      'transport-back',
      'transport-forward',
      'transport-stop',
      'settings-button',
      'help-menu',
      'musical-typing-chip',
      // B4a: the Song chip and the Inspector's toggle left the bar.
      'song-chip',
      'inspector-toggle',
    ]) {
      expect(screen.queryByTestId(id)).toBeNull();
    }
    // 2026-10-21: sessions are the side rail's People panel's alone, and the
    // save chip shows only when work is at risk.
    expect(screen.queryByTestId('share-pill')).toBeNull();
    // The chip keeps its state on a hidden marker; nothing of it shows.
    expect(screen.getByTestId('save-chip')).not.toBeVisible();
    // Metronome, Back to start, Record, Play, Loop: no bar skips.
    const transport = screen.getByRole('group', { name: 'Transport controls' });
    expect(
      within(transport)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual(['Metronome', 'Back to start', 'Record', 'Play', 'Loop']);
    expect(screen.getByTestId('top-bar')).toHaveAttribute('data-fold', '0');
  });

  it('opens the metronome settings from ⋯, under the metronome', async () => {
    renderBar();
    fireEvent.keyDown(screen.getByTestId('top-bar-overflow'), {
      key: 'Enter',
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('metronome-settings-menu-item'));
    });
    await waitFor(() =>
      expect(screen.getByTestId('click-menu')).toBeInTheDocument(),
    );
  });

  it('holds Snap to grid and Timeline display in ⋯', () => {
    renderBar();
    fireEvent.keyDown(screen.getByTestId('top-bar-overflow'), {
      key: 'Enter',
    });
    expect(screen.getByTestId('grid-menu')).toBeInTheDocument();
    expect(screen.getByTestId('timeline-display-menu')).toBeInTheDocument();
  });

  it('keeps Help, Settings and the computer keyboard in ⋯', () => {
    renderBar();
    fireEvent.keyDown(screen.getByTestId('top-bar-overflow'), {
      key: 'Enter',
    });
    for (const name of [
      /Keyboard shortcuts/,
      /Lessons/,
      /Audio & MIDI settings/,
    ]) {
      expect(screen.getByRole('menuitem', { name })).toBeInTheDocument();
    }
    fireEvent.click(
      screen.getByRole('menuitemcheckbox', {
        name: /Play notes from the computer keyboard/,
      }),
    );
    expect(useMusicalTypingStore.getState().enabled).toBe(true);
    // Its state shows on the bottom rail's Typing keys, not here
    // (2026-10-21).
    expect(screen.queryByTestId('musical-typing-chip')).toBeNull();
  });

  it('folds when the window is too narrow, the key last', () => {
    // A 600 px bar with zones that need 400 px each: every fold step.
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.dataset.testid === 'top-bar' ? 600 : 0;
      },
    );
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.dataset.zone ? 400 : 0;
      },
    );
    renderBar();
    // The steps, in order (owner, 2026-10-22: the bar overlapped below
    // about 1040 px with two): the name, the key, the transport off centre,
    // the tempo compact, the name again, then the time signature and the
    // click into the Settings menu.
    expect(FOLD_STEPS).toEqual([
      'name-narrow',
      'key-short',
      'uncentre',
      'tempo-compact',
      'name-min',
      'metre-in-menu',
      'click-in-menu',
    ]);
    const bar = screen.getByTestId('top-bar');
    expect(bar).toHaveAttribute('data-fold', String(MAX_FOLD));
    // No longer centred: each zone its own width, spread across the bar.
    expect(bar.style.gridTemplateColumns).toBe('auto auto auto');
  });

  it('has Export, its icon only and bare, after Settings at the bar’s end', () => {
    renderBar();
    const share = screen.getByRole('group', { name: 'Song and account' });
    const pill = within(share).getByTestId('export-pill');
    expect(pill).toHaveAccessibleName('Export');
    expect(pill).not.toHaveTextContent('Export');
    expect(pill).toHaveAttribute('data-variant', 'bare');
    expect(pill).toHaveAttribute('data-tutorial-id', 'export-pill');
    const after = (a: Element, b: Element) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(after(screen.getByTestId('top-bar-overflow'), pill)).toBe(true);
    // The avatar moved to the app rail (owner, 2026-11-10).
    expect(screen.queryByTestId('avatar-menu')).toBeNull();
  });

  it('has no white button (Export lost its pill, 2026-10-21)', () => {
    renderBar();
    expect(
      screen
        .getByTestId('top-bar')
        .querySelectorAll('[data-variant="primary"]'),
    ).toHaveLength(0);
  });

  it('names the menu Settings, a gear', () => {
    renderBar();
    expect(screen.getByTestId('top-bar-overflow')).toHaveAccessibleName(
      'Settings',
    );
  });

  it('opens the Export dialog on Audio from the pill', () => {
    useExportDialogStore.setState({ tab: 'notation' });
    renderBar();
    fireEvent.click(screen.getByTestId('export-pill'));
    expect(useExportDialogStore.getState()).toMatchObject({
      isOpen: true,
      tab: 'audio',
    });
  });

  it('opens the command palette from ⋯ ▸ Find a command', () => {
    renderBar();
    fireEvent.keyDown(screen.getByTestId('top-bar-overflow'), {
      key: 'Enter',
    });
    const item = screen.getByTestId('palette-menu-item');
    expect(item).toHaveTextContent('Find a command');
    expect(usePaletteStore.getState().isOpen).toBe(false);
    fireEvent.click(item);
    expect(usePaletteStore.getState().isOpen).toBe(true);
  });

  it('opens the app rail from its left end while the rail is shut', () => {
    useAppRail.setState({ open: false });
    renderBar();
    const project = screen.getByRole('group', { name: 'Project' });
    const toggle = within(project).getByRole('button', {
      name: 'Open sidebar',
    });
    fireEvent.click(toggle);
    expect(useAppRail.getState().sheetOpen || useAppRail.getState().open).toBe(
      true,
    );
  });
});
