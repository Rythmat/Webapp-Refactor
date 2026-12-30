# Email/password sign-in and sign-up (`/auth/sign-in`, `/auth/sign-up`, `/auth/join/student`, the homepage popups)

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
  browser lets a username through. Anything typed without an `@` is a
  username: the form signs in `<username>@students.musicatlas.io` instead
  (`src/auth/studentLogin.ts`), the address student accounts are created
  under (see "Student accounts" below). Auth0's "Requires Username" setting
  stays off; it isn't needed. A wrong username or password says "Wrong
  username or password."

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
- The teacher join page still sends people to Auth0's sign-up page. The class
  join page is the student sign-up below.

## Student accounts (`/auth/join/student`, "I am a student")

Students sign up with a **class code** and sign in with a **username**. No
email, name or birthday is asked for.

- **Class codes are temporary.** A teacher (the owner, or an editor
  co-teacher) presses **Create Classroom Code** on the class page
  (`ClassCodeControl`, also in Invite students). The code works for **10
  minutes**, and the button's place shows it with a countdown until then.
  **Regenerate Code** underneath replaces it, and the old code stops working
  at once. The API (`POST /classrooms/:id/code`) writes the code into
  `classroom.code` with `code_expires_at`. Codes are 8 characters from an
  alphabet with no look-alikes (no 0/O, 1/I/L). The API only returns `code`
  while it's live (`''` otherwise), so a page that keeps an old copy can't
  show a dead code. Permanent class codes (before December 2026) no longer let
  anyone in.
- **"I am a student"** is at the very top of the sign-up form (page and
  homepage popup). It opens the code step: an 8-slot code input, checked with
  `GET /classrooms/details/:code`. Only a live code opens the account step. A
  join link (`/auth/join/student?code=…`, the Invite dialog's link and QR) is
  checked as the page opens.
- **The account step asks for a username and a password twice.** Usernames
  are 3–20 letters, numbers, `-` and `_`, unique regardless of case, and
  checked by the bad-words filter. `POST /auth/student-signup/check` (public)
  checks the code and the username together. Auth0 then creates the account
  from the page (as on the sign-up form, through the bridge from the homepage
  popup) under `<username lowercased>@students.musicatlas.io`, and the tab
  signs straight in.
- **The code and username wait in the tab** (`sessionStorage`, 30 minutes,
  or in the `#sign_in` handoff from the popup). Once the account is signed in,
  AuthContext posts them to `POST /auth/complete-signup/student-username`.
  That sets `role = student` and the username, adds the student to the class
  as `active` (no teacher approval: teachers remove students from the class
  page), and the app opens the class. The API only accepts it from the account
  made for that username.
- **The code can expire while the student types.** The API takes a code for
  10 minutes past its expiry during sign-up and joining, but not on the code
  step's lookup. A code that has really stopped working sends the student
  back to the code step with "ask your teacher for a new one".
- **Retrying after a failed attempt works.** If Auth0 already holds the
  username's account (an earlier try that stopped before the API step), the
  password is tried on it: if it opens the account, the sign-up carries on;
  if not, the username is "taken".
- **Students who already have an account** use the code with **Join a class**
  in the app (`JoinClassroomDialog`, `POST /classrooms/join`), or open a join
  link while signed in. Either way they join straight away.
- **No password reset for these accounts.** Nobody receives mail at
  students.musicatlas.io, so "Forgot password?" can't help. A teacher reset
  would need Auth0 Management API credentials on the API, which it doesn't
  have yet.
- Students who joined before December 2026 still sign in with their email:
  their username lives only in our database, not in Auth0.

## The homepage popups (Login / Join for Free)

The public pages' nav (landing and `/features/*`) has **Login** and **Join for
Free** instead of the old "Open". Each opens the same form as `/auth/sign-in`
or `/auth/sign-up` in a popup over the page, which is blurred behind it
(`AuthDialog`, provided by `LandingShell`). Nothing navigates until the form
signs someone in or creates their account. A wrong password or a refused
sign-up stays in the popup. "Create an account" / "Log in" switch forms in
place, Terms and Privacy open in a new tab, and closing the popup leaves the
page as it was. Someone already signed in (only possible on the app host) sees
the old "Open" instead.

- **On `app.musicatlas.io` and localhost** the popup's forms run exactly as on
  the auth pages.
- **On `musicatlas.io`** Auth0 refuses the forms' requests
  (`/co/authenticate`, `/dbconnections/signup`) because musicatlas.io isn't one
  of the Auth0 application's allowed origins, and the dashboard can't be
  changed on our current Auth0 plan. So the popup makes them through a
  **sign-in bridge**: when it opens, it loads `app.musicatlas.io/auth-bridge.html`
  in a hidden iframe. That page is a separate, tiny Vite entry
  (`src/auth/authBridge/`) and doesn't load the app. The popup sends it the
  email and password with `postMessage`, naming the app host as the only
  allowed recipient, together with a `MessageChannel` port for the answer.
  The bridge makes the same Auth0 request from `app.musicatlas.io`, which
  Auth0 allows, and returns Auth0's answer on that port. Each side checks the
  other's origin. The bridge only serves pages on musicatlas.io, and Vercel
  only lets those pages frame it (`frame-ancestors` in `vercel.json`).
  A wrong password therefore still shows in the popup.
- The redirect can't start on musicatlas.io either: the PKCE transaction, the
  callback and the token cache belong to the app host. Once the popup is
  ready to redirect, the visitor goes to
  `app.musicatlas.io/auth/sign-in#sign_in=…`, and that page starts the same
  redirect, showing only "Signing you in…" (`src/auth/signInHandoff.ts`,
  `AuthContext.continueSignInHandoff`). The fragment carries the redirect's
  parameters (the login ticket), where to go afterwards, and the tab's
  ticket attempt and sign-up profile. It is stripped from the address bar at
  once, expires after two minutes, and is taken only when the visitor came
  from musicatlas.io (`document.referrer`), so a link from anywhere else
  can't plant a profile. Google sign-in and "Forgot password?" go the same
  way.
- That page starts the redirect at once. It doesn't wait for Auth0's SDK to
  start up, whose silent check of an earlier session can take up to a minute,
  and it doesn't load a session the browser already has on the app host
  (`AuthPage` skips its spinner, `AuthContext` skips the token sync). A
  visitor who is already signed in therefore signs in again as whoever they
  pick, which may be another account, instead of landing in the old one. If
  the page is still there after 12 s, the form comes back
  (`REDIRECT_WATCHDOG_MS` in `SignInPage`). A One Tap pick handed over as
  `#google_hint=…` works the same way.
- If the bridge doesn't load or answer in time (10 s to load, 20 s per
  answer), the popup hands over to Auth0's page instead, with the email filled
  in, and the user types their password a second time there. A sign-up's
  profile still goes along and is saved once that account signs in. The next
  attempt loads the bridge again.
