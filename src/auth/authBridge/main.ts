/**
 * Entry of /auth-bridge.html, the app host's hidden sign-in bridge for the
 * homepage popup (see protocol.ts). A bundle of its own, kept to the two
 * Auth0 requests: it never loads the app.
 */
import { startAuthBridge } from './frame';

startAuthBridge();
