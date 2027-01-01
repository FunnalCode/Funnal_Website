# Cookie choice and Google Analytics
- `head.src.js`: minified into Webflow's site-wide head code. Keeps Analytics off, decides which pages may count, and loads `consent.min.js` on public pages only. `LIVE = false` leaves funnal.co.uk untouched.
- `consent.js`: the card, the "Cookie choices" footer link, loading Google's tag after a yes, and the `generate_lead` event.
- Public pages only. Never crew, portal, calendars, quotes, client demos, concepts or the preview site. Signed-in team devices aren't counted.
- Going live needs three things together: `LIVE = true`, the measurement ID removed from Webflow (Site settings, Apps & Integrations, Google Analytics), and the new cookie policy. With Webflow's own tag left on, it can sometimes count a visit before the choice is read.