- If musicatlas.io is ever added to the Auth0 application's allowed origins,
  nothing needs to change: the bridge keeps working, so there is no reason to
  remove it.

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
   staging origin that should use the form). `https://musicatlas.io` isn't
   needed: the homepage popups' requests go through the app host's bridge
   (above). No callback or logout URL changes are needed either: the redirect
   still starts and ends on the app host.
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
- Homepage popup, on `musicatlas.io` after a deploy: DevTools → Network shows
  `auth-bridge.html` loading from `app.musicatlas.io` when the popup opens.
  A wrong password shows "Wrong email or password." in the popup, and a right
  one goes through `app.musicatlas.io/auth/sign-in` ("Signing you in…") to
  `/home`. In the console, "Password sign-in from our form is unavailable
  (auth bridge: …)" means the bridge didn't load. Check that
  `https://app.musicatlas.io/auth-bridge.html` is served, and that its
  response has the `frame-ancestors` header.
- Sign-up, Chrome: a new email goes straight to `/home`, and the user's row
  has `fullName`, `nickname` and `birth_date` filled in with `role = artist`.
  A birthday under 13 is refused on the form; mismatched passwords and a weak
  password stay on the form with the reason.
- Student sign-up: as a teacher, press Create Classroom Code on a class page
  and copy the code. In a private window, on Join for Free, press "I am a
  student", type the code, then pick a username and password. The tab should
  sign in and land on that class; the class's Students page lists the new
  student. Sign out, then log in with the username. Regenerate Code: the old
  code is refused at once. After 10 minutes the code disappears from the class
  page and is refused.
