# Funnal client portal
One page (`/portal`) for clients and for Funnal. `portal.js` + `portal.css` mount into `#cp-root`; needs `window.CC_CONFIG = {url, key}` and supabase-js 2.39.3.
- `?demo` is a made-up client, no login. `?demo=team` is Funnal's side with made-up clients.
- The calendar space loads `../calendar/` from the same commit in a frame; the demo uses the sealed copy in `demo/`.
- `schema.sql` is what was applied. `test-base.sql` + `schema.sql` + `test-locks.sql` run on an empty local Postgres to prove who can read what.
- No client data belongs in this repo.
