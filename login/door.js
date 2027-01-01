/* One login for everything Funnal runs: the portal, the crew game and its pipeline, and the content calendars.
   Goes on each page straight after supabase-js and before the page's own script. The apps themselves don't change.
   - Every page keeps its sign-in in the same place, so signing in once opens them all.
   - Crew and the calendars wait for a sign-in that has had its emailed or texted code. Without one, they go to /portal and come straight back.
   This is the front door only. The real lock is in the database (login/rules.sql), which is why a lost connection is let through here. */
(function () {
  'use strict';
  var LIVE = false; // false: does nothing at all on funnal.co.uk, only on the preview. Turn on together with login/rules.sql
  if (!LIVE && /(^|\.)funnal\.co\.uk$/.test(location.hostname)) return;
  var sup = window.supabase; if (!sup || !sup.createClient) return;
  var KEY = 'cc-auth', SEEN = 'fn-door', html = document.documentElement, TEAM = ((window.HL_SUPABASE || {}).emails) || null;
  var here = location.pathname.replace(/\/+$/, '') || '/', portal = here === '/portal', crew = /^\/crew(-preview)?$/.test(here);
  var NEXT = /^\/(crew|crew-preview|content-calendar|[a-z0-9-]{1,60}-calendar)(\?[\w=&%.,+-]{0,200})?(#[\w=&%./-]{0,200})?$/;
  var keep = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, cut: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  // crew used to keep its own sign-in: move it across once, so only the code is asked for
  var old = keep.get('hl-auth'); if (old) { if (!keep.get(KEY)) keep.set(KEY, old); keep.cut('hl-auth'); }

  var css = document.createElement('style'); css.textContent = 'html.fn-door body>*{visibility:hidden!important}'; document.head.appendChild(css);
  var hide = function (on) { html.classList.toggle('fn-door', on); };
  var sid = function (t) { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).session_id || ''; } catch (e) { return ''; } };
  // has this sign-in had its code? true, false, or null when nobody answered
  var ask = function (url, key, token) {
    var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 7000);
    return fetch(url + '/rest/v1/rpc/cp_ok', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: '{}', signal: stop ? stop.signal : undefined })
      .then(function (r) { return r.ok ? r.json().then(function (v) { return v === true; }) : r.status === 401 ? false : null; }).catch(function () { return null; }).then(function (v) { clearTimeout(t); return v; });
  };
  var gone = false, leave = function (to) { hide(true); if (!gone) { gone = true; keep.cut(SEEN); location.replace(to || '/portal?next=' + encodeURIComponent(here + location.search + location.hash)); } return new Promise(function () {}); };

  function guard(client, url, key) {
    var a = client.auth, get = a.getSession.bind(a), gate = null, open = false;
    var pass = function () { open = true; hide(false); };
    var check = function () {
      return get().then(function (r) {
        var s = r && r.data && r.data.session; if (!s) return r && r.error && r.error.name === 'AuthRetryableFetchError' ? pass() : leave();
        if (crew && TEAM) { var me = (s.user.email || '').toLowerCase(), ours = Object.keys(TEAM).some(function (k) { return String(TEAM[k]).toLowerCase() === me; }); if (!ours) return leave('/portal'); }
        var id = sid(s.access_token), seen = (keep.get(SEEN) || '').split('|'), fresh = id && seen[0] === id && Date.now() - seen[1] < 432e5;
        var then = function (v) { if (v === false) return leave(); if (v) keep.set(SEEN, id + '|' + Date.now()); pass(); };
        if (fresh) { pass(); ask(url, key, s.access_token).then(function (v) { if (v === false) leave(); }); return; } // seen lately: open now, check behind
        return ask(url, key, s.access_token).then(then);
      }, pass);
    };
    hide(true);
    a.getSession = function () { if (open) return get(); gate = gate || check(); return gate.then(get); };
    a.signInWithPassword = function () { return leave(); }; // the old password boxes never open anything on their own now
    a.onAuthStateChange(function (e) { if (e === 'SIGNED_OUT') { hide(true); setTimeout(leave, 80); } }); // here or in another tab; the pause lets the page clear up first
    a.getSession();
  }
  function back(url, key) {
    var to = null; try { to = new URLSearchParams(location.search).get('next'); } catch (e) {} if (!to || !NEXT.test(to)) return;
    var go = function (wait) { // only once the database agrees, so the two pages can't pass someone back and forth
      var t = null; try { t = JSON.parse(keep.get(KEY) || 'null'); } catch (e) {} if (!t || !t.access_token) return;
      ask(url, key, t.access_token).then(function (v) { if (v === true) setTimeout(function () { location.replace(to); }, wait); });
    };
    var f = window.fetch; window.fetch = function (u, o) {
      var p = f.apply(this, arguments); if (/\/functions\/v1\/portal-login$/.test(String(u && u.url || u))) p.then(function (r) { return r.clone().json(); }).then(function (j) { if (j && j.ok && (j.done || /"do":\s*"check"/.test((o || {}).body || ''))) go(1500); }).catch(function () {}); return p; // let the plane take off first
    };
    go(0);
  }
  var make = sup.createClient, mine = Object.create(sup, { createClient: { value: function (url, key, o) {
    o = o || {}; if (o.auth && o.auth.persistSession === false) return make(url, key, o);
    var c = make(url, key, Object.assign({}, o, { auth: Object.assign({}, o.auth, { storageKey: KEY }) })); if (!portal) guard(c, url, key); return c;
  } } });
  window.supabase = mine;
  if (portal && window.CC_CONFIG) back(window.CC_CONFIG.url, window.CC_CONFIG.key);
})();
