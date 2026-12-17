import { describe, expect, it } from 'vitest';
import {
  AUTH_BRIDGE_READY,
  AUTH_BRIDGE_SOURCE,
  isAuthBridgeParentOrigin,
  isAuthBridgeReady,
  parseAuthBridgeRequest,
  parseCreateAccountAnswer,
  parseLoginTicketAnswer,
} from '../protocol';

describe('the sign-in bridge messages', () => {
  it('serves only the marketing host', () => {
    expect(isAuthBridgeParentOrigin('https://musicatlas.io')).toBe(true);
    expect(isAuthBridgeParentOrigin('https://www.musicatlas.io')).toBe(true);
    expect(isAuthBridgeParentOrigin('https://app.musicatlas.io')).toBe(false);
    expect(isAuthBridgeParentOrigin('http://musicatlas.io')).toBe(false);
    expect(isAuthBridgeParentOrigin('https://evil.musicatlas.io.example')).toBe(
      false,
    );
  });

  it('knows its own hello', () => {
    expect(isAuthBridgeReady(AUTH_BRIDGE_READY)).toBe(true);
    expect(isAuthBridgeReady({ type: 'ready' })).toBe(false);
    expect(isAuthBridgeReady(null)).toBe(false);
  });

  it('takes well-formed requests only', () => {
    const request = {
      source: AUTH_BRIDGE_SOURCE,
      type: 'login',
      email: 'ada@example.com',
      password: 'pw',
    };
    expect(parseAuthBridgeRequest(request)).toEqual({
      type: 'login',
      email: 'ada@example.com',
      password: 'pw',
    });
    expect(parseAuthBridgeRequest({ ...request, type: 'signup' })?.type).toBe(
      'signup',
    );

    expect(parseAuthBridgeRequest({ ...request, source: 'other' })).toBeNull();
    expect(parseAuthBridgeRequest({ ...request, type: 'logout' })).toBeNull();
    expect(parseAuthBridgeRequest({ ...request, email: '' })).toBeNull();
    expect(parseAuthBridgeRequest({ ...request, password: 42 })).toBeNull();
    expect(
      parseAuthBridgeRequest({ ...request, email: 'a'.repeat(255) }),
    ).toBeNull();
    expect(parseAuthBridgeRequest('login')).toBeNull();
    expect(parseAuthBridgeRequest([request])).toBeNull();
  });

  it('reads login answers', () => {
    expect(parseLoginTicketAnswer({ ok: true, loginTicket: 't-1' })).toEqual({
      ok: true,
      loginTicket: 't-1',
    });
    expect(
      parseLoginTicketAnswer({ ok: false, reason: 'rejected', message: 'No.' }),
    ).toEqual({ ok: false, reason: 'rejected', message: 'No.' });
    expect(
      parseLoginTicketAnswer({
        ok: false,
        reason: 'unavailable',
        detail: '403',
      }),
    ).toEqual({ ok: false, reason: 'unavailable', detail: '403' });

    expect(parseLoginTicketAnswer({ ok: true })).toBeNull();
    expect(
      parseLoginTicketAnswer({ ok: false, reason: 'rejected' }),
    ).toBeNull();
    expect(parseLoginTicketAnswer(undefined)).toBeNull();
  });

  it('reads sign-up answers', () => {
    expect(parseCreateAccountAnswer({ ok: true })).toEqual({ ok: true });
    expect(
      parseCreateAccountAnswer({
        ok: false,
        reason: 'rejected',
        message: 'Too weak.',
      }),
    ).toEqual({ ok: false, reason: 'rejected', message: 'Too weak.' });
    expect(parseCreateAccountAnswer({ ok: 'yes' })).toBeNull();
  });
});
