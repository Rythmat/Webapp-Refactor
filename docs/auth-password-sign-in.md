# Email/password sign-in and sign-up (`/auth/sign-in`, `/auth/sign-up`)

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

## Sign-up (the form on `/auth/sign-up`)

"Create an account" on the sign-in page opens our own sign-up form instead of
Auth0's page. It asks for email, password (twice), full name, birthday (a
calendar picker) and an optional nickname.

- **The password still only goes to Auth0.** The form posts the email and
  password to Auth0's `/dbconnections/signup` (the public endpoint auth0.js
  and Lock use), which creates the account in the same database connection
  (`src/auth/passwordSignup.ts`). Nothing else is sent to Auth0.
- **Then it signs in like the sign-in form:** `/co/authenticate`, a login
  ticket, the usual redirect (`AuthContext.signUpWithEmailAndPassword`). The
  third-party cookie limit below applies here too: in Safari the new user
  ends on Auth0's sign-in page with the email filled in.
- **The profile waits in the tab.** The full name, nickname and birthday are
  kept in `sessionStorage` (30 minutes) across Auth0's redirect. Once the new
  account is signed in, AuthContext posts them to the API's
  `POST /auth/complete-signup/artist`, which writes `fullName`, `nickname` and
  `birth_date` on the `user` row. The account itself is created as an
  `artist` by the API's usual provisioning, as every new account is.
- **13 and over only.** The form says so as soon as a younger birthday is
  picked, and the API checks again (judging "today" by the furthest-ahead time
  zone, so a birthday the browser accepted is never turned down). The
  calendar lets any past day be picked, so it doesn't hint at the cut-off.
- **The nickname defaults to the first word of the full name**, in the form
  and again in the API.
- **Turned down on the form:** a weak, common or breached password (with
  Auth0's policy listed), an email Auth0 already holds ("log in instead"), and
  too many attempts.
- **Anything else goes to Auth0's sign-up page** with the email filled in (the
  origin isn't allowed, sign-ups are off, the network). The profile is still
  saved once that account signs in.
- **The API never rewrites a teacher, admin or editor.** If the sign-up email
  belongs to one of those accounts (Auth0 keeps a second identity and the API
  links it by email), the profile is refused with 409 and the account is left
  as it is. Likewise a profile whose email doesn't match the signed-in
  account.
- The class and teacher join pages still send people to Auth0's sign-up page.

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

For sign-up, also:

- Authentication → Database → the connection → **Disable Sign Ups** must be
  off (it is if Auth0's page lets people sign up). The **Allowed Origins
  (CORS)** from step 2 also cover `/dbconnections/signup`.
- **Deploy the API before the webapp.** The form posts the profile to
  `/auth/complete-signup/artist`; against an older API that's a 404, and the
  new account starts without its name and birthday.

## Verifying

- Unit tests:
  `npx vitest run src/auth src/features/authentication src/contexts/AuthContext`.
- Chrome, normal window, on `localhost:5179`: a correct password goes straight
  to `/home` with no Auth0 page; a wrong one shows "Wrong email or password." on
  our page. The console warns "Password sign-in from our form is unavailable …"
  if step 1 or 2 is missing.
- Safari (without the custom domain): the first sign-in ends on Auth0's page
  with the email filled in; later ones go there directly.
- Sign-up, Chrome: a new email goes straight to `/home`, and the user's row
  has `fullName`, `nickname` and `birth_date` filled in with `role = artist`.
  A birthday under 13 is refused on the form; mismatched passwords and a weak
  password stay on the form with the reason.
