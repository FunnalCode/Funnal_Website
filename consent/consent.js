/* Funnal cookie choice. Google Analytics stays off until a visitor says yes, and only ever counts the public pages on the live site.
   The small script in the site-wide head code (consent/head.html) decides first and passes its answer in window.__ck. */
(function () {
  'use strict';
  var ck = window.__ck, w = window, d = document; if (!ck || ck.up) return; ck.up = 1;
  var ID = ck.id, KEY = 'fnl-ck', OFF = 'ga-disable-' + ID, card = null, back = null, loaded = false;
  function save(v) { ck.v = v; try { localStorage.setItem(KEY, v + '|' + Date.now()); } catch (e) {} }
  function tag() { (w.dataLayer = w.dataLayer || []).push(arguments); }
  function native() { return !!d.querySelector('script[src*="googletagmanager.com/gtag/js"]:not([data-ck])'); }
  // counting only happens on funnal.co.uk, never on the preview, and never for Sam and James
  function start(fresh) {
    if (!ck.live || ck.team) return;
    w[OFF] = false;
    if (loaded) return; loaded = true;
    if (!w.gtag) w.gtag = tag;
    if (native()) { if (fresh) w.gtag('event', 'page_view'); return; } // Webflow's own tag is on the page: let it carry on
    w.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    w.gtag('js', new Date());
    w.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = d.createElement('script'); s.async = true; s.setAttribute('data-ck', ''); s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; d.head.appendChild(s);
  }
  function stop() {
    w[OFF] = true;
    d.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim(); if (!/^_ga/.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (x) { d.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + x; });
    });
  }
  function pick(yes) { save(yes ? 'yes' : 'no'); if (yes) start(true); else stop(); hide(); }

  function css() {
    if (d.getElementById('fn-cookie-s')) return; var s = d.createElement('style'); s.id = 'fn-cookie-s'; s.textContent =
      '.fn-cookie{position:fixed;z-index:950;left:24px;bottom:24px;width:min(380px,calc(100vw - 24px));box-sizing:border-box;padding:22px;border-radius:26px;background:var(--surf,#fff);color:var(--ink,#3F5160);box-shadow:0 1px 2px rgba(40,51,56,.08),0 24px 60px rgba(40,51,56,.22);animation:fn-cookie .6s cubic-bezier(.22,1,.36,1);transition:opacity .22s,transform .22s;text-align:left}' +
      '[data-theme=dark] .fn-cookie{background:var(--card2,#212A30);box-shadow:0 0 0 1px var(--line,#2A343B),0 24px 60px rgba(0,0,0,.5)}.fn-cookie.out{opacity:0;transform:translateY(12px)}' +
      '.fn-cookie b{display:block;font-size:18px;line-height:1.3;font-weight:600;letter-spacing:-.01em}.fn-cookie p{margin:6px 0 16px;font-size:15px;line-height:1.5;color:var(--tx,#5b6770)}.fn-cookie p a{color:inherit;text-decoration:underline;text-underline-offset:3px;padding:6px 0}' +
      '.fn-cookie div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fn-cookie button{min-height:48px;margin:0;padding:0 12px;border:0;border-radius:999px;background:var(--card2,#F0F0F0);color:var(--ink,#3F5160);font:600 15px/1 inherit;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .3s cubic-bezier(.22,1,.36,1),background-color .2s}.fn-cookie button:active{transform:scale(.97)}' +
      '[data-theme=dark] .fn-cookie button{background:var(--line,#2A343B)}@media(hover:hover){.fn-cookie button:hover{transform:translateY(-1px)}}.fn-cookie :focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
      '@media(max-width:600px){.fn-cookie{left:12px;right:12px;width:auto;bottom:calc(12px + env(safe-area-inset-bottom));padding:18px}}' +
      '@keyframes fn-cookie{from{opacity:0;transform:translateY(24px)}}@media(prefers-reduced-motion:reduce){.fn-cookie,.fn-cookie button{animation:none;transition:none}}@media print{.fn-cookie{display:none}}';
    d.head.appendChild(s);
  }
  function hide() { if (!card) return; var c = card; card = null; c.classList.add('out'); setTimeout(function () { c.remove(); }, 230); if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; }
  function show(from) {
    if (card) return; css(); back = from || null; var c = d.createElement('section'); c.className = 'fn-cookie'; c.setAttribute('aria-label', 'Cookie choice');
    c.innerHTML = '<b>Mind if we count visits?</b><p>It shows us which pages help. It stays off unless you say yes. <a href="/cookie-policy">Cookie policy</a></p><div><button type="button" data-ck="no">No thanks</button><button type="button" data-ck="yes">Yes, that\u2019s fine</button></div>';
    c.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) pick(b.getAttribute('data-ck') === 'yes'); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ck.v) hide(); });
    d.body.appendChild(c); card = c; if (from) c.querySelector('button').focus({ preventScroll: true });
  }

  // a "Cookie choices" link beside Cookie Policy in the footer, so anyone can change their mind
  function link() {
    [].forEach.call(d.querySelectorAll('footer a[href$="/cookie-policy"]'), function (a) {
      if (a.nextElementSibling && a.nextElementSibling.hasAttribute('data-ck-open')) return;
      var n = a.cloneNode(true); n.removeAttribute('id'); n.textContent = 'Cookie choices'; n.href = '#cookie-choices'; n.setAttribute('role', 'button'); n.setAttribute('data-ck-open', '');
      n.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); show(n); }); a.parentNode.insertBefore(n, a.nextSibling);
    });
  }
  // an enquiry counts once Webflow shows its thank-you. Only the page and the service picked are sent, never what anyone typed
  function forms() {
    [].forEach.call(d.querySelectorAll('.fn-ct-form'), function (f) {
      var box = f.parentNode, done = box.querySelector('.w-form-done'), was = false, cat = ''; if (!done) return;
      d.addEventListener('submit', function (e) { if (e.target === f) { var c = d.getElementById('ct-cat'); cat = c ? c.value : ''; } }, true);
      new MutationObserver(function () {
        var on = getComputedStyle(done).display !== 'none'; if (on && !was && ck.v === 'yes' && ck.live && !ck.team && w.gtag) w.gtag('event', 'generate_lead', { lead_source: location.pathname.indexOf('/packages') === 0 ? 'packages' : 'contact', service: String(cat).slice(0, 90) }); was = on;
      }).observe(box, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
    });
  }
  // any button or link marked data-ck-open (the one on the cookie policy page) opens the card too. Capture phase, or the site's smooth scroll takes the tap first
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('a[data-ck-open]'); if (b) { e.preventDefault(); e.stopPropagation(); show(b); } }, true);
  function go() { if (ck.v === 'yes') start(false); link(); forms(); setTimeout(link, 1500); if (!ck.v && ck.ask && !ck.team) setTimeout(function () { if (!ck.v) show(); }, 1400); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
})();
