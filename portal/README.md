# Funnal client portal
One page (`/portal`) for clients and for Funnal. `portal.js` + `portal.css` mount into `#cp-root`; needs `window.CC_CONFIG = {url, key}` and supabase-js 2.39.3.
- `?demo` is a made-up client, no login. `?demo=team` is Funnal's side with made-up clients.
- The calendar space loads `../calendar/` from the same commit in a frame; the demo uses the sealed copy in `demo/`.
- `schema.sql` is what was applied. `test-base.sql` + `schema.sql` + `test-locks.sql` run on an empty local Postgres to prove who can read what.
- No client data belongs in this repo.

## The website's nav bar
The Webflow page holds the shared Funnal Header and Menu Backdrop. `site()` in `portal.js` shows them on the login screen and the full-page demo, and hides them once a client or Funnal is logged in, and in the small demo on the Packages page. Its styles come from `sitenav.css`, made from the site's `funnal.css` with `sitenav.py`. Run that again if the header's design changes, then `bash portal/build.sh`.

## Logging in
Password, then a six-number code by email (or a device trusted for 30 days). `login.sql` holds the tables and rules, `portal-login.ts` is the Supabase edge function (deployed as a one-line import pinned to a commit). The database itself refuses portal data until the session has had its code (`cp_ok()`), so skipping the screen gets nobody anywhere. Codes last 10 minutes, work once, allow five tries, and five can be sent every 15 minutes. `?demo=code` shows the code screen with nothing real behind it.

Codes by text (`texts.sql`): each person turns it on in the account menu with their own UK mobile, proved with a code. It appears only when the project's secrets hold `TWILIO_ACCOUNT_SID`, `TWILIO_API_KEY` and `TWILIO_API_SECRET` (optional `TWILIO_FROM`, otherwise "Funnal"). A text that fails becomes an email.

Other countries (`numbers.sql`): with a fourth secret, `TWILIO_VERIFY_SERVICE`, any mobile outside the UK goes through Twilio Verify. Funnal's logins see which secrets are missing or the wrong shape under Codes by text.

Profiles (`people.sql`): name, picture and, for Funnal, a job title. Saved only through `cp_profile()`. Clients see themselves and the Funnal team.

## Pictures, logos and movement
- `cp_projects.image_url` (see `project-picture.sql`): an https picture of the finished work, shown on that project's page. Our edit page has a "Picture of it" box.
- A logo address ending `#tile` fills its square. Without it, the logo sits on white with a margin.
- The `funnal` client is hidden from our list, not deleted. It runs our own Content Calendar.
- Crew and Pipeline headers are drawn in `wave()` and `banner()` in `portal.js`. All movement stops when a phone or computer is set to reduce motion.
- Page changes use View Transitions. Anything that redraws after loading goes through `calm()` so it never cuts one short.

## Who has paid (Stripe)
- `portal-stripe.ts` is the Supabase function. It only sends GET requests to Stripe and refuses a full-access key. The key lives in Supabase secrets as `STRIPE_READ_KEY`: a restricted key with Read on Customers, Invoices, Subscriptions, Charges and Refunds. Never put it in this repo.
- `stripe.sql`: `cp_stripe` says which Stripe customer each client is. Only Funnal can read it. A client only ever gets their own payments, with the portal and Payments space open.
- `portal-logo.sql`: `cp_portals.mark_url` is a square logo just for the portal, so the Content Calendar keeps the full one.
- Light and dark: `flip()` and `flare()` are the website's own sweep (`themeSet` and `themeFlare` in `funnal.js`), copied across. If one changes, change the other.

## Chat, changes and alerts
- `talk.sql` holds the tables and rules, `talk-live.sql` the private photo storage, instant updates and the timer. Everything is written through functions (`cp_say`, `cp_ask`, `cp_saw`, `cp_hello`, `cp_unveil`), so nobody can write as somebody else.
- **Clients are never emailed.** `portal-alerts.ts` emails only Funnal logins that switched on Email alerts in the account menu, and drops any other address. It waits 90 seconds so a few messages make one email.
- New spaces: `changes` and `chat`. Chat always keeps a place on a phone's bottom bar (`split()`).
- First login plays `welcome()`. "Unveil it" on a project hides it from the client until they tap, then plays `reveal()`. Funnal can watch both without using them up. `?demo=welcome` shows the first one.
- Home screen icon: `appy()` swaps `.svg#tile` in `mark_url` for `-app.png` and `.webmanifest`, so a new client logo needs those files beside it in `img/`. Otherwise it is Funnal's.
