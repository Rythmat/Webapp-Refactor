import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  answerAuthBridgeMessage,
  startAuthBridge,
  type AuthBridgeCalls,
} from '../frame';
import { AUTH_BRIDGE_READY, AUTH_BRIDGE_SOURCE } from '../protocol';

/** The page /auth-bridge.html is framed in (the homepage). */
const parent = { postMessage: vi.fn() };

const calls = (): AuthBridgeCalls & {
  login: ReturnType<typeof vi.fn>;
  signup: ReturnType<typeof vi.fn>;
} => ({
  login: vi.fn(async () => ({ ok: true as const, loginTicket: 'ticket-1' })),
  signup: vi.fn(async () => ({ ok: true as const })),
});

const channels: MessageChannel[] = [];

/** A request as the homepage sends it, and the answer it gets back. */
const request = (overrides: {
  data?: unknown;
  origin?: string;
  source?: unknown;
  withPort?: boolean;
}) => {
  const channel = new MessageChannel();
  channels.push(channel);
  const answer = new Promise<unknown>((resolve) => {
    channel.port1.onmessage = (event) => resolve(event.data);
  });
  const event = {
    data: overrides.data ?? {
      source: AUTH_BRIDGE_SOURCE,
      type: 'login',
      email: 'ada@example.com',
      password: 'pw',
    },
    origin: overrides.origin ?? 'https://musicatlas.io',
    source: (overrides.source ?? parent) as MessageEventSource,
    ports: overrides.withPort === false ? [] : [channel.port2],
  };
  return { event, answer };
};

afterEach(() => {
  for (const channel of channels.splice(0)) {
    channel.port1.close();
    channel.port2.close();
  }
  parent.postMessage.mockClear();
});

describe('answerAuthBridgeMessage', () => {
  it('checks a password for the homepage and answers on its port', async () => {
    const auth0 = calls();
    const { event, answer } = request({});

    await expect(
      answerAuthBridgeMessage(event, parent as never, auth0),
    ).resolves.toBe(true);
    expect(auth0.login).toHaveBeenCalledWith('ada@example.com', 'pw');
    await expect(answer).resolves.toEqual({
      ok: true,
      loginTicket: 'ticket-1',
    });
  });

  it('creates accounts too', async () => {
    const auth0 = calls();
    const { event, answer } = request({
      data: {
        source: AUTH_BRIDGE_SOURCE,
        type: 'signup',
        email: 'ada@example.com',
        password: 'pw',
      },
    });

    await answerAuthBridgeMessage(event, parent as never, auth0);
    expect(auth0.signup).toHaveBeenCalledWith('ada@example.com', 'pw');
    expect(auth0.login).not.toHaveBeenCalled();
    await expect(answer).resolves.toEqual({ ok: true });
  });

  it.each([
    ['another origin', { origin: 'https://evil.example' }],
    ['the app host itself', { origin: 'https://app.musicatlas.io' }],
    ['a window other than its parent', { source: { postMessage: vi.fn() } }],
    ['no port to answer on', { withPort: false }],
    ['something else', { data: { type: 'login', email: 'a', password: 'b' } }],
  ])('ignores %s', async (_label, overrides) => {
    const auth0 = calls();
    const { event } = request(overrides);

    await expect(
      answerAuthBridgeMessage(event, parent as never, auth0),
    ).resolves.toBe(false);
    expect(auth0.login).not.toHaveBeenCalled();
    expect(auth0.signup).not.toHaveBeenCalled();
  });

  it("answers unavailable when the request itself breaks, so the popup falls back to Auth0's page", async () => {
    const auth0 = calls();
    auth0.login.mockRejectedValueOnce(new Error('boom'));
    const { event, answer } = request({});

    await answerAuthBridgeMessage(event, parent as never, auth0);
    await expect(answer).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
      detail: 'auth bridge error',
    });
  });
});

describe('startAuthBridge', () => {
  const frameWindow = ({
    referrer = 'https://musicatlas.io/',
    ancestorOrigins,
    framed = true,
  }: {
    referrer?: string;
    ancestorOrigins?: string[];
    framed?: boolean;
  }) => {
    const win = {
      location: {
        // A DOMStringList: indexed, with a length.
        ancestorOrigins: ancestorOrigins && {
          ...ancestorOrigins,
          length: ancestorOrigins.length,
        },
      },
      document: { referrer },
      addEventListener: vi.fn(),
    } as unknown as Window & { addEventListener: ReturnType<typeof vi.fn> };
    (win as { parent: unknown }).parent = framed ? parent : win;
    return win;
  };

  it('says hello to the homepage that framed it, by name', () => {
    const win = frameWindow({});
    expect(startAuthBridge(win, calls())).toBe(true);
    expect(win.addEventListener).toHaveBeenCalledWith(
      'message',
      expect.any(Function),
    );
    expect(parent.postMessage).toHaveBeenCalledWith(
      AUTH_BRIDGE_READY,
      'https://musicatlas.io',
    );
  });

  it('asks the browser who framed it where it can', () => {
    const win = frameWindow({
      referrer: '',
      ancestorOrigins: ['https://www.musicatlas.io'],
    });
    expect(startAuthBridge(win, calls())).toBe(true);
    expect(parent.postMessage).toHaveBeenCalledWith(
      AUTH_BRIDGE_READY,
      'https://www.musicatlas.io',
    );
  });

  it.each([
    ['opened on its own', { framed: false }],
    ['framed by another site', { referrer: 'https://evil.example/' }],
    ['framed by an unknown page', { referrer: '' }],
    [
      'framed by another site the browser names',
      {
        referrer: 'https://musicatlas.io/',
        ancestorOrigins: ['https://evil.example'],
      },
    ],
  ])('does nothing when %s', (_label, options) => {
    const win = frameWindow(options);
    expect(startAuthBridge(win, calls())).toBe(false);
    expect(win.addEventListener).not.toHaveBeenCalled();
    expect(parent.postMessage).not.toHaveBeenCalled();
  });
});
