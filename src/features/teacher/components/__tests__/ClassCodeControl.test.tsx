// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LiveClassCode } from '@/hooks/data/classrooms/useClassCode';
import { ClassCodeControl } from '../ClassCodeControl';

/**
 * The class page's class code: "Create Classroom Code" until there is one,
 * then the code and its countdown in the button's place, with "Regenerate
 * Code" underneath. Only teachers who can manage the class make codes.
 */

const state = vi.hoisted(() => ({
  live: null as LiveClassCode | null,
  create: vi.fn(),
  isCreating: false,
  error: null as unknown,
}));

vi.mock('@/hooks/data', async () => ({
  formatCountdown: (await import('@/hooks/data/classrooms/useClassCode'))
    .formatCountdown,
  useClassCode: () => state,
}));

const LIVE: LiveClassCode = {
  code: 'ABCD2345',
  expiresAt: new Date('2026-12-29T10:10:00Z'),
  secondsLeft: 543,
};

beforeEach(() => {
  state.live = null;
  state.create.mockReset();
  state.isCreating = false;
  state.error = null;
});

afterEach(() => {
  cleanup();
});

describe('without a live code', () => {
  it('offers to create one', () => {
    render(<ClassCodeControl classroomId="c1" canManage />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Create Classroom Code' }),
    );
    expect(state.create).toHaveBeenCalledOnce();
    expect(screen.queryByRole('group', { name: 'Class code' })).toBeNull();
  });

  it('shows nothing to a teacher who can’t manage the class', () => {
    const { container } = render(
      <ClassCodeControl classroomId="c1" canManage={false} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('says when making one failed', () => {
    state.error = new Error('nope');
    render(<ClassCodeControl classroomId="c1" canManage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t make a code');
  });
});

describe('with a live code', () => {
  it('shows the code and its countdown in the button’s place', () => {
    state.live = LIVE;
    render(<ClassCodeControl classroomId="c1" canManage />);

    const code = screen.getByRole('group', { name: 'Class code' });
    expect(code).toHaveTextContent('ABCD2345');
    expect(code).toHaveTextContent('Expires in 9:03');
    expect(
      screen.queryByRole('button', { name: 'Create Classroom Code' }),
    ).toBeNull();
  });

  it('regenerates it from underneath', () => {
    state.live = LIVE;
    render(<ClassCodeControl classroomId="c1" canManage />);
    const code = screen.getByRole('group', { name: 'Class code' });
    const regenerate = screen.getByRole('button', { name: 'Regenerate Code' });
    expect(
      code.compareDocumentPosition(regenerate) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.click(regenerate);
    expect(state.create).toHaveBeenCalledOnce();
  });

  it('shows it, without Regenerate, to a teacher who can’t manage the class', () => {
    state.live = LIVE;
    render(<ClassCodeControl classroomId="c1" canManage={false} />);
    expect(screen.getByRole('group', { name: 'Class code' })).toHaveTextContent(
      'ABCD2345',
    );
    expect(
      screen.queryByRole('button', { name: 'Regenerate Code' }),
    ).toBeNull();
  });
});
