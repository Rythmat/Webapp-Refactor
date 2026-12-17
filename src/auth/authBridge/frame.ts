import { Env } from '@/constants/env';
import {
  passwordRealm,
  requestLoginTicket,
  type LoginTicketResult,
} from '../passwordLogin';
import {
  createDatabaseAccount,
  type CreateAccountResult,
} from '../passwordSignup';
import {
  AUTH_BRIDGE_READY,
  isAuthBridgeParentOrigin,
  parseAuthBridgeRequest,
} from './protocol';

/**
 * The bridge page's side (`/auth-bridge.html` on the app host, in a hidden
 * iframe on musicatlas.io): makes the homepage popup's Auth0 requests from
 * the app host and answers on the port each request brings. See protocol.ts.
 */

export type AuthBridgeCalls = {
  login: (email: string, password: string) => Promise<LoginTicketResult>;
  signup: (email: string, password: string) => Promise<CreateAccountResult>;
};

/** The same requests the forms make on the app host, with this build's Auth0 app. */
const auth0Calls = (): AuthBridgeCalls => ({
  login: (email, password) =>
    requestLoginTicket({
      domain: Env.get('VITE_AUTH0_DOMAIN'),
      clientId: Env.get('VITE_AUTH0_CLIENT_ID'),
      realm: passwordRealm(),
      email,
      password,
    }),
  signup: (email, password) =>
    createDatabaseAccount({
      domain: Env.get('VITE_AUTH0_DOMAIN'),
      clientId: Env.get('VITE_AUTH0_CLIENT_ID'),
      connection: passwordRealm(),
      email,
      password,
    }),
});

export type AuthBridgeMessage = Pick<
  MessageEvent,
  'data' | 'origin' | 'source' | 'ports'
>;

/**
 * Answers one message if it's a request from the page this one is framed in,
 * on the marketing host. Resolves to whether it answered.
 */
export const answerAuthBridgeMessage = async (
  event: AuthBridgeMessage,
  parent: MessageEventSource,
  calls: AuthBridgeCalls,
): Promise<boolean> => {
  if (event.source !== parent || !isAuthBridgeParentOrigin(event.origin)) {
    return false;
  }
  const port = event.ports[0];
  if (!port) return false;
  const request = parseAuthBridgeRequest(event.data);
  if (!request) {
    port.close();
    return false;
  }

  let answer: LoginTicketResult | CreateAccountResult;
  try {
    answer =
      request.type === 'login'
        ? await calls.login(request.email, request.password)
        : await calls.signup(request.email, request.password);
  } catch {
    answer = { ok: false, reason: 'unavailable', detail: 'auth bridge error' };
  }
  port.postMessage(answer);
  port.close();
  return true;
};

/**
 * The origin of the page this one is framed in: `ancestorOrigins` where the
 * browser has it (not Firefox), else the referrer, which the popup's iframe
 * sends as its origin (client.ts).
 */
const parentOrigin = (win: Window): string | null => {
  // Typed as always there; Firefox doesn't have it.
  const ancestors: DOMStringList | undefined = win.location.ancestorOrigins;
  const ancestor = ancestors?.length ? ancestors[0] : null;
  if (ancestor) return ancestor;
  try {
    return new URL(win.document.referrer).origin;
  } catch {
    return null;
  }
};

/**
 * Starts listening, and tells the page this one is framed in that it is.
 * Does nothing unless that page is on the marketing host. Returns whether it
 * started.
 */
export const startAuthBridge = (
  win: Window = window,
  calls: AuthBridgeCalls = auth0Calls(),
): boolean => {
  const parent = win.parent;
  if (!parent || parent === win) return false;
  const origin = parentOrigin(win);
  if (!origin || !isAuthBridgeParentOrigin(origin)) return false;

  win.addEventListener('message', (event) => {
    void answerAuthBridgeMessage(event, parent, calls);
  });
  // With the origin named, only that page can receive it.
  parent.postMessage(AUTH_BRIDGE_READY, origin);
  return true;
};
