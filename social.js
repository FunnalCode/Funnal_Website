// Social Media Management page: reels in the hero, the wall of posts, a live demo of the real Content Calendar and the package months.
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
  function clip(name, cls, sm) { return '<video class="' + (cls || '') + '" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" poster="' + B + 'p-' + name + '.webp" data-src="' + B + (sm ? 'h-' : '') + name + '.mp4"></video>'; }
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
    viz.innerHTML = '<div class="so-ph so-ph-l"><i>' + clip('swalsh-1', '', 1) + '</i></div><div class="so-ph so-ph-r"><i>' + clip('wildflowers', '', 1) + '</i></div><div class="so-ph so-ph-c"><i>' + clip('funnal-tall') + '</i></div>' +
      '<span class="so-pill so-pill-a"><b>' + ic('ok', 2.6) + '</b>Approved by you</span><span class="so-pill so-pill-b"><b>' + ic('heart', 2.200) + '</b>New follower</span>';
    wire(viz);
  }
  $$('.fn-svc-cta a').forEach(function (a) {
    if (a.getAttribute('href') === '/contact') a.href = GO;
    if (a.getAttribute('href') === '#how') { a.href = '#posts'; a.textContent = 'See our best posts'; }
  });

  /* ---- best posts ---- */
  // k: kind (r reel, c carousel, p post or story), n: title, i: picture, v: clip, w: clip for the wall, r: width / height, s: has a soundtrack of our own. No client names here (Sam, 25 Dec).
  var POSTS = [
    { k: 'r', n: 'New year. Clean system.', i: 'p-funnal-2027', v: 'funnal-2027', r: .5633, t: 'Reel', to: '/crm-systems' },
    { k: 'r', n: '2026, month by month', i: 'p-sw26', v: 'sw26', r: 0.6638, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'r', n: 'A website launch', i: 'p-occurelle', v: 'occurelle', w: 'occurelle-wall', r: .5633, t: 'Reel', to: '/work/occurelle', s: 1 },
    { k: 'r', n: 'The coming home outfit', i: 'p-home', v: 'home', r: 0.563, t: 'Reel', to: '/work/fable-bear' },
    { k: 'c', n: 'Look up', i: 'wf-up', r: .8, t: 'Carousel' },
    { k: 'r', n: 'Pick a favourite', i: 'p-blankets', v: 'blankets', r: 0.6638, t: 'Reel', to: '/work/fable-bear' },
    { k: 'r', n: 'The year, wrapped', i: 'p-wrapped', v: 'wrapped', w: 'wrapped-wall', r: .5633, t: 'Reel' },
    { k: 'r', n: 'Your year is next', i: 'p-brides', v: 'brides', r: 0.6638, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'r', n: 'Coming to life', i: 'p-collection', v: 'collection', r: 0.7103, t: 'Reel', to: '/work/fable-bear' },
    { k: 'p', n: 'Not just pastel', i: 'wf-dark', r: .5633, t: 'Reel cover' },
    { k: 'r', n: 'Pancake day', i: 'p-pancakes', v: 'pancakes', r: 0.6816, t: 'Reel', to: '/work/fable-bear' },
    { k: 'r', n: 'Sunflowers', i: 'p-swalsh-1', v: 'swalsh-1', r: .8, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'r', n: 'The summer sale', i: 'p-sale', v: 'sale', r: 0.563, t: 'Reel', to: '/work/fable-bear' },
    { k: 'c', n: 'Where it started', i: 'wf-kitchen', r: .8, t: 'Carousel' },
    { k: 'r', n: 'Cosy in here', i: 'p-cosy', v: 'cosy', r: 0.962, t: 'Reel', to: '/work/fable-bear' },
    { k: 'p', n: 'The groomsmen', i: 'sw-groom', r: .8, t: 'Post', to: '/work/s-walsh-illustrations' },
    { k: 'r', n: 'Before and after', i: 'p-fable', v: 'fable', r: .566, t: 'Reel', to: '/work/fable-bear' },
    { k: 'r', n: 'Dear Santa', i: 'p-wildflowers', v: 'wildflowers', r: .5633, t: 'Reel' },
    { k: 'r', n: 'The best guest', i: 'p-swalsh-2', v: 'swalsh-2', r: .8, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'p', n: 'Little legs', i: 'fb-legs', r: .5625, t: 'Story', to: '/work/fable-bear' },
    { k: 'p', n: 'In full colour', i: 'wf-bright', r: .5633, t: 'Reel cover' },
    { k: 'p', n: 'Six suits', i: 'sw-suits', r: .8, t: 'Post', to: '/work/s-walsh-illustrations' }
  ];
  var CHIPS = [['', 'All'], ['r', 'Reels'], ['c', 'Carousels'], ['p', 'Posts']];
  var hero = $('.fn-svc-hero'), inv = d.getElementById('investment');
  var wall = el('<section class="fn-sec so-wall" id="posts" aria-labelledby="posts-h"><div class="fn-wrap so-hd"><h2 class="fn-sh" id="posts-h">Our best posts <span>\u00B7 Tap one to see it big.</span></h2>' +
    '<div class="so-bar"><div class="so-chips" role="group" aria-label="Show posts for">' + CHIPS.map(function (c, i) { return '<button type="button" data-k="' + c[0] + '" aria-pressed="' + (!i) + '">' + c[1].replace('&', '&amp;') + '</button>'; }).join('') + '</div>' +
    '<div class="so-ar"><button type="button" data-m="-1" aria-label="Back">' + ic('l', 2.200) + '</button><button type="button" data-m="1" aria-label="More posts">' + ic('r', 2.200) + '</button></div></div></div>' +
    '<div class="so-rail">' + POSTS.map(function (p, i) {
      return '<button type="button" class="so-t" data-i="' + i + '" data-k="' + p.k + '" style="--so-r:' + p.r + '" aria-label="' + (p.n + ', ' + p.t).replace(/&/g, '&amp;') + '. Open it">' +
        '<span class="so-im">' + (p.v ? clip(p.w || p.v) : '<img src="' + B + p.i + '.webp" alt="" loading="lazy" decoding="async">') + (p.v ? '<span class="so-pl">' + PLAY + '</span>' : '') + '</span><span class="so-cap"><b>' + p.n.replace('&', '&amp;') + '</b>' + p.t + '</span></button>';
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
    m.style.setProperty('--so-r', p.r);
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
    '<p class="fn-lede">This is the calendar our clients use, with made-up posts. Open one, approve it, or ask us to change it.</p>' +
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

  /* ---- packages: what a month looks like, as a month ---- */
  var PK = [[[0, 2, 4], [5], '12', '4'], [[0, 1, 3, 4], [2, 5], '16', '8'], [[0, 1, 2, 3, 4], [2, 5, 6], '20+', '12+']];
  $$('#investment .fn-pcard').forEach(function (c, i) {
    var k = PK[i], o = $('[data-pk]', c), name = ($('.fn-pc-n', c) || {}).textContent || ''; if (!k) return;
    var h = ''; for (var n = 0; n < 28; n++) { var w = n % 7, po = k[0].indexOf(w) > -1, re = k[1].indexOf(w) > -1; h += '<i class="' + (po && re ? 'so-b2' : re ? 'so-re' : po ? 'so-po' : '') + '" style="--i:' + n + '"></i>'; }
    var m = el('<div class="so-dm" role="img" aria-label="A month with ' + name + ': ' + k[2] + ' posts and ' + k[3] + ' reels"><div>' + h + '</div><p aria-hidden="true"><span><i class="so-po"></i><b>' + k[2] + '</b> posts</span><span><i class="so-re"></i><b>' + k[3] + '</b> reels</span></p></div>');
    var pr = $('.fn-pc-p', c); if (pr) pr.parentNode.insertBefore(m, pr); seen(m, function () { m.classList.add('so-in'); }, .3);
    if (o) { var a = d.createElement('a'); a.className = 'fn-cta' + (i === 1 ? '' : ' fn-ghost') + ' so-go'; a.href = GO; a.textContent = 'Choose ' + name.trim(); o.replaceWith(a); }
  });
  // "See what's included": normally switched on by the old calendar's code, which has gone
  $$('.fn-dd-b').forEach(function (x) {
    var dd = d.getElementById(x.getAttribute('aria-controls')), l = $('span', x);
    x.addEventListener('click', function () { var on = x.getAttribute('aria-expanded') !== 'true'; x.setAttribute('aria-expanded', on); if (dd) dd.classList.toggle('fn-open', on); if (l) l.textContent = l.textContent.replace(/^(See|Hide)/, on ? 'Hide' : 'See'); });
  });
})();
