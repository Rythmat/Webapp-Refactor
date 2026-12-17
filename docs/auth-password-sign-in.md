# Email/password sign-in (the form on `/auth/sign-in`)

How the sign-in page's email + password form signs people in through Auth0
without showing Auth0's page, what it needs in the Auth0 dashboard, and where
it falls back to Auth0's page.

## How it works

- **The form posts to Auth0, not to us.** "Log in" sends the email and password
  to Auth0's `/co/authenticate` (Auth0 "cross-origin authentication", the
  mechanism behind auth0.js and Lock), checked against the database connection
  `VITE_AUTH0_DB_CONNECTION` (default `Username-Password-Authentication`).
  Auth0 answers with a one-time `login_ticket` (`src/auth/passwordLogin.ts`).
- **The ticket rides the usual redirect.** The app calls `loginWithRedirect`
  with `login_ticket` and `realm`, so Auth0 completes `/authorize` without its
  login page and returns to `/auth/callback`. PKCE, tokens, refresh, the
  backend session and the collab server are unchanged
  (`AuthContext.signInWithEmailAndPassword`).
- **Turned down on the form.** Wrong password, a blocked account, too many
  attempts or a breached password stay on our page with Auth0's reason.
- **Anything else goes to Auth0's page.** If the form can't sign in (the
  dashboard setting below is off, an unknown connection, network or CORS
  failure, an unexpected error), the app logs a console warning and continues
  on Auth0's page with the email filled in. That is how "Continue with email"
  used to work, so the form never leaves anyone stuck.
- **"Forgot password?"** opens Auth0's page with the email filled in; password
  reset lives there.
- **The field is labelled "Username/Email"**, and is a text field so the
  browser lets a username through. Auth0 accepts a username only when its
  database connection has usernames turned on ("Requires Username"), and only
  usernames it holds. As of December 2026 that setting is off, and the
  username a student picks when joining a class lives only in our database, so
  a username gets "Wrong email or password." until both are in place.

## The third-party cookie limit

Auth0 ties the ticket to a cookie it sets during the cross-origin request.
While Auth0 runs on its own domain (the tenant is `dev-….us.auth0.com`), that
is a third-party cookie, and browsers that block those drop it: **Safari, so
every iOS and iPadOS browser**, Firefox, Brave, and Chrome in incognito. Auth0
then can't finish the sign-in ("Unable to configure verification page" /
"invalid login ticket").

What the app does about it: when Auth0 sends an error back to `/auth/callback`
right after a ticket sign-in, or the tab returns to the form without finishing
one, the browser is remembered for 30 days (per Auth0 domain, in
`localStorage`) and from then on goes to Auth0's page with the email filled in.
In those browsers the user types their password twice the first time, then
signs in on Auth0's page as before.

**The fix is an Auth0 custom domain** under musicatlas.io (for example
`login.musicatlas.io`): the cookie is then first-party and the form works in
every browser. Changing `VITE_AUTH0_DOMAIN` to it also clears the remembered
browsers, since they are keyed by domain. The Google sign-in doc names the same
custom domain for brand verification.

## Setup checklist (Auth0 dashboard)

1. Applications → the SPA application → Settings → **Cross-Origin
   Authentication**: turn on **Allow Cross-Origin Authentication**. Leave
   "Cross-Origin Verification Fallback URL" empty: the fallback page it points
   to doesn't help in browsers that partition storage, so the app doesn't ship
   one.
2. Same page: make sure **Allowed Origins (CORS)** and **Allowed Web Origins**
   include `https://app.musicatlas.io` and `http://localhost:5179` (plus any
   staging origin that should use the form).
3. Authentication → Database: check the connection's name. If it isn't
   `Username-Password-Authentication`, set `VITE_AUTH0_DB_CONNECTION` in Vercel
   and `.env.local`. It must be enabled for the SPA application, which it
   already is if Auth0's page signs people in.
4. Recommended: set up the custom domain above.

Until step 1 is done, the form still signs people in, through the fallback to
Auth0's page (users type their password a second time there).

## Verifying

- Unit tests:
  `npx vitest run src/auth src/features/authentication src/contexts/AuthContext`.
- Chrome, normal window, on `localhost:5179`: a correct password goes straight
  to `/home` with no Auth0 page; a wrong one shows "Wrong email or password." on
  our page. The console warns "Password sign-in from our form is unavailable …"
  if step 1 or 2 is missing.
- Safari (without the custom domain): the first sign-in ends on Auth0's page
  with the email filled in; later ones go there directly.
