/* One small menu for getting between Home, Crew, Pipeline and Calendars. Its own script tag, last in the footer, on the portal, crew and the calendars.
   Sam and James get all four. A client gets a plain Home button on their calendar, and only once their portal is open. Nothing else on the pages is changed. */
(function () {
  'use strict';
  var LIVE = true, host = location.hostname; // false: shows on the preview only
  if (!LIVE && /(^|\.)funnal\.co\.uk$/.test(host) || window.top !== window || /[?&](demo|embed)\b/.test(location.search)) return;
  var path = location.pathname.replace(/\/+$/, ''), crew = /^\/crew(-preview)?$/.test(path), portal = path === '/portal', cfg = window.CC_CONFIG || window.HL_SUPABASE; if (!cfg) return;
  var SHIP = crew ? path : /webflow\.io$/.test(host) ? '/crew-preview' : '/crew', doc = document, html = doc.documentElement;
  function ic(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var HOME = ic('<path d="M4 11.2 12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V14h5v6.5"/>');
  var DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + [5, 12, 19].map(function (y) { return [5, 12, 19].map(function (x) { return '<circle cx="' + x + '" cy="' + y + '" r="2"/>'; }).join(''); }).join('') + '</svg>';
  var GO = [
    ['home', 'Home', 'Your clients and inbox', '/portal', HOME],
    ['crew', 'Crew', 'The game and your DMs', SHIP, ic('<path d="M12 3v11M12 4.5c3.5.6 5.8 3 6.5 7.5H12M12 7c-2.6.5-4.4 2.2-5 5h5"/><path d="M3.5 15.5h17l-2 4a2 2 0 0 1-1.8 1H7.3a2 2 0 0 1-1.8-1z"/>')],
    ['pipe', 'Pipeline', 'Prospects and quotes', SHIP + '#pipeline', ic('<rect x="3.5" y="4" width="4.6" height="16" rx="1.5"/><rect x="9.7" y="4" width="4.6" height="11" rx="1.5"/><rect x="15.9" y="4" width="4.6" height="7" rx="1.5"/>')],
    ['cal', 'Calendars', 'Everyone\u2019s posts', '/content-calendar', ic('<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>')]
  ];
  var css = doc.createElement('style'); css.textContent = [
    '.fn-go{--b:#fff;--t:#3F5160;--m:#707070;--h:#F6F6F6;--a:linear-gradient(120deg,#FFEDED,#FFEEDB);position:fixed;z-index:2147483000;width:min(292px,calc(100vw - 24px));box-sizing:border-box;padding:8px;border-radius:26px;background:var(--b);color:var(--t);box-shadow:0 1px 2px rgba(40,51,56,.08),0 24px 60px rgba(40,51,56,.24);transform-origin:var(--o) 0;animation:fn-go .34s cubic-bezier(.22,1,.36,1);font-size:16px;line-height:1.3;text-align:left}',
    '.fn-go.dk{--b:#222B31;--t:#E4EAEE;--m:#9AA6B1;--h:#2A343B;--a:linear-gradient(120deg,#3B2F31,#3D352C);box-shadow:0 24px 60px rgba(0,0,0,.55)}.fn-go.out{opacity:0;transform:scale(.96);transition:opacity .16s,transform .16s}',
    '.fn-go a{display:flex!important;align-items:center;gap:14px;min-height:60px;box-sizing:border-box;padding:8px 10px!important;border-radius:18px;color:var(--t)!important;text-decoration:none!important;-webkit-tap-highlight-color:transparent;animation:fn-gi .42s cubic-bezier(.22,1,.36,1) calc(var(--i)*38ms + 40ms) backwards;transition:background-color .2s,transform .3s cubic-bezier(.22,1,.36,1)}.fn-go a:active{transform:scale(.97)}',
    '.fn-go a>i{display:grid;place-items:center;width:42px;height:42px;flex:none;border-radius:14px;background:var(--h);transition:transform .45s cubic-bezier(.22,1,.36,1)}.fn-go svg{width:21px!important;height:21px!important;display:block!important;fill:none!important;stroke:currentColor!important}.fn-go svg *{fill:none!important;stroke:inherit!important}.fn-go a.on,.fn-go a.on>i{background:var(--a)}.fn-go a.on>i{background:var(--b)}',
    '.fn-go span{flex:1;min-width:0;display:block;font-weight:600;color:inherit;letter-spacing:-.01em}.fn-go small{display:block;font-size:13px;font-weight:400;letter-spacing:0;color:var(--m);line-height:1.4}',
    '@media(hover:hover){.fn-go a:not(.on):hover{background:var(--h)}.fn-go a:hover>i{transform:rotate(-6deg) scale(1.06)}}.fn-go a:focus-visible{outline:2px solid var(--t);outline-offset:-2px}',
    '.fn-gb{text-decoration:none!important;flex:none}.fn-gb svg{width:20px!important;height:20px!important;display:block!important;margin:auto;transition:transform .5s cubic-bezier(.22,1,.36,1)}.mute.fn-gb{display:grid!important;place-items:center;padding:0;color:inherit}.mute.fn-gb svg{position:absolute!important;inset:0!important;margin:auto!important;width:16px!important;height:16px!important}.fn-gb[aria-expanded=true] svg{transform:rotate(90deg) scale(1.12)}',
    '@media(max-width:400px){#crm .cTopR:has(.fn-gb){gap:5px}#crm .cTopL{min-width:0;gap:8px}#crm .cCrumb{min-width:0;overflow:hidden}#crm .cCrumb b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}@media(max-width:350px){#hud:has(.fn-gb) .brand>span,#crm .cTopL:has(~.cTopR .fn-gb) .cCrumb{display:none}}',
    '@keyframes fn-go{from{opacity:0;transform:scale(.9) translateY(-8px)}}@keyframes fn-gi{from{opacity:0;transform:translateY(8px)}}@media(prefers-reduced-motion:reduce){.fn-go,.fn-go a,.fn-gb svg{animation:none!important;transition:none!important}}'
  ].join(''); doc.head.appendChild(css);

  /* who is this? crew is only ever Sam and James (door.js sends anyone else away); everywhere else, ask, and remember it so the button is there straight away next time */
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function me() { try { var s = JSON.parse(get('cc-auth') || 'null'); return s && s.access_token && s.user && s.expires_at * 1000 > Date.now() + 2000 ? s : null; } catch (e) { return null; } }
  var who = '', asked = '', tries = 0;
  function ask() {
    if (crew) { who = 'team'; return; }
    var s = me(); if (!s) { if (get('cc-auth') && tries++ < 8) setTimeout(put, 900); return; } if (asked === s.user.id) return; asked = s.user.id;
    var old = (get('fn-who') || '').split('|'); who = old[0] === s.user.id ? old[1] : '';
    var q = function (t) { return fetch(cfg.url + '/rest/v1/' + t, { headers: { apikey: cfg.key, Authorization: 'Bearer ' + s.access_token } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    q('cc_members?select=role&email=eq.' + encodeURIComponent(String(s.user.email).toLowerCase())).then(function (m) { return !m[0] ? '' : m[0].role === 'admin' ? 'team' : q('cp_portals?select=is_open&is_open=eq.true').then(function (p) { return p.length ? 'client' : ''; }); })
      .then(function (w) { who = w; try { localStorage.setItem('fn-who', s.user.id + '|' + w); } catch (e) {} if (!w) [].forEach.call(doc.querySelectorAll('.fn-gb'), function (b) { b.remove(); }); put(); }).catch(function () { if (tries++ < 3) { asked = ''; setTimeout(put, 2500); } });
  }
  function dark() { return html.getAttribute('data-theme') === 'dark' || html.getAttribute('data-hc-theme') === 'dark'; }
  function now() { return portal ? 'home' : !crew ? 'cal' : html.classList.contains('crmOpen') ? 'pipe' : 'crew'; }

  var pop = null, from = null;
  function shut(back) { if (!pop) return; var p = pop, f = from; pop = null; p.classList.add('out'); setTimeout(function () { p.remove(); }, 170); if (f) { f.setAttribute('aria-expanded', 'false'); if (back === true && f.isConnected) f.focus({ preventScroll: true }); } }
  function show(b) {
    if (pop) return shut(); from = b; var r = b.getBoundingClientRect(), n = now(), p = doc.createElement('nav'), wide = Math.min(292, innerWidth - 24), x = Math.max(12, Math.min(innerWidth - wide - 12, r.left + r.width / 2 - wide / 2));
    p.className = 'fn-go' + (dark() ? ' dk' : ''); p.setAttribute('aria-label', 'Go to'); p.style.cssText = 'left:' + x + 'px;top:' + (r.bottom + 10) + 'px;--o:' + (r.left + r.width / 2 - x) + 'px;font-family:' + getComputedStyle(b).fontFamily;
    p.innerHTML = GO.map(function (g, i) { return '<a href="' + g[3] + '" data-g="' + g[0] + '" style="--i:' + i + '"' + (g[0] === n ? ' class="on" aria-current="page"' : '') + '><i>' + g[4] + '</i><span>' + g[1] + '<small>' + (g[0] === n ? 'You\u2019re here' : g[2]) + '</small></span></a>'; }).join('');
    p.onclick = function (e) {
      var a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; var k = a.dataset.g; e.stopPropagation();
      if (k === n) { e.preventDefault(); if (k === 'home' && !/^#?\/?(clients)?$/.test(location.hash)) location.hash = '#/clients'; return shut(true); }
      if (crew && (k === 'crew' || k === 'pipe')) { e.preventDefault(); shut(); var bk = doc.querySelector('#crm [data-c="back"]'); if (k === 'crew' && bk) bk.click(); else location.hash = k === 'pipe' ? '#pipeline' : '#harbour'; return; } // same page, so no reload
      shut();
    };
    doc.body.appendChild(p); pop = p; b.setAttribute('aria-expanded', 'true'); if (r.bottom + 10 + p.offsetHeight > innerHeight) p.style.top = Math.max(12, innerHeight - p.offsetHeight - 12) + 'px';
    var f = p.querySelector('a:not(.on)'); if (f && b.matches(':focus-visible')) f.focus({ preventScroll: true });
  }
  doc.addEventListener('pointerdown', function (e) { if (pop && !pop.contains(e.target) && !(from && from.contains(e.target))) shut(); }, true);
  doc.addEventListener('keydown', function (e) { if (pop && e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); shut(true); } }, true);
  addEventListener('resize', shut); addEventListener('hashchange', function () { shut(); }); addEventListener('pageshow', function () { shut(); });

  /* where the button sits, and whose look it borrows */
  var AT = crew ? [['#hud .hudRight', '#mute', 'mute'], ['#crm .cTopR', '.cSearchBtn', 'cIconBtn']] : portal ? [['.cp-top', '[data-theme-tgl]', 'cp-ib']] : [['.cc-top', '.cc-theme', 'cc-icon']];
  function put() {
    if (pop && from && !from.isConnected) shut(); // the page redrew its bar
    AT.forEach(function (a) {
      var bar = doc.querySelector(a[0]), by = bar && bar.querySelector(a[1]); if (!by || bar.querySelector('.fn-gb')) return; if (portal && !bar.querySelector('.cp-me')) return;
      if (!who) ask(); if (!who || (portal && who !== 'team')) return;
      var b = doc.createElement(who === 'team' ? 'button' : 'a'); b.className = a[2] + ' fn-gb';
      if (who === 'team') { b.type = 'button'; b.innerHTML = DOTS; b.title = 'Go to'; b.setAttribute('aria-label', 'Go to Home, Crew, Pipeline or Calendars'); b.setAttribute('aria-expanded', 'false'); b.onclick = function (e) { e.stopPropagation(); show(b); }; }
      else { b.href = '/portal'; b.innerHTML = HOME; b.title = 'Home'; b.setAttribute('aria-label', 'Home'); }
      by.parentNode.insertBefore(b, by);
    });
    if (!crew && who && !asked) ask();
  }
  new MutationObserver(put).observe(doc.body, { childList: true, subtree: true }); put();
})();
