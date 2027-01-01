# One login

`door.js` goes on crew, the calendars and the portal, straight after supabase-js and before the page's own script. People sign in once at `/portal` (password plus code) and every page opens.

- `LIVE = false`: does nothing on funnal.co.uk. The preview site only.
- `rules.sql` is the real lock, `rules-undo.sql` takes it off. Neither has been run on the real database.

## Going live (all together)
1. Back up Webflow and check there is a fresh database backup.
2. `LIVE = true`, rebuild `door.min.js`, repin on every page and add it to `/crew`.
3. Functions `gcal`, `social` and `inbox`: after checking who is asking, also check the sign-in's `session_id` is in `cp_sessions` for that person.
4. Publish, sign in, then run `rules.sql`. If anything is wrong, run `rules-undo.sql`.
