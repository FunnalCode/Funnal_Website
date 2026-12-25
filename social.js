// Social Media Management page: reels in the hero, the wall of real posts, the working calendar and the package months.
// Loaded only on /social-media-management, and BEFORE funnal.min.js (it takes out the two old sections before they start).
(function () {
  var d = document, me = d.currentScript, B = (me && me.src || '').replace(/[^/]*$/, '') + 'assets/social/', BL = B.replace('social/', 'brand/logos/');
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

  /* ---- hero: three phones, three real reels ---- */
  var viz = $('.fn-svc-viz');
  if (viz) {
    viz.className += ' fn-viz-photo so-hero'; viz.setAttribute('aria-label', 'Three phones playing reels we made for The Wildflowers Company, S Walsh Illustrations and Funnal');
    viz.innerHTML = '<div class="so-ph so-ph-l"><i>' + clip('swalsh-1', '', 1) + '</i></div><div class="so-ph so-ph-r"><i>' + clip('funnal-2027', '', 1) + '</i></div><div class="so-ph so-ph-c"><i>' + clip('wildflowers', '', 1) + '</i></div>' +
      '<span class="so-pill so-pill-a"><b>' + ic('ok', 2.6) + '</b>Approved by you</span><span class="so-pill so-pill-b"><b>' + ic('heart', 2.200) + '</b>New follower</span>';
    wire(viz);
  }
  $$('.fn-svc-cta a').forEach(function (a) {
    if (a.getAttribute('href') === '/contact') a.href = GO;
    if (a.getAttribute('href') === '#how') { a.href = '#posts'; a.textContent = 'See our best posts'; }
  });

  /* ---- best posts ---- */
  var W = 'The Wildflowers Company', S = 'S Walsh Illustrations', F = 'Fable & Bear', U = 'Funnal';
  // k: client key, i: picture, v: clip, r: width / height, s: has a soundtrack of our own
  var POSTS = [
    { k: 'fu', n: U, i: 'p-occurelle', v: 'occurelle', w: 'occurelle-wall', r: .5633, t: 'Occurelle reel', to: '/work/occurelle', s: 1 },
    { k: 'wf', n: W, i: 'wf-up', r: .8, t: 'Carousel' },
    { k: 'sw', n: S, i: 'p-swalsh-1', v: 'swalsh-1', r: .8, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'wf', n: W, i: 'wf-dark', r: .5633, t: 'Reel cover' },
    { k: 'fu', n: U, i: 'p-funnal-2027', v: 'funnal-2027', r: .5633, t: 'New year reel', to: '/crm-systems' },
    { k: 'fb', n: F, i: 'p-fable', v: 'fable', r: .566, t: 'Before and after reel', to: '/work/fable-bear' },
    { k: 'wf', n: W, i: 'wf-kitchen', r: .8, t: 'Carousel' },
    { k: 'sw', n: S, i: 'sw-groom', r: .8, t: 'Post', to: '/work/s-walsh-illustrations' },
    { k: 'wf', n: W, i: 'p-wildflowers', v: 'wildflowers', r: .5633, t: 'Reel' },
    { k: 'sw', n: S, i: 'p-swalsh-2', v: 'swalsh-2', r: .8, t: 'Reel', to: '/work/s-walsh-illustrations' },
    { k: 'fb', n: F, i: 'fb-legs', r: .5625, t: 'Story', to: '/work/fable-bear' },
    { k: 'wf', n: W, i: 'wf-bright', r: .5633, t: 'Reel cover' },
    { k: 'sw', n: S, i: 'sw-suits', r: .8, t: 'Post', to: '/work/s-walsh-illustrations' }
  ];
  var CHIPS = [['', 'All'], ['wf', 'Wildflowers'], ['sw', 'S Walsh'], ['fb', 'Fable & Bear'], ['fu', 'Funnal']];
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

  /* ---- the calendar ---- */
  // each post: day in the 4-week block, picture, time, title, caption (two sentences), channels, clip, approved
  var C = [
    { k: 'wf', n: W, sn: 'Wildflowers', h: 'The Wildflowers Company', av: '<img src="' + B + 't/av-wf.webp" alt="">', alt: ['wf-alt1', 'wf-alt2'], who: 'Wildflowers', p: [
      [0, 'wf-up', '18:30', 'Look up', 'A very good reason to look up. Greenery, roses and stocks, hung above the tables.', 'IG FB', 0, 1], [2, 'wf-kitchen', '12:00', 'Kitchen tables', 'Two months later, we set up shop on our kitchen tables. This is where it started.', 'IG FB', 0, 1], [4, 'wf-table', '19:00', 'Dear Santa', 'Centrepieces that fit in the van. It isn\u2019t much to ask.', 'IG TT', 'wildflowers', 1],
      [7, 'wf-dark', '18:30', 'Not just pastel', 'Who said wedding flowers have to be pastel? Black roses, clematis and a bit of drama.', 'IG TT', 0, 0], [9, 'wf-ahead', '12:00', 'Look ahead', 'Look ahead. Two barrels, one wall of lights and a lot of flowers.', 'IG FB', 0, 0], [11, 'wf-amy', '18:00', 'Meet Amy', 'Amy left teaching in 2025 to go all in. Say hello.', 'IG FB', 0, 0],
      [14, 'wf-bright', '18:30', 'In full colour', 'Garden roses and delphinium. All the colour, all at once.', 'IG FB', 0, 0], [16, 'wf-down', '12:00', 'Look down', 'Look down too. Bouquets, boxed up and ready to go.', 'IG FB', 0, 0], [18, 'wf-arch', '19:00', 'The arch', 'Peonies cheaper than the van. We can dream.', 'IG TT', 0, 0],
      [21, 'wf-close', '18:30', 'After dark', 'Moody, but make it floral. Save this one for autumn.', 'IG FB', 0, 0], [23, 'wf-church', '12:00', 'Church flowers', 'Heating in every church, please. The flowers don\u2019t mind, but we do.', 'IG FB', 0, 0], [25, 'wf-rose', '18:00', 'One rose', 'One rose, no filter. That\u2019s the post.', 'IG FB', 0, 0]] },
    { k: 'sw', n: S, sn: 'S Walsh', h: 'S Walsh Illustrations', av: '<img src="' + BL + 'swmono-nfc.svg" alt="">', alt: ['sw-alt1', 'sw-alt2'], who: 'S Walsh', p: [
      [0, 'sw-sign', '18:00', 'How it works', 'Pop over for a quick pic. Enjoy the day, then collect your illustration.', 'IG FB', 0, 1], [2, 'sw-sunflowers', '12:30', 'Sunflowers', 'Every petal, painted. Sunflowers and lavender for a summer wedding.', 'IG TT', 'swalsh-1', 1], [4, 'sw-suits', '18:00', 'Six suits', 'Six suits, six characters. All painted by hand.', 'IG FB', 0, 1],
      [8, 'sw-dog', '19:00', 'Best guest', 'The best guest of the day. Dogs are always welcome in the picture.', 'IG TT', 'swalsh-2', 0], [10, 'sw-friendly', '12:30', 'A reminder', 'A friendly reminder. What to know before you meet your live artist.', 'IG FB', 0, 0], [12, 'sw-lace', '18:00', 'The details', 'The details you spent months choosing. Now on paper for good.', 'IG FB', 0, 0],
      [14, 'sw-table', '12:30', 'On the table', 'Place settings worth keeping. Illustrated menus, one for every guest.', 'IG FB', 0, 0], [16, 'sw-groom', '18:00', 'The lads', 'These are your groomsmen. The people beside you on the day, captured too.', 'IG FB', 0, 0], [19, 'sw-back', '19:00', 'Buttons', 'Buttons all the way down. Somebody counted them.', 'IG FB', 0, 0],
      [21, 'sw-ties', '18:00', 'Matching ties', 'Matching ties deserve a portrait. Tag the one who lost his.', 'IG FB', 0, 0], [23, 'sw-roses', '12:30', 'The bouquet', 'Roses, drawn from the real thing. They won\u2019t wilt.', 'IG FB', 0, 0], [26, 'sw-linen', '18:00', 'Linen', 'A linen suit in watercolour. Zoom in on the creases.', 'IG FB', 0, 0]] }
  ];
  C.forEach(function (c) { c.p = c.p.map(function (a, i) { return { id: i, d: a[0], i: a[1], h: a[2], t: a[3], c: a[4], ch: a[5].split(' '), v: a[6], ok: !!a[7], alt: 0 }; }); });
  // a block runs for four weeks from the first Monday of next month
  var st = new Date(); st = new Date(st.getFullYear(), st.getMonth() + 1, 1, 12); while (st.getDay() !== 1) st.setDate(st.getDate() + 1);
  var day = function (n) { var x = new Date(st); x.setDate(x.getDate() + n); return x; };
  var MON = st.toLocaleDateString('en-GB', { month: 'long' }), long = function (n) { return day(n).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }, shortD = function (n) { return day(n).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var b = 0, sel = 3, busy = 0, open = false;
  var CH = { IG: ['Instagram', '#D3487A'], FB: ['Facebook', '#3B6FD8'], TT: ['TikTok', '#2A2F33'] };
  var tags = function (p) { return p.ch.map(function (k) { return '<i style="--c:' + CH[k][1] + '" title="' + CH[k][0] + '">' + k + '</i>'; }).join(''); };

  var cal = el('<section class="fn-wrap fn-sec so-cal" id="calendar" aria-labelledby="calendar-h"><h2 class="fn-sh" id="calendar-h">The Calendar <span>\u00B7 See it all before anyone else does.</span></h2>' +
    '<p class="fn-lede">Real posts, sample month. Tap one and approve it.</p>' +
    '<div class="so-app"><div class="so-top"><div class="so-br" role="group" aria-label="Whose calendar">' + C.map(function (c, i) { return '<button type="button" data-b="' + i + '" aria-pressed="' + (!i) + '"><span class="so-av so-av-' + c.k + '">' + c.av + '</span>' + c.sn + '</button>'; }).join('') + '</div>' +
    '<div class="so-mo"><b>' + MON + '</b><span>Sample month</span></div>' +
    '<div class="so-pr" role="status"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" pathLength="100"/></svg><span></span></div><button type="button" class="so-all">Approve all</button></div>' +
    '<div class="so-2"><div class="so-gw"><div class="so-dow" aria-hidden="true">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="so-g"></div><p class="so-tip"><span class="so-m">Drag a post to another day to move it.</span><span class="so-f">Tap any post to see it full size.</span></p><ol class="so-steps"><li><b>1</b>We plan and make it</li><li><b>2</b>You approve it</li><li><b>3</b>It goes live, on time</li></ol></div>' +
    '<div class="so-pan" tabindex="-1"><button type="button" class="so-ic so-px" aria-label="Close">' + ic('x', 2.200) + '</button><div class="so-in2"></div></div></div><div class="so-toast" role="status"></div></div>' +
    '</section>');
  if (inv) inv.parentNode.insertBefore(cal, inv); else if (wall.parentNode) wall.parentNode.insertBefore(cal, wall.nextSibling);
  var grid = $('.so-g', cal), pan = $('.so-pan', cal), inn = $('.so-in2', cal), app = $('.so-app', cal), toast = $('.so-toast', cal), veil = el('<div class="so-veil"></div>');
  app.appendChild(veil);
  var sheet = function () { return window.matchMedia('(max-width:899px)').matches; };
  var posts = function () { return C[b].p; }, at = function (n) { return posts().filter(function (p) { return p.d === n; })[0]; }, done = function () { return posts().filter(function (p) { return p.ok; }).length; };

  function cell(p, n) { return '<button type="button" class="so-p' + (p.ok ? ' so-ok' : '') + (p.id === sel ? ' so-sel' : '') + '" data-p="' + p.id + '" style="--i:' + n + '" aria-label="' + long(p.d) + '. ' + p.t + '. ' + (p.ok ? 'Approved' : 'Waiting for you') + '"><img src="' + B + 't/' + p.i + '.webp" alt="" loading="lazy" decoding="async" draggable="false">' + (p.v ? '<u>' + PLAY + '</u>' : '') + '<s>' + ic('ok', 3.200) + '</s></button>'; }
  function draw(pop) {
    var h = '', k = 0;
    for (var n = 0; n < 28; n++) { var p = at(n); h += '<div class="so-d' + (p ? ' so-has' : '') + '" data-n="' + n + '"><em>' + day(n).getDate() + '</em>' + (p ? cell(p, k++) : '') + '</div>'; }
    grid.innerHTML = h; grid.classList.toggle('so-pop', !!pop && !still); tally();
  }
  function tally() {
    var a = done(), t = posts().length; $('.so-pr span', cal).textContent = a + ' of ' + t + ' approved'; $('.so-pr circle:last-child', cal).style.strokeDashoffset = 100 - a / t * 100;
    $('.so-all', cal).disabled = a === t; app.classList.toggle('so-full', a === t);
  }
  function by(id) { return posts().filter(function (p) { return p.id === id; })[0]; }
  function mark() { $$('.so-p', grid).forEach(function (x) { x.classList.toggle('so-sel', +x.dataset.p === sel); }); }
  function media(p) { return p.v ? '<video muted loop playsinline preload="none" aria-hidden="true" poster="' + B + p.i + '.webp" data-src="' + B + p.v + '.mp4"></video>' : '<img src="' + B + p.i + '.webp" alt="' + p.t + '">'; }
  // the post as it will look on a phone, with the two things a client can do
  function panel(anim) {
    var p = by(sel), c = C[b];
    if (!p) { finish(); return; }
    inn.innerHTML = '<p class="so-wh"><b>' + shortD(p.d) + ', ' + p.h + '</b><span class="so-tg">' + tags(p) + '</span></p>' +
      '<div class="so-post"><div class="so-ph2"><span class="so-av so-av-' + c.k + '">' + c.av + '</span><b>' + c.h + '</b><i></i></div><div class="so-pic">' + media(p) + '</div>' +
      '<div class="so-rw">' + ic('heart') + ic('chat') + ic('send') + ic('save') + '</div><p class="so-ct"><b>' + c.h + '</b> <span>' + p.c + '</span></p></div><div class="so-act"></div>';
    wire(inn); acts();
    if (anim && !still && inn.animate) $('.so-post', inn).animate([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
  }
  function acts() {
    var p = by(sel), a = $('.so-act', inn);
    a.innerHTML = p.ok ? '<span class="so-yes">' + ic('ok', 2.800) + 'Approved</span><button type="button" class="so-b so-gh" data-a="undo">Undo</button>' : '<button type="button" class="so-b" data-a="ok">' + ic('ok', 2.600) + 'Approve</button><button type="button" class="so-b so-gh" data-a="ask">Ask for a change</button>';
  }
  function finish() {
    inn.innerHTML = '<div class="so-fin"><span>' + ic('ok', 2.400) + '</span><h3>That\u2019s ' + MON + ' sorted.</h3><p>Everything goes out on time. You get on with your day.</p><a class="so-b" href="' + GO + '">Get your own calendar</a><button type="button" class="so-b so-gh" data-a="again">' + ic('again', 2) + 'Start again</button></div>';
  }
  function next() { var w = posts().filter(function (p) { return !p.ok; }).sort(function (x, y) { return x.d - y.d; }), cu = by(sel), af = w.filter(function (p) { return cu && p.d > cu.d; })[0] || w[0]; return af; }
  function approve(p) {
    p.ok = true; var x = $('.so-p[data-p="' + p.id + '"]', grid);
    if (x) { x.classList.add('so-ok', 'so-new'); x.setAttribute('aria-label', x.getAttribute('aria-label').replace('Waiting for you', 'Approved')); setTimeout(function () { x.classList.remove('so-new'); }, 900); } tally();
  }
  function select(id, anim) { sel = id; mark(); panel(anim !== false); pan.scrollTop = 0; }
  function wave() { if (still) return; $$('.so-p', grid).forEach(function (x, i) { x.animate([{ transform: 'none' }, { transform: 'translateY(-9px) scale(1.05)' }, { transform: 'none' }], { duration: 620, delay: i * 45, easing: 'cubic-bezier(.3,0,.2,1)' }); }); }
  var tt;
  function say(m, undo) {
    clearTimeout(tt); toast.innerHTML = '<span>' + m + '</span>' + (undo ? '<button type="button">Undo</button>' : ''); toast.classList.add('so-on');
    if (undo) $('button', toast).onclick = function () { undo(); toast.classList.remove('so-on'); };
    tt = setTimeout(function () { toast.classList.remove('so-on'); }, 4200);
  }
  function move(p, n) {
    var o = p.d, q = at(n); if (o === n) return;
    var was = rects(); if (q) q.d = o; p.d = n; draw(); glide(was); sel = p.id; mark(); if (!open || sheet()) panel(false); else panel(false);
    say('Moved to ' + long(n), function () { var w = rects(); p.d = o; if (q) q.d = n; draw(); glide(w); panel(false); });
  }
  function rects() { var r = {}; $$('.so-p', grid).forEach(function (x) { r[x.dataset.p] = x.getBoundingClientRect(); }); return r; }
  function glide(r) { if (still) return; $$('.so-p', grid).forEach(function (x) { var a = r[x.dataset.p], z = x.getBoundingClientRect(); if (a && (Math.abs(a.left - z.left) > 1 || Math.abs(a.top - z.top) > 1)) x.animate([{ transform: 'translate(' + (a.left - z.left) + 'px,' + (a.top - z.top) + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.95,.25,1)' }); }); }
  // asking for a change is a short chat, like the real one
  var ASK = [['pic', 'Swap the photo', 'Can we use a different photo?', 'Done. How\u2019s this one?'], ['short', 'Shorter caption', 'Can we make the words shorter?', 'Trimmed. Better?'], ['day', 'Another day', 'Can this go out another day?', '']];
  function ask() {
    var a = $('.so-act', inn); a.innerHTML = '<div class="so-ask">' + ASK.map(function (x) { return '<button type="button" class="so-q" data-q="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (!still) $$('.so-q', a).forEach(function (x, i) { x.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * 60, easing: 'cubic-bezier(.2,1.200,.3,1)', fill: 'backwards' }); });
    var f = $('.so-q', a); if (f) f.focus({ preventScroll: true }); low();
  }
  function change(q) {
    var p = by(sel), c = C[b], x = ASK.filter(function (y) { return y[0] === q; })[0], a = $('.so-act', inn), id = ++busy, reply = x[3], to;
    if (q === 'day') { for (to = p.d + 1; to < 28 && at(to); to++); if (to > 27) for (to = 0; to < 28 && at(to); to++); reply = 'Moved to ' + long(to).replace(/ \w+$/, '') + '. All good?'; }
    a.innerHTML = '<div class="so-talk" aria-live="polite"><span class="so-me">' + x[2] + '</span><span class="so-us so-ty"><i></i><i></i><i></i></span></div>'; low();
    setTimeout(function () {
      if (id !== busy) return;
      if (q === 'pic') { p.v = 0; p.i = c.alt[(p.alt++) % c.alt.length]; } else if (q === 'short') p.c = (p.c.match(/^[^.?]+[.?]/) || [p.c])[0];
      if (q === 'day') { var w = rects(); p.d = to; draw(); glide(w); $('.so-wh b', inn).textContent = shortD(p.d) + ', ' + p.h; }
      else if (q === 'pic') { var im = $('.so-pic', inn), g = el('<div>' + media(p) + '</div>').firstChild; $('.so-p[data-p="' + p.id + '"] img', grid).src = B + 't/' + p.i + '.webp'; var u = $('.so-p[data-p="' + p.id + '"] u', grid); if (u) u.remove(); im.innerHTML = ''; im.appendChild(g); if (!still) g.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'scale(1.08)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,.9,.2,1)' }); }
      else { var s = $('.so-ct span', inn); s.textContent = p.c; if (!still) s.animate([{ opacity: 0 }, { opacity: 1 }], 500); }
      var us = $('.so-us', a); us.classList.remove('so-ty'); us.textContent = reply;
      setTimeout(function () { if (id !== busy) return; var t = $('.so-talk', a), old = t ? t.outerHTML : ''; acts(); a.insertAdjacentHTML('afterbegin', old); var o = $('[data-a="ok"]', a); if (o) o.focus({ preventScroll: true }); low(); }, still ? 0 : 500);
    }, still ? 200 : 1150);
  }
  function low() { if (open) pan.scrollTo({ top: pan.scrollHeight, behavior: still ? 'auto' : 'smooth' }); }
  function up() { if (!sheet()) return; open = true; app.classList.add('so-open'); d.documentElement.classList.add('so-lock'); setTimeout(function () { $('.so-px', pan).focus({ preventScroll: true }); }, 60); }
  function down() { if (!open) return; open = false; app.classList.remove('so-open'); d.documentElement.classList.remove('so-lock'); var x = $('.so-p[data-p="' + sel + '"]', grid); if (x) x.focus({ preventScroll: true }); }
  $('.so-px', pan).onclick = down; veil.onclick = down;
  pan.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { down(); return; }
    if (e.key !== 'Tab' || !open) return; var f = $$('button,a[href]', pan).filter(function (x) { return x.offsetParent; }), i = f.indexOf(d.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  (function () { var y = null; pan.addEventListener('touchstart', function (e) { y = pan.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true }); pan.addEventListener('touchmove', function (e) { if (y === null || !open) return; var k = e.touches[0].clientY - y; pan.style.transform = k > 0 ? 'translateY(' + k + 'px)' : ''; }, { passive: true }); pan.addEventListener('touchend', function (e) { if (y === null) return; var k = e.changedTouches[0].clientY - y; y = null; pan.style.transform = ''; if (k > 90) down(); }); })();
  window.addEventListener('resize', function () { if (open && !sheet()) down(); });
  inn.addEventListener('click', function (e) {
    var t = e.target.closest('[data-a],[data-q]'); if (!t) return; var a = t.dataset.a, p = by(sel); if (t.dataset.q) { change(t.dataset.q); return; }
    if (a === 'ask') ask();
    else if (a === 'undo') { p.ok = false; draw(); acts(); }
    else if (a === 'again') { posts().forEach(function (x, i) { x.ok = i < 3; }); sel = posts()[3].id; draw(1); panel(true); }
    else if (a === 'ok') {
      busy++; approve(p); acts(); var n = next(), id = busy, had = true;
      setTimeout(function () { if (id !== busy) return; if (n) { select(n.id); } else { wave(); sel = -1; mark(); panel(); } if (had && (open || !sheet())) { var f = $('.so-act .so-b,.so-fin a', inn); if (f) f.focus({ preventScroll: true }); } }, still ? 0 : 760);
    }
  });
  $('.so-all', cal).onclick = function () {
    busy++; var w = posts().filter(function (p) { return !p.ok; }).sort(function (x, y) { return x.d - y.d; }), id = busy; this.disabled = true;
    w.forEach(function (p, i) { setTimeout(function () { if (id === busy) approve(p); }, still ? 0 : i * 110); });
    setTimeout(function () { if (id !== busy) return; wave(); sel = -1; mark(); panel(); up(); }, still ? 0 : w.length * 110 + 500);
  };
  $$('.so-br button', cal).forEach(function (x) {
    x.addEventListener('click', function () {
      var n = +x.dataset.b; if (n === b) return; busy++; b = n; $$('.so-br button', cal).forEach(function (y) { y.setAttribute('aria-pressed', y === x); });
      var w = next(); sel = w ? w.id : -1; draw(1); panel(true);
    });
  });
  // tap to open; with a mouse, drag to another day
  (function () {
    var g = null, p, x0, y0, off, over, moved = false;
    grid.addEventListener('pointerdown', function (e) { var t = e.target.closest('.so-p'); moved = false; if (!t || e.pointerType !== 'mouse' || e.button) return; p = by(+t.dataset.p); x0 = e.clientX; y0 = e.clientY; g = { t: t }; });
    window.addEventListener('pointermove', function (e) {
      if (!g) return; var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!g.c) { if (Math.abs(dx) + Math.abs(dy) < 8) return; moved = true; var r = g.t.getBoundingClientRect(); g.c = g.t.cloneNode(true); g.c.className = 'so-p so-gst'; g.c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; d.body.appendChild(g.c); g.t.classList.add('so-hold'); }
      g.c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-5, Math.min(5, dx / 30)) + 'deg) scale(1.06)';
      var u = d.elementFromPoint(e.clientX, e.clientY), q = u && u.closest('.so-d'); if (q !== over) { if (over) over.classList.remove('so-ov'); over = q && grid.contains(q) ? q : null; if (over) over.classList.add('so-ov'); }
    });
    window.addEventListener('pointerup', function () {
      if (!g) return; var c = g.c, t = g.t, o = over; g = null; over = null; if (!c) return; if (o) o.classList.remove('so-ov'); t.classList.remove('so-hold'); var r = c.getBoundingClientRect(); c.remove();
      if (o && +o.dataset.n !== p.d) { busy++; move(p, +o.dataset.n); } else if (!still) { var z = t.getBoundingClientRect(); t.animate([{ transform: 'translate(' + (r.left - z.left) + 'px,' + (r.top - z.top) + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.100,.3,1)' }); }
    });
    grid.addEventListener('click', function (e) { var t = e.target.closest('.so-p'); if (!t || moved) { moved = false; return; } busy++; select(+t.dataset.p); up(); });
  })();
  draw(); panel(false); if (!still) { grid.classList.add('so-wait'); seen(grid, function () { grid.classList.remove('so-wait'); grid.classList.add('so-pop'); }, .2); }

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
