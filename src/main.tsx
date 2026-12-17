import { Auth0Provider } from '@auth0/auth0-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { clearTicketAttempt } from './auth/passwordLogin.ts';
import { ResilientAuth0Cache } from './auth/resilientAuth0Cache.ts';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary.tsx';
import { Env } from './constants/env.ts';
import { AuthRoutes } from './constants/routes.ts';
import { installChunkReload } from './lib/chunkReload.ts';
import './index.css';
import './styles/appTheme.css';
import './daw/ui/daw-tokens.css';

const renderStartupError = (message: string) => {
  const rootElement = document.getElementById('root');
  if (!rootElement) return;

  rootElement.innerHTML = `
    <div style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#111;color:#fff;font-family:'Glacial Indifference',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;">
      <div style="max-width:680px;width:100%;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:20px;background:rgba(255,255,255,.04);">
        <h1 style="margin:0 0 10px;font-size:20px;">Startup Configuration Error</h1>
        <p style="margin:0 0 8px;opacity:.88;">The app could not start because required environment variables are missing or invalid.</p>
        <pre style="margin:0;white-space:pre-wrap;opacity:.95;font-family:inherit;">${message}</pre>
      </div>
    </div>
  `;
};

const readAuth0Config = () => {
  const callbackPath = AuthRoutes.callback();
  const defaultRedirectUri = `${window.location.origin}${callbackPath}`;

  return {
    audience: Env.get('VITE_AUTH0_AUDIENCE'),
    // Use one canonical callback route so guards and post-login routing are deterministic.
    redirectUri: defaultRedirectUri,
    domain: Env.get('VITE_AUTH0_DOMAIN'),
    clientId: Env.get('VITE_AUTH0_CLIENT_ID'),
  };
};

let auth0Config: ReturnType<typeof readAuth0Config>;
try {
  auth0Config = readAuth0Config();
} catch (caught) {
  const message =
    caught instanceof Error ? caught.message : 'Unknown startup error';
  renderStartupError(message);
  throw caught;
}

// A lazy part that fails to load after a deploy: save open work, reload once.
installChunkReload();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <Auth0Provider
        domain={auth0Config.domain}
        clientId={auth0Config.clientId}
        // Resilient localStorage cache: never lets a full localStorage break
        // sign-in (falls back to in-memory instead). See resilientAuth0Cache.ts.
        cache={new ResilientAuth0Cache()}
        useCookiesForTransactions
        authorizationParams={{
          redirect_uri: auth0Config.redirectUri,
          audience: auth0Config.audience,
        }}
        onRedirectCallback={(appState) => {
          sessionStorage.setItem('auth0:interactive-login-callback', '1');
          // A sign-in from our password form finished: nothing to recover.
          clearTicketAttempt();
          const returnTo =
            typeof appState?.returnTo === 'string' &&
            appState.returnTo.startsWith('/')
              ? appState.returnTo
              : '/';
          window.history.replaceState({}, '', returnTo);
          // Notify React Router of the URL update without forcing a page reload.
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
      >
        <App />
      </Auth0Provider>
    </GlobalErrorBoundary>
  </StrictMode>,
);
