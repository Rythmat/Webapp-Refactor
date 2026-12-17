// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_BRIDGE_READY, AUTH_BRIDGE_SOURCE } from '../protocol';

/**
 * The popup's side of the bridge: one hidden iframe of the app host's
 * bridge page, requests sent to it by name on a port of their own, and
 * `unavailable` (so Auth0's page) for anything that goes wrong.
 */

const APP = 'https://app.musicatlas.io';

type Client = typeof import('../client');
let client: Client;

const bridgeFrames = () =>
  Array.from(document.querySelectorAll('iframe')).filter(
    (frame) => frame.src === `${APP}/auth-bridge.html`,
  );

const onlyFrame = () => {
  const frames = bridgeFrames();
  expect(frames).toHaveLength(1);
  return frames[0]!;
};

const sayHello = (
  frame: HTMLIFrameElement,
  init: Partial<MessageEventInit> = {},
) =>
  window.dispatchEvent(
    new MessageEvent('message', {
      data: AUTH_BRIDGE_READY,
      origin: APP,
      source: frame.contentWindow,
      ...init,
    }),
  );

/** The bridge's side: answers every request it gets with `reply(request)`. */
const answerWith = (
  frame: HTMLIFrameElement,
  reply: (request: unknown) => unknown,
) =>
  vi
    .spyOn(frame.contentWindow!, 'postMessage')
    .mockImplementation((...args: unknown[]) => {
      const [message, , transfer] = args as [unknown, string, MessagePort[]];
      transfer[0]!.postMessage(reply(message));
    });

beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  client = await import('../client');
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('the popup side of the sign-in bridge', () => {
  it('loads the bridge page from the app host, hidden', () => {
    client.prepareAuthBridge();
    const frame = onlyFrame();
    expect(frame.referrerPolicy).toBe('origin');
    expect(frame.getAttribute('aria-hidden')).toBe('true');
    expect(frame.tabIndex).toBe(-1);
  });

  it('sends the password to the app host only, and returns its answer', async () => {
    client.prepareAuthBridge();
    const frame = onlyFrame();
    const post = answerWith(frame, () => ({
      ok: true,
      loginTicket: 'ticket-1',
    }));
    sayHello(frame);

    await expect(
      client.requestLoginTicketThroughApp('ada@example.com', 'pw'),
    ).resolves.toEqual({ ok: true, loginTicket: 'ticket-1' });
    expect(post).toHaveBeenCalledWith(
      {
        source: AUTH_BRIDGE_SOURCE,
        type: 'login',
        email: 'ada@example.com',
        password: 'pw',
      },
      APP,
      [expect.anything()],
    );
  });

  it('waits for the bridge when asked before it said hello, and reuses it', async () => {
    const pending = client.createDatabaseAccountThroughApp(
      'ada@example.com',
      'pw',
    );
    const frame = onlyFrame();
    answerWith(frame, (request) =>
      (request as { type: string }).type === 'signup'
        ? { ok: true }
        : {
            ok: false,
            reason: 'rejected',
            message: 'Wrong email or password.',
          },
    );
    sayHello(frame);

    await expect(pending).resolves.toEqual({ ok: true });
    await expect(
      client.requestLoginTicketThroughApp('ada@example.com', 'nope'),
    ).resolves.toEqual({
      ok: false,
      reason: 'rejected',
      message: 'Wrong email or password.',
    });
    onlyFrame();
  });

  it('ignores hellos from anywhere else', async () => {
    const pending = client.requestLoginTicketThroughApp(
      'ada@example.com',
      'pw',
    );
    const frame = onlyFrame();
    const post = answerWith(frame, () => ({ ok: true, loginTicket: 't' }));
    sayHello(frame, { origin: 'https://evil.example' });
    sayHello(frame, { source: window });
    sayHello(frame, { data: { type: 'ready' } });

    await vi.advanceTimersByTimeAsync(10_000);
    await expect(pending).resolves.toMatchObject({
      ok: false,
      reason: 'unavailable',
    });
    expect(post).not.toHaveBeenCalled();
    // Dropped, so the next sign-in starts over.
    expect(bridgeFrames()).toHaveLength(0);
  });

  it("gives up on a bridge that doesn't answer, and starts over next time", async () => {
    client.prepareAuthBridge();
    const first = onlyFrame();
    vi.spyOn(first.contentWindow!, 'postMessage').mockImplementation(() => {});
    sayHello(first);

    const pending = client.requestLoginTicketThroughApp(
      'ada@example.com',
      'pw',
    );
    await vi.advanceTimersByTimeAsync(20_000);
    await expect(pending).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: 'auth bridge: no answer',
    });
    expect(bridgeFrames()).toHaveLength(0);

    client.prepareAuthBridge();
    expect(onlyFrame()).not.toBe(first);
  });

  it('treats a garbled answer as unavailable', async () => {
    client.prepareAuthBridge();
    const frame = onlyFrame();
    answerWith(frame, () => ({ ok: 'sure' }));
    sayHello(frame);

    await expect(
      client.requestLoginTicketThroughApp('ada@example.com', 'pw'),
    ).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: 'auth bridge: bad answer',
    });
  });
});
