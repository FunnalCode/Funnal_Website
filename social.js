// Social Media Management page: reels in the hero, the wall of posts, a live demo of the real Content Calendar and the package calendars.
// Loaded only on /social-media-management, and BEFORE funnal.min.js (it takes out the two old sections before they start).
(function () {
  var d = document, me = d.currentScript, B = (me && me.src || '').replace(/[^/]*$/, '') + 'assets/social/';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, lean = (navigator.connection || {}).saveData, noPlay = still || lean;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var el = function (h) { var t = d.createElement('div'); t.innerHTML = h; return t.firstElementChild; };
  var GO = '/contact?service=social';
  var P = {
    ok: 'm5 12.5 4.5 4.5L19 7.5', l: 'm14.5 6-6 6 6 6', r: 'm9.5 6 6 6-6 6', x: 'M6 6l12 12M18 6 6 18', heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.500 10C19.500 15.400 12 20 12 20z',
    chat: 'M20 11.500a8 8 0 0 1-11.700 7.100L4 20l1.400-4.300A8 8 0 1 1 20 11.500z', send: 'M20.500 3.500 10 14M20.500 3.500 14 20.500 10 14 3.500 10z', save: 'M6.500 4h11v16L12 15.800 6.500 20z', arrow: 'M5 12h14M13 6l6 6-6 6',
    on: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11', off: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5', again: 'M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 4v4h4'
  };
  var ic = function (k, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>'; };
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.200v13.600a.9.9 0 0 0 1.400.700l10-6.800a.9.900 0 0 0 0-1.500l-10-6.800A.9.900 0 0 0 8 5.200z"/></svg>';

  /* ---- video: muted loops that load and play only while they're on screen ---- */
  var watch = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; v._on = e.isIntersecting; if (e.isIntersecting) roll(v); else v.pause(); });
  }, { threshold: .25 }) : null;
  function roll(v) { if (noPlay || d.hidden) return; if (!v.src) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function clip(name, cls, sm) { return '<video class="' + (cls || '') + '" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" poster="' + B + 'p-' + (sm ? 'h-' : '') + name + '.webp" data-src="' + B + (sm ? 'h-' : '') + name + '.mp4"></video>'; }
  function wire(root) { $$('video[data-src]', root).forEach(function (v) { v.muted = true; v.defaultMuted = true; if (watch) watch.observe(v); }); }
  d.addEventListener('visibilitychange', function () { $$('video[data-src]').forEach(function (v) { if (d.hidden) v.pause(); else if (v._on) roll(v); }); });
  function seen(node, fn, th) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { o.disconnect(); fn(); } }, { threshold: th || .15 }); o.observe(node);
  }

  /* ---- out with the old sections ---- */
  ['how', 'calendar'].forEach(function (id) { var s = d.getElementById(id); if (s) s.remove(); });

  /* ---- hero: three phones, three reels ---- */
  var viz = $('.fn-svc-viz');
  if (viz) {
    viz.className += ' fn-viz-photo so-hero'; viz.setAttribute('aria-label', 'Three phones playing reels we made');
    viz.innerHTML = '<div class="so-ph so-ph-l"><i>' + clip('occurelle', '', 1) + '</i></div><div class="so-ph so-ph-r"><i>' + clip('brides', '', 1) + '</i></div><div class="so-ph so-ph-c"><i>' + clip('funnal-tall') + '</i></div>' +
      '<span class="so-pill so-pill-a"><b>' + ic('ok', 2.6) + '</b>Approved by you</span><span class="so-pill so-pill-b"><b>' + ic('heart', 2.200) + '</b>New follower</span>';
    wire(viz);
  }
  $$('.fn-svc-cta a').forEach(function (a) {
    if (a.getAttribute('href') === '/contact') a.href = GO;
    if (a.getAttribute('href') === '#how') { a.href = '#posts'; a.textContent = 'See our best posts'; }
  });

  /* ---- best posts ---- */
  // k: kind (r reel, p post, carousel or story), n: title, i: picture, v: clip, w: clip for the wall, r: width / height, s: has a soundtrack of our own. No client names here (Sam, 25 Dec).
  var POSTS = [
    { k: 'r', n: 'New year. Clean system.', i: 'p-funnal-2027', v: 'funnal-2027', r: .5633, t: 'Reel', to: '/crm-systems' },
    { k: 'r', n: 'A website launch', i: 'p-occurelle', v: 'occurelle', w: 'occurelle-wall', r: .5633, t: 'Reel', to: '/work/occurelle', s: 1 },
    { k: 'r', n: 'The coming home outfit', i: 'p-home', v: 'home', r: 0.563, t: 'Reel', to: '/work/fable-bear' },
    { k: 'p', n: 'Look up', i: 'wf-up', r: .61, R: .8, at: '8% 50%', t: 'Carousel' },
    { k: 'r', n: 'Pick a favourite', i: 'p-blankets', v: 'blankets', r: 0.6638, t: 'Reel', to: '/work/fable-bear' },
    { k: 'r', n: 'The year, wrapped', i: 'p-wrapped', v: 'wrapped', w: 'wrapped-wall', r: .5633, t: 'Reel' },
    { k: 'r', n: 'Your year is next', i: 'p-brides', v: 'brides', r: 0.6638, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'r', n: 'Coming to life', i: 'p-collection', v: 'collection', r: 0.7103, t: 'Reel', to: '/work/fable-bear' },
    { k: 'r', n: 'The summer sale', i: 'p-sale', v: 'sale', r: 0.563, t: 'Reel', to: '/work/fable-bear' },
    { k: 'r', n: '2026, month by month', i: 'p-sw26', v: 'sw26', r: 0.6638, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'p', n: 'The groomsmen', i: 'sw-groom', r: .8, t: 'Post', to: '/work/s-walsh-illustrations' },
    { k: 'r', n: 'Dear Santa', i: 'p-wildflowers', v: 'wildflowers', r: .5633, t: 'Reel' },
    { k: 'p', n: 'Little legs', i: 'fb-legs', r: .5625, t: 'Story', to: '/work/fable-bear' },
    { k: 'p', n: 'In full colour', i: 'wf-bright', r: .5633, t: 'Reel cover' },
    { k: 'p', n: 'Six suits', i: 'sw-suits', r: .8, t: 'Post', to: '/work/s-walsh-illustrations' }
  ];
  // The year, wrapped isn't due on the client's own feed until 28 Dec 2026, so it waits until that day has passed, then comes back by itself.
  if (Date.now() < Date.UTC(2026, 11, 29)) POSTS = POSTS.filter(function (p) { return p.i !== 'p-wrapped'; });
  var CHIPS = [['', 'All'], ['r', 'Reels'], ['p', 'Posts']];
  var hero = $('.fn-svc-hero'), inv = d.getElementById('investment');
  var wall = el('<section class="fn-sec so-wall" id="posts" aria-labelledby="posts-h"><div class="fn-wrap so-hd"><h2 class="fn-sh" id="posts-h">Our best posts <span>\u00B7 Tap one to see it big.</span></h2>' +
    '<div class="so-bar"><div class="so-chips" role="group" aria-label="Show posts for">' + CHIPS.map(function (c, i) { return '<button type="button" data-k="' + c[0] + '" aria-pressed="' + (!i) + '">' + c[1].replace('&', '&amp;') + '</button>'; }).join('') + '</div>' +
    '<div class="so-ar"><button type="button" data-m="-1" aria-label="Back">' + ic('l', 2.200) + '</button><button type="button" data-m="1" aria-label="More posts">' + ic('r', 2.200) + '</button></div></div></div>' +
    '<div class="so-rail">' + POSTS.map(function (p, i) {
      return '<button type="button" class="so-t" data-i="' + i + '" data-k="' + p.k + '" style="--so-r:' + p.r + '" aria-label="' + (p.n + ', ' + p.t).replace(/&/g, '&amp;') + '. Open it">' +
        '<span class="so-im">' + (p.v ? clip(p.w || p.v) : '<img src="' + B + p.i + '.webp" alt="" loading="lazy" decoding="async"' + (p.at ? ' style="object-position:' + p.at + '"' : '') + '>') + (p.v ? '<span class="so-pl">' + PLAY + '</span>' : '') + '</span><span class="so-cap"><b>' + p.n.replace('&', '&amp;') + '</b>' + p.t + '</span></button>';
    }).join('') + '</div></section>');
  if (hero) hero.parentNode.insertBefore(wall, hero.nextSibling); else if (inv) inv.parentNode.insertBefore(wall, inv);
  $$('.so-t', wall).forEach(function (t) { var v = $('video', t); if (v) v.poster = B + POSTS[+t.dataset.i].i + '.webp'; });
  wire(wall);
  var rail = $('.so-rail', wall), ars = $$('.so-ar button', wall);
  function ends() { var m = rail.scrollWidth - rail.clientWidth; ars[0].disabled = rail.scrollLeft < 8; ars[1].disabled = rail.scrollLeft > m - 8; }
  rail.addEventListener('scroll', function () { if (!rail._f) rail._f = requestAnimationFrame(function () { rail._f = 0; ends(); }); }, { passive: true });
  window.addEventListener('resize', ends);
  ars.forEach(function (b) { b.addEventListener('click', function () { rail.scrollBy({ left: +b.dataset.m * rail.clientWidth * .72, behavior: still ? 'auto' : 'smooth' }); }); });
  $$('.so-chips button', wall).forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-pressed') === 'true') return;
      $$('.so-chips button', wall).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var k = b.dataset.k, n = 0; rail.scrollLeft = 0;
      $$('.so-t', rail).forEach(function (t) {
        var on = !k || t.dataset.k === k; t.hidden = !on;
        if (on && !still && t.animate) t.animate([{ opacity: 0, transform: 'translateX(60px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: Math.min(n++, 6) * 55, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
      });
      ends();
    });
  });
  // drag to scroll with a mouse
  (function () {
    var x0 = 0, s0 = 0, down = false, moved = false;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - x0; if (Math.abs(dx) > 6 && !moved) { moved = true; rail.classList.add('so-drag'); } if (moved) rail.scrollLeft = s0 - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; setTimeout(function () { moved = false; rail.classList.remove('so-drag'); }, 0); });
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
    rail.addEventListener('click', function (e) { var t = e.target.closest('.so-t'); if (!t || moved) return; show(+t.dataset.i, t); });
  })();
  seen(rail, function () { rail.classList.add('so-in'); ends(); }, .1);

  /* ---- the big viewer ---- */
  var box, cur = -1, from, loud = false;
  function list() { return $$('.so-t', rail).filter(function (t) { return !t.hidden; }).map(function (t) { return +t.dataset.i; }); }
  function show(i, tile) {
    if (!box) {
      box = el('<dialog class="so-box" aria-label="Post"><div class="so-bx"><div class="so-md"></div><div class="so-ft"><p><b></b><span></span></p><a class="so-lk" href="#"></a><button type="button" class="so-snd" aria-pressed="false"></button></div></div>' +
        '<button type="button" class="so-ic so-cl" aria-label="Close">' + ic('x', 2.200) + '</button><button type="button" class="so-ic so-pv" aria-label="Previous post">' + ic('l', 2.200) + '</button><button type="button" class="so-ic so-nx" aria-label="Next post">' + ic('r', 2.200) + '</button></dialog>');
      d.body.appendChild(box);
      $('.so-cl', box).onclick = shut; $('.so-pv', box).onclick = function () { step(-1); }; $('.so-nx', box).onclick = function () { step(1); };
      box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('so-bx')) shut(); });
      box.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
      box.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });
      var x = null, y = 0;
      box.addEventListener('touchstart', function (e) { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
      box.addEventListener('touchend', function (e) { if (x === null) return; var t = e.changedTouches[0], dx = t.clientX - x, dy = t.clientY - y; x = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.400) step(dx < 0 ? 1 : -1); else if (dy > 90 && dy > Math.abs(dx) * 1.500) shut(); }, { passive: true });
      $('.so-snd', box).onclick = function () { loud = !loud; sound(); };
    }
    from = tile; loud = false; fill(i, 0);
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
    $('.so-cl', box).focus({ preventScroll: true });
    d.documentElement.classList.add('so-lock');
    $$('video', rail).forEach(function (v) { v.pause(); });
    if (tile && !still && box.animate) {
      var m = $('.so-md', box), a = $('.so-im', tile).getBoundingClientRect(), b = m.getBoundingClientRect(), s = a.height / b.height;
      m.animate([{ transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + s + ')' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.95,.25,1)' });
    }
  }
  function fill(i, dir) {
    cur = i; var p = POSTS[i], m = $('.so-md', box), old = $('video', m); if (old) old.pause();
    m.style.setProperty('--so-r', p.R || p.r);
    m.innerHTML = p.v ? '<video loop playsinline preload="auto" poster="' + B + p.i + '.webp" src="' + B + p.v + '.mp4"></video>' : '<img src="' + B + p.i + '.webp" alt="' + (p.n + ', ' + p.t).replace(/&/g, '&amp;') + '">';
    $('.so-ft b', box).textContent = p.n; $('.so-ft span', box).textContent = p.t;
    var a = $('.so-lk', box); a.hidden = !p.to; if (p.to) { a.href = p.to; a.innerHTML = (p.to.indexOf('/work') === 0 ? 'Read the story' : 'See the CRMs') + ic('arrow', 2); }
    $('.so-snd', box).hidden = !p.s; sound();
    var v = $('video', m); if (v) { v.muted = !(loud && p.s); if (still) v.controls = true; else { var q = v.play(); if (q && q.catch) q.catch(function () { v.controls = true; }); } }
    if (dir && !still && m.animate) m.animate([{ opacity: 0, transform: 'translateX(' + dir * 70 + 'px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
  }
  function sound() { var b = $('.so-snd', box), v = $('.so-md video', box); b.innerHTML = ic(loud ? 'on' : 'off', 1.900) + (loud ? 'Sound on' : 'Sound off'); b.setAttribute('aria-pressed', loud); if (v) v.muted = !(loud && POSTS[cur].s); }
  function step(n) { if (d.activeElement === $('.so-lk', box) || d.activeElement === $('.so-snd', box)) $('.so-cl', box).focus({ preventScroll: true }); var l = list(), k = l.indexOf(cur); fill(l[(k + n + l.length) % l.length], n); }
  function shut() {
    if (!box || !box.open) return; var v = $('.so-md video', box); if (v) v.pause();
    var end = function () { $('.so-md', box).innerHTML = ''; if (box.close) box.close(); else box.removeAttribute('open'); box.classList.remove('so-out'); d.documentElement.classList.remove('so-lock'); $$('video', rail).forEach(function (x) { if (x._on) roll(x); }); var t = $('.so-t[data-i="' + cur + '"]', rail) || from; if (t) t.focus({ preventScroll: true }); };
    if (still) end(); else { box.classList.add('so-out'); setTimeout(end, 220); }
  }

  /* ---- the calendar: the real Content Calendar app with made-up posts, sealed in its own frame. Nothing is saved or sent. ---- */
  var K = B.replace('assets/social/', 'cal/'), FN = B.replace('social/', 'fonts/');
  var cal = el('<section class="fn-wrap fn-sec so-cal" id="calendar" aria-labelledby="calendar-h"><h2 class="fn-sh" id="calendar-h">The Calendar <span>\u00B7 Have a go.</span></h2>' +
    '<p class="fn-lede">This is the calendar our clients use, with made-up ideas in it. Open one, read the caption, approve it, or ask us to change it.</p>' +
    '<div class="so-app"><div class="so-cf"><div class="so-cb"><b>Your calendar</b><button type="button" class="so-ic so-cx" aria-label="Close the calendar">' + ic('x', 2.200) + '</button></div>' +
    '<iframe title="Live demo of the Funnal Content Calendar" sandbox="allow-scripts allow-forms allow-modals" loading="lazy"></iframe>' +
    '<button type="button" class="so-try"><span>Try the calendar' + ic('arrow', 2.200) + '</span></button></div>' +
    '<ol class="so-steps"><li><b>1</b>We plan and make it</li><li><b>2</b>You approve it</li><li><b>3</b>It goes live, on time</li></ol></div></section>');
  if (inv) inv.parentNode.insertBefore(cal, inv); else if (wall.parentNode) wall.parentNode.insertBefore(cal, wall.nextSibling);
  var cf = $('.so-cf', cal), fr = $('iframe', cal), tr = $('.so-try', cal), H = d.documentElement;
  var mode = function () { return H.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; };
  var tint = function () { if (fr.contentWindow) fr.contentWindow.postMessage('cc:' + mode(), '*'); };
  var near = function () {
    fr.srcdoc = '<!doctype html><html lang="en" data-theme="' + mode() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>@font-face{font-family:Inter;src:url(' + FN + 'inter-latin-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap}</style><link rel="stylesheet" href="' + K + 'cal.min.css"></head><body><div id="cc-root"></div><scr' + 'ipt src="' + K + 'cal.min.js"></scr' + 'ipt></body></html>';
    fr.onload = tint;
  };
  if ('IntersectionObserver' in window) { var no = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { no.disconnect(); near(); } }, { rootMargin: '700px 0px' }); no.observe(cf); } else near();
  new MutationObserver(tint).observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  // on a phone it opens full screen, the way it does in real life
  var big = function (on) {
    if (cf.classList.contains('so-full') === on) return; cf.classList.toggle('so-full', on); H.classList.toggle('so-lock', on);
    if (on) { cf.setAttribute('role', 'dialog'); cf.setAttribute('aria-modal', 'true'); cf.setAttribute('aria-label', 'Your calendar'); $('.so-cx', cf).focus({ preventScroll: true }); if (!still && cf.animate) cf.animate([{ transform: 'translateY(40px) scale(.96)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.95,.25,1)' }); }
    else { ['role', 'aria-modal', 'aria-label'].forEach(function (k) { cf.removeAttribute(k); }); tr.focus({ preventScroll: true }); }
  };
  tr.onclick = function () { big(true); }; $('.so-cx', cf).onclick = function () { big(false); };
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') big(false); });
  window.addEventListener('resize', function () { if (innerWidth > 899) big(false); });

  /* ---- packages: what four weeks looks like. Posts only: Sam doesn't want reels counted separately ---- */
  var PK = [[[0, 2, 4], '12'], [[0, 1, 3, 4], '16'], [[0, 1, 2, 3, 4], '20+']];
  $$('#investment .fn-pcard').forEach(function (c, i) {
    var k = PK[i], o = $('[data-pk]', c), name = ($('.fn-pc-n', c) || {}).textContent || ''; if (!k) return;
    var h = ''; for (var n = 0; n < 28; n++) h += '<i class="' + (k[0].indexOf(n % 7) > -1 ? 'so-po' : '') + '" style="--i:' + n + '"></i>';
    var m = el('<div class="so-dm" role="img" aria-label="Four weeks with ' + name + ': ' + k[1] + ' posts"><div>' + h + '</div><p aria-hidden="true"><span><i class="so-po"></i><b>' + k[1] + '</b> posts every four weeks</span></p></div>');
    var pr = $('.fn-pc-p', c); if (pr) pr.parentNode.insertBefore(m, pr); seen(m, function () { m.classList.add('so-in'); }, .3);
    if (o) { var a = d.createElement('a'); a.className = 'fn-cta' + (i === 1 ? '' : ' fn-ghost') + ' so-go'; a.href = GO; a.textContent = 'Choose ' + name.trim(); o.replaceWith(a); }
  });
  // "See what's included": normally switched on by the old calendar's code, which has gone
  $$('.fn-dd-b').forEach(function (x) {
    var dd = d.getElementById(x.getAttribute('aria-controls')), l = $('span', x);
    x.addEventListener('click', function () { var on = x.getAttribute('aria-expanded') !== 'true'; x.setAttribute('aria-expanded', on); if (dd) dd.classList.toggle('fn-open', on); if (l) l.textContent = l.textContent.replace(/^(See|Hide)/, on ? 'Hide' : 'See'); });
  });

  /* ---- packages: the real logo of each platform (the icon filler in funnal.js can't match this page once the old sections have gone) ---- */
  var LOGO = {
    instagram: ['url(#so-ig)', 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'],
    facebook: ['#0866FF', 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'],
    linkedin: ['#0A66C2', 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'],
    tiktok: ['currentColor', 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'],
    pinterest: ['#BD081C', 'M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z']
  };
  $$('#investment .fn-pc-plats').forEach(function (r, n) {
    var names = (r.getAttribute('aria-label') || '').toLowerCase().split(/,\s*/);
    $$('.fn-plat-b', r).forEach(function (b, i) {
      var l = LOGO[names[i]]; if (!l) return; var id = 'so-ig' + n;
      b.innerHTML = '<svg class="so-lg" viewBox="0 0 24 24" aria-hidden="true">' + (names[i] === 'instagram' ? '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEC053"/><stop offset=".35" stop-color="#F2203E"/><stop offset=".7" stop-color="#B729A8"/><stop offset="1" stop-color="#5342D6"/></linearGradient></defs>' : '') + '<path fill="' + l[0].replace('so-ig', id) + '" d="' + l[1] + '"/></svg>';
    });
  });

  /* ---- page order: prices first, then the proof. funnal.js adds "Kind words" and "Recent work" above the prices; move them down once they arrive. ---- */
  var MARKS = { 'fable-bear': ['fablebear', 'Fable & Bear'], equans: ['lifestyle', 'LIFEstyle by EQUANS'] };
  function settle() {
    var kw = d.getElementById('kind-words'), rw = d.getElementById('recent-work'), end = d.getElementById('contact');
    if (!kw || !end || !end.parentNode) return;
    if (!kw._so) {
      kw._so = 1; end.parentNode.insertBefore(kw, end);
      $$('.fn-tq-card', kw).forEach(function (c) {
        var a = $('.fn-tq-link', c), m = a && MARKS[a.getAttribute('href').split('/').pop()]; if (!m) return;
        var i = d.createElement('span'); i.className = 'so-mk so-mk-' + m[0]; i.setAttribute('role', 'img'); i.setAttribute('aria-label', m[1] + ' logo');
        i.style.webkitMaskImage = i.style.maskImage = 'url(' + B.replace('social/', '') + m[0] + '.svg)'; c.appendChild(i);
      });
    }
    if (rw && rw.nextElementSibling !== kw) end.parentNode.insertBefore(rw, kw);
    if (rw) mo.disconnect();
  }
  var mo = new MutationObserver(settle);
  if (inv && inv.parentNode) { mo.observe(inv.parentNode, { childList: true }); settle(); }
})();
