# One login

`door.js` goes on crew, the calendars and the portal, straight after supabase-js and before the page's own script. People sign in once at `/portal` (password plus code) and every page opens.

Live since 1 January 2027. `LIVE = false` in `door.js` makes it do nothing on funnal.co.uk.

- `rules.sql` is the real lock in the database; `rules-undo.sql` takes it off.
- `functions/`: crew's three background functions, each with one extra check that the sign-in has had its code. Deploy from here, or carry the `cp_ok` lines in `who()` across if you change them elsewhere.
- To undo everything: run `rules-undo.sql`, then take the `login/door.min.js` line out of the page footers.
