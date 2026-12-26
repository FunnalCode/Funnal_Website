/* Funnal: Packages page. A before-and-after film of one enquiry, cards that change as you pick them, and a strip that shows how the picks join up. Loads after funnal.js, which draws the builder. Prefix px- */
(function () {
  'use strict';
  var d = document, me = d.currentScript, BASE = me ? me.src.replace(/[^/]*$/, '') : '', T = BASE + 'assets/tenon/';
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var el = function (h) { var t = d.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var img = function (n) { return '<img src="' + T + n + '.webp" alt="" loading="lazy" decoding="async">'; };
  var ic = function (p, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var OK = ic('<path d="m5 12.500 4.500 4.500L19 7"/>', 3), HEART = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200z"/></svg>';
  var MARK = '<svg class="px-mk" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M5 5h38v14H31v13H17V19H5z"/><path d="M5 22.500h8.500v13h21v-13H43V43H5z"/></svg>';
  var TEN = '<span class="px-ten">' + MARK + 'Tenon</span>';

  /* ---- the same business, twice. Each piece is drawn before (b) and after (a), and used in the film and on the cards ---- */
  var OB = {
    social: {
      b: '<div class="px-ph px-ph-b"><i><div class="px-ig"><p class="px-ig-t"><b>tenon_building_svs_1987</b><span>14 followers</span></p><div class="px-van">' + img('van') + '</div><p class="px-ig-l">' + HEART + '<b>3 likes</b> <span>(one is Mum)</span></p><p class="px-ig-c">Vans fixed lol</p><p class="px-ig-w">47 WEEKS AGO</p><div class="px-ig-n"></div></div></i></div>',
      a: '<div class="px-ph"><i><div class="px-rl">' + img('r1') + img('r2') + img('r3') + '<span class="px-rl-s"></span><p class="px-rl-t"><b>Day 1</b><b>Day 9</b><b>Day 21</b></p><div class="px-rl-r"><u>' + HEART + '</u><b>1,204</b></div><p class="px-rl-n">' + MARK + '<span><b>tenon</b>New kitchen, Honley</span></p><em class="px-fl">' + HEART + '</em><em class="px-fl">' + HEART + '</em><em class="px-fl">' + HEART + '</em></div></i></div>'
    },
    web: {
      b: '<div class="px-wn px-wn-b"><p class="px-xp"><span>Welcome To Tenon!!</span><i>_</i><i>x</i></p><div class="px-old"><p class="px-wa">Welcome To Our Web Site</p><p class="px-mq"><span>*** SITE UNDER CONSTRUCTION *** LAST UPDATED 14 MARCH 2009 *** SITE UNDER CONSTRUCTION *** LAST UPDATED 14 MARCH 2009 ***</span></p><div class="px-old-r"><p class="px-li"><u>Home</u><u>Kitchins</u><u>Our Van</u><u>Guest Book</u></p><p class="px-br"><span>kitchen_FINAL(2).bmp</span></p><p class="px-br"><span>DSC00042.jpg</span></p></div><p class="px-ct">You are visitor number <b>000214</b></p></div></div>',
      a: '<div class="px-wn"><p class="px-ur"><i></i><i></i><i></i><span>Tenon. Builders and joiners</span></p><div class="px-new">' + img('web') + '<p class="px-nv">' + TEN + '<span>Kitchens</span><span>Extensions</span><span>Joinery</span></p><p class="px-hd">Kitchens worth<br>staying in for.</p><p class="px-go"><span>Get a quote</span></p><div class="px-fm"><b>Tell us about the job</b><span>Sarah Mellor</span><span>New kitchen, Honley</span><em><u>Send</u><u>' + OK + 'Sent</u></em></div><svg class="px-cu" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6.200 1.600L9.500 19z" fill="#111" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/></svg></div></div>'
    },
    crm: {
      b: '<div class="px-ds"><p class="px-nt n1">Ring back the kitchen lady!!<br><s>Holmfirth</s> Honley??</p><p class="px-nt n2">Quote for Dave<br>(which Dave)</p><p class="px-nt n3">Find<br>the other list</p><p class="px-ml"><b>214</b>unread emails</p><p class="px-ms"><b>7</b>missed calls</p></div>',
      a: '<div class="px-cr"><p class="px-cr-h">' + TEN + '<span>Jobs</span></p><div class="px-ls"><span>' + img('g2') + '<b>Dev Patel<small>Loft, Almondbury</small></b><em>Quoted</em></span><span>' + img('g1') + '<b>The Harrisons<small>Extension, Holmfirth</small></b><em>On site</em></span><span>' + img('job2') + '<b>Lane End Farm<small>Barn doors, Slaithwaite</small></b><em>Paid</em></span></div><div class="px-jb">' + img('job') + '<p><b>Sarah Mellor</b><span>Kitchen, Honley</span></p><em class="px-st"><u>New</u><u>Replied</u><u>Booked</u></em></div><p class="px-bb"><small>Sent for you, 9:44pm</small>Hi Sarah, thanks for getting in touch. Does Saturday at 10:30 suit?</p><p class="px-bb px-me">Perfect, see you then!</p><p class="px-vs"><i>' + ic('<path d="M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7"/>') + '</i><span><b>Saturday, 10:30am</b>Site visit</span>' + OK + '</p></div>'
    },
    brand: {
      b: '<div class="px-bc"><svg class="px-hm" viewBox="0 0 60 60" aria-hidden="true"><path d="M8 52 34 22l6 6L14 57z" fill="#c98a3c" stroke="#000" stroke-width="2"/><path d="M26 16 40 4l16 15-5 6-6-3-7 8-9-9z" fill="#9aa0a8" stroke="#000" stroke-width="2"/></svg><p class="px-bw">TENON</p><p class="px-bs">Building Services &amp; Joinery &amp; More</p><p class="px-bn">NO JOB TOO SMALL!!!</p><p class="px-bf">Tel: ask Karen &nbsp; Fax: yes</p></div>',
      a: '<div class="px-jk">' + img('jacket') + '<span></span></div>'
    },
    paid: {
      b: '<p class="px-tx"><b>Kitchen lady</b>Sorry, we\u2019ve gone with somebody else x</p>',
      a: '<p class="px-pd"><i>' + OK + '</i><span><b>Deposit paid</b>Sarah Mellor, new kitchen</span><em>\u00A34,250</em></p>'
    }
  };
  var KEYS = ['social', 'web', 'crm', 'brand', 'paid'];
  var layer = function (s) { return KEYS.map(function (k) { return '<div class="px-o px-' + k + '">' + OB[k][s] + '</div>'; }).join(''); };

  /* ---- the film ---- */
  var BEAT = [
    ['Social Media', 'Thursday, 9:41pm', 'Your last post was 47 weeks ago.', 'Sarah spots your reel.'],
    ['Website', '9:43pm', 'Your website thinks it\u2019s 2009.', 'She falls for your website.'],
    ['CRM System', '9:44pm', 'Her message joins the other 214.', 'Your system replies. You\u2019re watching telly.'],
    ['Branding', 'Saturday, 10:30am', 'She thinks you\u2019re the window cleaner.', 'You turn up looking the part.'],
    ['Booked', 'Monday', 'She went with somebody else.', 'She says yes, and the deposit\u2019s in.']];
  var hero = $('.fn-pg-hero'), builder = d.getElementById('builder');
  if (hero && !d.getElementById('experience')) {
    var sec = el('<section class="fn-wrap fn-sec px-sec" id="experience" aria-labelledby="px-h"><h2 class="fn-sh" id="px-h">The Funnal experience <span>\u00B7 Same business. Same customer. Drag it.</span></h2>' +
      '<div class="px-fr"><div class="px-stage p0" data-at="0"><div class="px-ly px-b" aria-hidden="true">' + layer('b') + '</div><div class="px-ly px-a" aria-hidden="true"><svg class="px-ln"></svg>' + layer('a') + '</div>' +
      '<div class="px-dv" role="slider" tabindex="0" aria-label="Compare before and after Funnal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="Before Funnal"><i>' + ic('<path d="M9 6l-5.500 6L9 18M15 6l5.500 6L15 18"/>', 2.200) + '</i></div>' +
      '<div class="px-sw" role="group" aria-label="Show"><button type="button" data-to="b" aria-pressed="true">Before</button><button type="button" data-to="a" aria-pressed="false">After Funnal</button><span></span></div></div>' +
      '<div class="px-cp"><p class="px-say"><small></small><b></b></p><div class="px-bt" role="group" aria-label="Jump to a moment">' + BEAT.map(function (b, i) { return '<button type="button" data-i="' + i + '"><i></i>' + b[0] + '</button>'; }).join('') + '</div></div></div>' +
      '<p class="px-ft">Tenon is a made-up business. We\u2019ve all met the sticky notes.</p></section>');
    hero.parentNode.insertBefore(sec, hero.nextSibling); film(sec);
  }
  function film(sec) {
    var st = $('.px-stage', sec), dv = $('.px-dv', sec), say = $('.px-say', sec), bs = $$('.px-bt button', sec), sw = $$('.px-sw button', sec), ln = $('.px-ln', sec);
    var x = 100, at = -1, tm = 0, run = false, begun = false, hold = 0, raf = 0, side = '';
    function words() {
      var after = x < 50, b = BEAT[Math.max(at, 0)], k = (after ? 'a' : 'b') + at; if (say._k === k) return; say._k = k;
      say.firstChild.textContent = b[1] + (at < 4 ? ' \u00B7 ' + b[0] : ''); say.lastChild.textContent = after ? b[3] : b[2];
      if (!still && say.animate) say.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    function put(v) {
      x = Math.max(0, Math.min(100, v)); st.style.setProperty('--x', x + '%'); var s = x < 50 ? 'a' : 'b';
      dv.setAttribute('aria-valuenow', Math.round(100 - x)); dv.setAttribute('aria-valuetext', x > 95 ? 'Before Funnal' : x < 5 ? 'After Funnal' : Math.round(100 - x) + '% after');
      if (s !== side) { side = s; st.classList.toggle('px-is-a', s === 'a'); sw.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.to === s ? 'true' : 'false'); }); words(); }
    }
    function sweep(to, ms, then) {
      cancelAnimationFrame(raf); var from = x, t0 = 0; if (still) { put(to); then && then(); return; }
      raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / ms), e = p < .5 ? 8 * p * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2; put(from + (to - from) * e); if (p < 1) raf = requestAnimationFrame(f); else then && then(); });
    }
    function beat(i) {
      if (i < at || at < 0) { st.classList.add('px-cut'); void st.offsetWidth; }
      at = i; st.setAttribute('data-at', i); for (var n = 0; n < 5; n++) st.classList.toggle('p' + n, n <= i);
      void st.offsetWidth; st.classList.remove('px-cut'); bs.forEach(function (b, n) { b.classList.toggle('on', n === i); b.classList.toggle('was', n < i); b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); }); words();
    }
    function next() { clearTimeout(tm); if (!run) return; tm = setTimeout(function () { if (Date.now() < hold) { next(); return; } beat((at + 1) % 5); next(); }, at === 4 ? 4600 : 3500); }
    function go(v) { if (v === run) return; run = v; sec.classList.toggle('px-run', v); if (!v) { clearTimeout(tm); return; }
      if (!begun) { begun = true; if (still) { put(50); beat(4); return; } beat(0); tm = setTimeout(function () { beat(1); tm = setTimeout(function () { beat(2); tm = setTimeout(function () { sweep(7, 1700, function () { beat(0); next(); }); }, 1900); }, 1900); }, 2100); return; }
      if (!still) next(); }
    function touch(ms) { hold = Date.now() + ms; if (begun) { clearTimeout(tm); if (!still) next(); } }
    // drag anywhere on the picture; up and down still scrolls the page
    var drag = null;
    st.addEventListener('pointerdown', function (e) { if (e.target.closest('button') || (e.button && e.pointerType === 'mouse')) return; drag = { x: e.clientX, y: e.clientY, on: !!e.target.closest('.px-dv'), v: x }; if (drag.on) { cancelAnimationFrame(raf); st.setPointerCapture(e.pointerId); } });
    st.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(dx) < 7) return; drag.on = true; cancelAnimationFrame(raf); try { st.setPointerCapture(e.pointerId); } catch (q) {} } touch(5000); var r = st.getBoundingClientRect(); st.classList.add('px-dr'); put(e.pointerType === 'mouse' || e.target === dv ? (e.clientX - r.left) / r.width * 100 : drag.v + dx / r.width * 100); });
    ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function () { if (drag && drag.on) { if (x < 6) sweep(0, 250); else if (x > 94) sweep(100, 250); } drag = null; st.classList.remove('px-dr'); }); });
    st.addEventListener('dragstart', function (e) { e.preventDefault(); });
    dv.addEventListener('keydown', function (e) { var k = e.key, v = k === 'ArrowLeft' || k === 'ArrowUp' ? x - 5 : k === 'ArrowRight' || k === 'ArrowDown' ? x + 5 : k === 'Home' ? 0 : k === 'End' ? 100 : null; if (v === null) return; e.preventDefault(); cancelAnimationFrame(raf); touch(5000); put(v); });
    sw.forEach(function (b) { b.onclick = function () { touch(3000); sweep(b.dataset.to === 'a' ? 0 : 100, 1100); }; });
    bs.forEach(function (b) { b.onclick = function () { beat(+b.dataset.i); touch(6000); }; });
    // the lines that join the pieces up
    function lines() {
      var r = st.getBoundingClientRect(); if (!r.width) return; var c = KEYS.map(function (k) { var o = $('.px-a .px-' + k, st), w = o.offsetWidth, h = o.offsetHeight; return { x: o.offsetLeft + w / 2, y: o.offsetTop + h / 2 }; });
      ln.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height); var s = '';
      for (var i = 0; i < 4; i++) { var a = c[i], b = c[i + 1], mx = (a.x + b.x) / 2, p = 'M' + a.x + ' ' + a.y + 'C' + mx + ' ' + a.y + ' ' + mx + ' ' + b.y + ' ' + b.x + ' ' + b.y; s += '<path class="l' + (i + 1) + '" pathLength="100" d="' + p + '"/><path class="px-cm l' + (i + 1) + '" pathLength="100" d="' + p + '"/>'; }
      ln.innerHTML = s;
    }
    put(100); beat(0); at = -1; lines(); if (window.ResizeObserver) new ResizeObserver(lines).observe(st);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { go(es[es.length - 1].isIntersecting && !d.hidden); }, { threshold: .35 }).observe(st); else go(true);
    d.addEventListener('visibilitychange', function () { if (d.hidden) go(false); else { var r = st.getBoundingClientRect(); if (r.top < innerHeight * .65 && r.bottom > innerHeight * .35) go(true); } });
    sec.film = { put: put, beat: beat, stop: function () { run = false; clearTimeout(tm); cancelAnimationFrame(raf); sec.classList.add('px-run'); } };
  }

  /* ---- the builder: each card shows its before, and changes when you pick it ---- */
  var CARD = { 'Website': 'web', 'CRM System': 'crm', 'Branding': 'brand', 'Social Media': 'social' };
  var GL = {
    'Paid Ads': '<svg viewBox="0 0 64 48"><circle cx="32" cy="24" r="20"/><circle cx="32" cy="24" r="12"/><circle class="f" cx="32" cy="24" r="4"/><path class="m1" d="M58 4 35 22M58 4v7M58 4h-7"/></svg>',
    'Email Marketing': '<svg viewBox="0 0 64 48"><path d="M10 14h44v28H10z"/><path class="m1" d="m10 14 22 16 22-16"/><circle class="f m2" cx="54" cy="13" r="6"/></svg>',
    'SEO Growth': '<svg viewBox="0 0 64 48"><path class="q" d="M10 9h44M10 24h44M10 39h44"/><path class="m1 k" d="M10 39h44"/></svg>',
    'Landing Pages': '<svg viewBox="0 0 64 48"><rect x="12" y="4" width="40" height="40" rx="5"/><path class="q" d="M20 14h24M20 21h16"/><rect class="f m1" x="20" y="29" width="24" height="8" rx="4"/></svg>',
    'Extra Automations': '<svg viewBox="0 0 64 48"><g class="m1"><circle cx="24" cy="26" r="10"/><path d="M24 11v5M24 36v5M9 26h5M34 26h5M13.400 15.400l3.500 3.500M31.100 33.100l3.500 3.500M34.600 15.400l-3.500 3.500M16.900 33.100l-3.500 3.500"/></g><g class="m2"><circle cx="47" cy="14" r="5"/><path d="M47 5.500v3.500M47 19v3.500M38.500 14H42M52 14h3.500"/></g></svg>'
  };
  function dress() {
    var host = $('[data-bp]'), cards = $$('[data-bp] .fn-bp-card'); if (!cards.length || host._px) return false; host._px = 1; host.classList.add('px-bp');
    var by = {};
    cards.forEach(function (c) {
      var n = $('.fn-bp-n', c).textContent.trim(), k = CARD[n]; by[n] = c;
      if (k) c.insertBefore(el('<div class="px-vz px-vz-' + k + ' p0 p1 p2 p3 p4" aria-hidden="true"><div class="px-ly px-b"><div class="px-o px-' + k + '">' + OB[k].b + '</div></div><div class="px-ly px-a"><div class="px-o px-' + k + '">' + OB[k].a + '</div></div><span class="px-tg"><u>Before</u><u>After</u></span></div>'), c.firstChild);
      else if (GL[n]) $('.fn-bp-top', c).appendChild(el('<span class="px-gl" aria-hidden="true">' + GL[n] + '</span>'));
    });
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('px-in', e.isIntersecting); if (e.isIntersecting) $$('img', e.target).forEach(function (m) { m.loading = 'eager'; }); }); }, { rootMargin: '300px 0px' }); $$('.px-vz', host).forEach(function (v) { io.observe(v); }); }
    // the two that open up (CRM and Social) share a row, so nothing leaves a hole
    if (by['Branding'] && by['CRM System']) by['CRM System'].parentNode.insertBefore(by['Branding'], by['CRM System']);
    join(host, by); return true;
  }

  /* ---- how the picks join up ---- */
  var NODE = [
    ['Found', ['Social Media', 'Paid Ads', 'SEO Growth'], '<path d="M11 18.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM16.500 16.500 21 21"/>'],
    ['Loved', ['Website', 'Landing Pages'], '<path d="M3 5h18v14H3zM3 9.500h18M6 7.200h.01M8.500 7.200h.01"/>'],
    ['Answered', ['CRM System', 'Extra Automations'], '<path d="M4 5h16v11H10l-5 4v-4H4zM8.500 10.500h7"/>'],
    ['Remembered', ['Branding'], '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>'],
    ['Back again', ['Email Marketing'], '<path d="M20 12a8 8 0 1 1-2.600-5.900M20 3v4.500h-4.500"/>']];
  var SAY = { '': 'Pick something above and watch it join up.', w: 'A site they\u2019ll love. Now, who\u2019s sending people to it?', c: 'Nobody gets forgotten. Now let\u2019s find you more of them.', b: 'You look the part. Now let\u2019s show people.', s: 'People will find you. Now give them somewhere to land.',
    wc: 'Every enquiry from your site lands straight in your system.', wb: 'A site that looks like you, and nobody else.', ws: 'They see you, they tap, they land somewhere lovely.', cb: 'Sharp on the outside. Organised on the inside.', cs: 'People find you, and every one of them gets a reply.', bs: 'They\u2019ll know it\u2019s you before they read the name.',
    wcb: 'All joined up. Social would bring more people to the door.', wcs: 'Found, loved, answered. That\u2019s the good stuff.', wbs: 'Looks great everywhere. A CRM would catch every enquiry it brings.', cbs: 'Nearly there. A website ties these together.', wcbs: 'The full Funnal. Everything talks to everything.' };
  function join(host, by) {
    var box = el('<div class="px-jn"><h2 class="fn-sh">Yours, joined up</h2><div class="px-jr">' + NODE.map(function (n, i) { return (i ? '<i class="px-wr"><u></u></i>' : '') + '<div class="px-nd"><span>' + ic(n[2], 1.800) + '</span><b>' + n[0] + '</b><small></small></div>'; }).join('') + '</div><p class="px-js" aria-live="polite"></p></div>');
    host.appendChild(box); var nd = $$('.px-nd', box), wr = $$('.px-wr', box), js = $('.px-js', box);
    function on(n) { return by[n] && by[n].classList.contains('fn-on'); }
    function draw() {
      var lit = NODE.map(function (n) { return n[1].filter(on); }), k = ['Website', 'CRM System', 'Branding', 'Social Media'].map(function (n, i) { return on(n) ? 'wcbs'[i] : ''; }).join(''), adds = Object.keys(GL).some(on);
      nd.forEach(function (e, i) { e.classList.toggle('on', !!lit[i].length); $('small', e).textContent = lit[i].length ? lit[i].join(' + ').replace(/ (Media|System|Marketing|Growth|Pages)/g, '').replace('Extra Automations', 'Automations') : ''; });
      wr.forEach(function (e, i) { e.classList.toggle('on', !!(lit[i].length && lit[i + 1].length)); });
      var t = !k && adds ? 'Nice extras. Pick a main piece to plug them into.' : SAY[k] || SAY['']; if (js.textContent === t) return; js.textContent = t; box.classList.toggle('px-full', k === 'wcbs');
      if (!still && js.animate) js.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    new MutationObserver(draw).observe(host, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); draw();
  }

  /* ---- what you get back ---- */
  var LOGO = '<svg viewBox="0 0 295 295" fill="currentColor" aria-hidden="true"><use href="#ic-logo"/></svg>';
  var BACK = [
    '<div class="px-bk px-bk1"><div class="px-vd"><p></p><div><i></i><i></i><i></i></div><span class="px-rg"></span><em>' + LOGO + '</em><u><s></s></u></div></div>',
    '<div class="px-bk px-bk2"><p>Can it take bookings too?</p><p>It can.</p><p>Could it make the tea?</p><p class="px-ty"><i></i><i></i><i></i></p></div>',
    '<div class="px-bk px-bk3"><p class="px-tb"><b>Pay in full</b><b>Monthly</b><span></span></p><div><section><i></i><i></i><i></i></section><section><i></i><i></i><i></i><em>' + OK + '</em></section><section><i></i><i></i><i></i></section></div></div>'];
  function back() { var c = $$('#next .fn-pcard'); if (c.length < 3) return; c.slice(0, 3).forEach(function (e, i) { if (!$('.px-bk', e)) e.insertBefore(el(BACK[i]), e.firstChild); }); $('#next').classList.add('px-nx'); }

  back();
  if (!dress() && builder) { var mo = new MutationObserver(function () { if (dress()) mo.disconnect(); }); mo.observe(builder, { childList: true, subtree: true }); }
})();
