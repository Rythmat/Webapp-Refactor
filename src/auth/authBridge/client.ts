import { APP_ORIGIN } from '@/constants/hosts';
import type { LoginTicketResult } from '../passwordLogin';
import type { CreateAccountResult } from '../passwordSignup';
import {
  AUTH_BRIDGE_PATH,
  AUTH_BRIDGE_SOURCE,
  isAuthBridgeReady,
  parseCreateAccountAnswer,
  parseLoginTicketAnswer,
  type AuthBridgeRequest,
} from './protocol';

/**
 * The popup's side of the sign-in bridge (see protocol.ts): a hidden iframe
 * of the app host's bridge page, loaded when the popup opens, that makes the
 * password requests Auth0 won't take from musicatlas.io.
 *
 * Any trouble (the page doesn't load or answer in time) comes back as
 * `unavailable`, which the forms already meet by continuing on Auth0's page.
 */

/** From adding the iframe to the bridge saying it's listening. */
const READY_TIMEOUT_MS = 10_000;
/** After the iframe loaded, for the bridge's hello to arrive. */
const READY_AFTER_LOAD_MS = 3_000;
/** Longer than the bridge's own 15 s limit on Auth0's answer. */
const ANSWER_TIMEOUT_MS = 20_000;

let frame: HTMLIFrameElement | null = null;
let connecting: Promise<Window> | null = null;

/** Drops the iframe, so the next request starts a fresh one. */
const reset = () => {
  frame?.remove();
  frame = null;
  connecting = null;
};

const connect = (): Promise<Window> => {
  if (connecting) return connecting;

  const iframe = document.createElement('iframe');
  iframe.src = `${APP_ORIGIN}${AUTH_BRIDGE_PATH}`;
  // The bridge checks who framed it by the referrer where it can't ask the
  // browser (Firefox); the origin is all it needs.
  iframe.referrerPolicy = 'origin';
  iframe.title = 'Music Atlas sign-in';
  iframe.tabIndex = -1;
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText =
    'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;';
  frame = iframe;

  const attempt = new Promise<Window>((resolve, reject) => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const finish = () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('message', onMessage);
      iframe.removeEventListener('load', onLoad);
    };
    const fail = (why: string) => {
      finish();
      reject(new Error(why));
    };
    const onMessage = (event: MessageEvent) => {
      const target = iframe.contentWindow;
      if (
        event.origin !== APP_ORIGIN ||
        !target ||
        event.source !== target ||
        !isAuthBridgeReady(event.data)
      ) {
        return;
      }
      finish();
      resolve(target);
    };
    // Loaded and silent: not the bridge (an error page, an old deployment).
    const onLoad = () => {
      timers.push(setTimeout(() => fail('no hello'), READY_AFTER_LOAD_MS));
    };
    window.addEventListener('message', onMessage);
    iframe.addEventListener('load', onLoad);
    timers.push(setTimeout(() => fail('timed out'), READY_TIMEOUT_MS));
  });
  connecting = attempt;
  attempt.catch(() => {
    if (connecting === attempt) reset();
  });

  document.body.appendChild(iframe);
  return attempt;
};

/**
 * Loads the bridge ahead of the first request (when the popup opens), so a
 * sign-in doesn't wait for it.
 */
export const prepareAuthBridge = () => {
  connect().catch(() => {
    // Retried by the request itself.
  });
};

/** Sends one request and resolves with the bridge's answer, unchecked. */
const ask = async (request: AuthBridgeRequest): Promise<unknown> => {
  const target = await connect();
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => {
      channel.port1.close();
      reset();
      reject(new Error('no answer'));
    }, ANSWER_TIMEOUT_MS);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(event.data);
    };
    // Named origin: the password goes nowhere but the app host.
    target.postMessage({ source: AUTH_BRIDGE_SOURCE, ...request }, APP_ORIGIN, [
      channel.port2,
    ]);
  });
};

const unavailable = (error: unknown) =>
  ({
    ok: false,
    reason: 'unavailable',
    detail: `auth bridge: ${error instanceof Error ? error.message : 'bad answer'}`,
  }) as const;

/** requestLoginTicket (passwordLogin.ts), made from the app host. */
export const requestLoginTicketThroughApp = async (
  email: string,
  password: string,
): Promise<LoginTicketResult> => {
  try {
    const answer = await ask({ type: 'login', email, password });
    return parseLoginTicketAnswer(answer) ?? unavailable(null);
  } catch (error) {
    return unavailable(error);
  }
};

/** createDatabaseAccount (passwordSignup.ts), made from the app host. */
export const createDatabaseAccountThroughApp = async (
  email: string,
  password: string,
): Promise<CreateAccountResult> => {
  try {
    const answer = await ask({ type: 'signup', email, password });
    return parseCreateAccountAnswer(answer) ?? unavailable(null);
  } catch (error) {
    return unavailable(error);
  }
};
