/**
 * Rule 2 — Response-privacy firewall tests.
 *
 * Projector-view payloads must contain no participant identifiers, and
 * `check-in` interactions must NEVER surface on the projector. Enforced by
 * `buildProjectorView`.
 *
 * The other half of Rule 2 — a student never receives another student's
 * responses — is the server's: the classroom-session party never sends peer
 * responses to student sockets (src/daw/collab/server/classroom_session/party.ts,
 * docs/classroom-v2/ws-protocol.md "Student sockets").
 */
import { describe, expect, it } from 'vitest';
import type { Interaction, InteractionResponse } from '../types';
import { buildProjectorView } from './buildProjectorView';

const IDENTIFIER_MARKERS = ['enrollmentid', 'displayname'];

const choiceInteraction: Interaction = {
  id: 'ix-choice',
  type: 'choice',
  question: { en: 'Which chord is it?' },
  shareable: true,
  choice: {
    options: [{ en: 'C major' }, { en: 'G major' }, { en: 'D minor' }],
    multi: false,
  },
};

const textInteraction: Interaction = {
  id: 'ix-text',
  type: 'text',
  question: { en: 'Describe the feeling in one word.' },
  shareable: true,
  text: { maxLen: 40 },
};

const nonShareableInteraction: Interaction = {
  id: 'ix-private-text',
  type: 'text',
  question: { en: 'A private prompt the teacher opted out of sharing.' },
  shareable: false,
  text: { maxLen: 100 },
};

const checkInInteraction: Interaction = {
  id: 'ix-checkin',
  type: 'check-in',
  question: { en: 'How are you today?' },
  shareable: true, // Deliberately-wrong. The selector must refuse regardless.
  checkIn: { style: 'emoji' },
};

const makeResponse = (
  overrides: Partial<InteractionResponse>,
): InteractionResponse => ({
  id: 'r-' + Math.random().toString(36).slice(2, 8),
  interactionId: 'ix-choice',
  enrollmentId: 'en-secret-student-name-123',
  sessionId: 'sess-abc',
  payload: { kind: 'text', text: 'placeholder' },
  createdAt: '2026-07-15T14:23:00Z',
  ...overrides,
});

// ============================================================
// Rule 2b — buildProjectorView
// ============================================================

describe('buildProjectorView firewall (Rule 2b)', () => {
  it('emits no participant identifiers on the projector payload', () => {
    const responses = [
      makeResponse({
        interactionId: 'ix-text',
        enrollmentId: 'en-alice',
        payload: { kind: 'text', text: 'Curious' },
      }),
      makeResponse({
        interactionId: 'ix-text',
        enrollmentId: 'en-bob',
        payload: { kind: 'text', text: 'Focused' },
      }),
    ];

    const view = buildProjectorView(textInteraction, responses, 'sess-abc');
    expect(view.emit).toBe(true);
    expect(view.responses).toHaveLength(2);

    const serialized = JSON.stringify(view).toLowerCase();
    // The identifier field names themselves must not appear on the wire.
    for (const marker of IDENTIFIER_MARKERS) {
      expect(serialized).not.toContain(marker);
    }
    // The identifier VALUES must not appear either.
    expect(serialized).not.toContain('en-alice');
    expect(serialized).not.toContain('en-bob');
  });

  it('refuses to emit a check-in interaction on the projector at all', () => {
    const responses = [
      makeResponse({
        interactionId: 'ix-checkin',
        payload: { kind: 'check-in', value: 'tired' },
      }),
    ];

    const view = buildProjectorView(checkInInteraction, responses, 'sess-abc');
    expect(view.emit).toBe(false);
    expect(view.reason).toBe('check_in');
    expect(view.responses).toEqual([]);
  });

  it('refuses a student’s Echo rounds on the projector at all', () => {
    // Rule 2: a student's Echo results are identified and teacher-only. The
    // projector gets the class's counts from state.echo, never this path.
    const echoInteraction: Interaction = {
      id: 'ix-echo',
      type: 'echo',
      question: { en: 'Echo Atlas!' },
      shareable: true, // Deliberately wrong. The selector must refuse regardless.
    };
    const responses = [
      makeResponse({
        interactionId: 'ix-echo',
        enrollmentId: 'en-alice',
        payload: {
          kind: 'echo',
          slideId: 's-echo',
          rounds: [
            { run: 1, passed: true, score: 100, asked: ['1'], played: ['1'] },
          ],
          bestStreak: 1,
        },
      }),
    ];
    const view = buildProjectorView(echoInteraction, responses, 'sess-abc');
    expect(view.emit).toBe(false);
    expect(view.reason).toBe('echo');
    expect(view.responses).toEqual([]);
    expect(JSON.stringify(view)).not.toContain('en-alice');
  });

  it('respects the `shareable === false` flag on non-check-in interactions', () => {
    const responses = [
      makeResponse({
        interactionId: 'ix-private-text',
        payload: { kind: 'text', text: 'do not project this' },
      }),
    ];

    const view = buildProjectorView(
      nonShareableInteraction,
      responses,
      'sess-abc',
    );
    expect(view.emit).toBe(false);
    expect(view.reason).toBe('not_shareable');
    expect(view.responses).toEqual([]);
  });

  it('anonymizes identifiers deterministically within a session', () => {
    const responses = [
      makeResponse({
        interactionId: 'ix-choice',
        enrollmentId: 'en-alice',
        payload: { kind: 'choice', choices: [0] },
      }),
      makeResponse({
        interactionId: 'ix-choice',
        enrollmentId: 'en-alice',
        payload: { kind: 'choice', choices: [1] },
      }),
      makeResponse({
        interactionId: 'ix-choice',
        enrollmentId: 'en-bob',
        payload: { kind: 'choice', choices: [2] },
      }),
    ];

    const view = buildProjectorView(choiceInteraction, responses, 'sess-abc');
    const anons = view.responses.map((r) => r.anon);

    expect(anons[0]).toBe(anons[1]); // Same enrollment → same anon within session
    expect(anons[0]).not.toBe(anons[2]);
    for (const anon of anons) {
      expect(anon.startsWith('anon-')).toBe(true);
    }
  });

  it('anonymizes differently across sessions (session-scoped anons)', () => {
    const response = makeResponse({
      interactionId: 'ix-choice',
      enrollmentId: 'en-alice',
      payload: { kind: 'choice', choices: [0] },
    });

    const viewA = buildProjectorView(choiceInteraction, [response], 'sess-a');
    const viewB = buildProjectorView(choiceInteraction, [response], 'sess-b');

    expect(viewA.responses[0].anon).not.toBe(viewB.responses[0].anon);
  });

  it('emits only the whitelisted response fields on the projector shape', () => {
    const responses = [
      makeResponse({
        interactionId: 'ix-text',
        payload: { kind: 'text', text: 'answer' },
      }),
    ];

    const view = buildProjectorView(textInteraction, responses, 'sess-abc');
    const keys = Object.keys(view.responses[0]).sort();
    expect(keys).toEqual(['anon', 'createdAt', 'payload']);
  });
});
