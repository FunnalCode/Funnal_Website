/* Funnal: Packages page. Draws the whole builder: the before-and-after story, "help me decide", the services, how they join up, real examples, the free review and the summary.
   Must load BEFORE funnal.js, whose own simpler builder steps aside when it finds this one. funnal.js still checks and sends the form. Prefix px- */
(function () {
  'use strict';
  var d = document, me = d.currentScript, BASE = me ? me.src.replace(/[^/]*$/, '') : '', T = BASE + 'assets/tenon/';
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var el = function (h) { var t = d.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  var img = function (n) { return '<img src="' + T + n + '.webp" alt="" loading="lazy" decoding="async">'; };
  var ic = function (p, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var OK = ic('<path d="m5 12.500 4.500 4.500L19 7"/>', 3), DOWN = ic('<path d="M12 5v14M6 13l6 6 6-6"/>'), NEXT = ic('<path d="M5 12h14M13 6l6 6-6 6"/>'), PLUS = ic('<path d="M12 5v14M5 12h14"/>', 2.400), X = ic('<path d="M6 6l12 12M18 6 6 18"/>', 2.400), CHEV = ic('<path d="m6 9 6 6 6-6"/>', 2.200), CAL = ic('<path d="M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7"/>');
  var HEART = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200z"/></svg>';
  var MARK = '<svg class="px-mk" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M5 5h38v14H31v13H17V19H5z"/><path d="M5 22.500h8.500v13h21v-13H43V43H5z"/></svg>';
  var LOGO = '<svg viewBox="0 0 295 295" fill="currentColor" aria-hidden="true"><use href="#ic-logo"/></svg>';
  var TEN = '<span class="px-ten">' + MARK + 'Tenon</span>';
  function play(k) { try { window.__funnal && window.__funnal.play(k || 'tab'); } catch (e) {} }
  function go(n, block) { if (n) n.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: block || 'start' }); }
  function rise(n) { if (!still && n && n.animate) n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  function watch(n, fn, opt) { if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, opt || {}).observe(n); else fn(true); }

  /* ================= the same business, twice ================= */
  var mail = function (from, sub, t, c) { return '<p' + (c ? ' class="' + c + '"' : '') + '><b>' + from + '</b><span>' + sub + '</span><i>' + t + '</i></p>'; };
  var OB = {
    social: {
      b: '<div class="px-ph"><i><div class="px-ig"><p class="px-ig-t"><em>T</em><span><b>tenon_builders</b>312 followers</span></p><p class="px-ig-b">Building, joinery and property maintenance.<br>Call or email for a quote.</p><div class="px-ig-g"><span class="f1">' + img('gar') + '</span><span class="f2">Now<br>booking<br>for March</span><span class="f3">' + img('bath') + '</span><span class="f4">' + img('barn') + '</span><span class="f5">' + img('kl') + '</span><span class="f6">10% off<br>decking</span><span class="f7">' + img('side') + '</span><span class="f8">' + img('ext') + '</span><span class="f9">' + img('loft') + '</span></div></div></i></div>',
      a: '<div class="px-ph"><i><div class="px-rl">' + img('r1') + img('r2') + img('r3') + '<span class="px-rl-s"></span><p class="px-rl-t"><b>Day 1</b><b>Day 9</b><b>Day 21</b></p><div class="px-rl-r"><u>' + HEART + '</u><b>1,204</b></div><p class="px-rl-n">' + MARK + '<span><b>tenon</b>New kitchen, Honley</span></p><em class="px-fl">' + HEART + '</em><em class="px-fl">' + HEART + '</em><em class="px-fl">' + HEART + '</em></div></i></div>'
    },
    web: {
      b: '<div class="px-wn px-wn-b"><p class="px-ur"><i></i><i></i><i></i><span>Home | Tenon Builders and Joiners</span></p><div class="px-old"><p class="px-old-n"><b>Tenon Builders</b><span>Home</span><span>About Us</span><span>Services</span><span>Gallery</span><span>Contact</span></p><div class="px-old-h">' + img('side') + '<p>Quality Building &amp; Joinery</p><small>Serving the local area for over 30 years</small><u>LEARN MORE</u></div><div class="px-old-c"><p><i>' + ic('<path d="M4 11 12 4l8 7v9H4z"/>') + '</i><b>Extensions</b><s></s><s></s></p><p><i>' + ic('<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>') + '</i><b>Kitchens</b><s></s><s></s></p><p><i>' + ic('<path d="m14 6 4 4L8 20H4v-4z"/>') + '</i><b>Repairs</b><s></s><s></s></p></div></div></div>',
      a: '<div class="px-wn"><p class="px-ur"><i></i><i></i><i></i><span>Tenon. Builders and joiners</span></p><div class="px-new"><div class="px-pg"><div class="px-pg1">' + img('web') + '<p class="px-nv">' + TEN + '<span>Kitchens</span><span>Extensions</span><span>Joinery</span></p><p class="px-hd">Kitchens worth<br>staying in for.</p><p class="px-go"><span>Start a project</span></p></div><div class="px-pg2"><p>Recent work</p><div><span>' + img('kit') + '<b>Honley</b></span><span>' + img('kl') + '<b>Holmfirth</b></span><span>' + img('bath') + '<b>Marsden</b></span></div></div></div><div class="px-fm"><b>Tell us about the project</b><span>Sarah Mellor</span><span>New kitchen, Honley</span><em><u>Send</u><u>' + OK + 'Sent</u></em></div></div></div>'
    },
    crm: {
      b: '<div class="px-ds"><div class="px-ibx"><p class="px-ibx-h"><b>Inbox</b><i>38 unread</i></p>' + mail('Accounts', 'Your December statement', '16:20') + mail('Van insurance', 'Your renewal is due', '15:02') + mail('Dave', 'Re: Re: skip on Monday?', '14:48') + mail('Sarah Mellor', 'Kitchen', 'Thu', 'px-me2') + mail('Timber order', 'Delivery update', 'Thu') + '</div><div class="px-xl"><p><b>Jobs 2026 v3.xlsx</b></p><table><tr><td>Name</td><td>Job</td><td>Quote?</td></tr><tr><td>Patel</td><td>Loft</td><td>sent??</td></tr><tr><td>Harrison</td><td>Ext.</td><td>chase</td></tr></table></div><p class="px-nt">Ring Sarah<br>re kitchen</p></div>',
      a: '<div class="px-cr"><p class="px-cr-h">' + TEN + '<span>Jobs</span></p><div class="px-ls"><span>' + img('loft') + '<b>Dev Patel<small>Loft, Almondbury</small></b><em>Quoted</em></span><span>' + img('ext') + '<b>The Harrisons<small>Extension, Holmfirth</small></b><em>On site</em></span><span>' + img('barn') + '<b>Lane End Farm<small>Barn doors, Slaithwaite</small></b><em>Paid</em></span></div><div class="px-jb">' + img('kl') + '<p><b>Sarah Mellor</b><span>Kitchen, Honley</span></p><em class="px-st"><u>New</u><u>Replied</u><u>Booked</u></em></div><p class="px-bb"><small>Sent for you, 9:45pm</small>Hi Sarah, lovely to hear about your kitchen. When suits for a visit?</p><p class="px-bb px-me">Saturday at 10:30, please!</p><p class="px-vs"><i>' + CAL + '</i><span><b>Saturday, 10:30am</b>Site visit</span>' + OK + '</p></div>'
    },
    brand: {
      b: '<div class="px-bc"><svg viewBox="0 0 60 34" fill="none" aria-hidden="true"><path d="M4 24 30 6l26 18" stroke="#3f6ea5" stroke-width="4"/><path d="M6 30c16-6 32-6 48 0" stroke="#9aa7b4" stroke-width="3"/></svg><p class="px-bw">TENON</p><p class="px-bs">BUILDERS &amp; JOINERS</p></div>',
      a: '<div class="px-jk">' + img('jacket') + '<span></span></div>'
    },
    paid: {
      b: '<p class="px-tx"><b>Sarah Mellor</b>Thanks, but we\u2019ve found someone now.</p>',
      a: '<p class="px-pd"><i>' + CAL + '</i><span><b>New in your diary</b>Sarah Mellor, kitchen visit</span><em>Sat 10:30</em></p>'
    }
  };
  var KEYS = ['social', 'web', 'crm', 'brand', 'paid'];
  var obj = function (k, s) { return '<div class="px-o px-' + k + '">' + OB[k][s] + '</div>'; };
  var layer = function (s) { return KEYS.map(function (k) { return obj(k, s); }).join(''); };

  /* ================= the opening ================= */
  var hero = $('.fn-pg-hero'), host = $('[data-bp]'), builder = d.getElementById('builder'), form = $('.fn-ct-form'), cat = d.getElementById('ct-cat');
  if (!hero || !host || !builder || !form || !cat) return; // not this page, or it changed: leave the simple builder to funnal.js
  hero.classList.add('px-hero');
  var h1 = $('h1', hero); if (h1 && !$('em', h1)) h1.innerHTML = h1.textContent.replace(/(Working together\.?)$/, '<em>$1</em>');
  hero.appendChild(el('<div class="px-cta fn-fx-in"><a class="fn-cta" href="#builder">Build my package' + DOWN + '</a><a class="fn-cta fn-ghost" href="#experience">See how it works</a></div>'));
  hero.appendChild(el('<p class="px-mi">Free personal video review <i></i> No obligation</p>'));

  /* ================= the story ================= */
  var BEAT = [['9:41pm', 'Sarah scrolls past your last post.', 'Sarah finds a kitchen you\u2019ve just finished.'],
    ['9:43pm', 'She can\u2019t find a kitchen on your website.', 'She falls for your work.'],
    ['9:44pm', 'She sends a quick email and hopes.', 'She tells you all about her project.'],
    ['9:45pm', 'It waits in your inbox, unread.', 'She gets a personal reply. You\u2019re watching telly.'],
    ['10:02pm', 'She messages another company.', 'She books a visit.'],
    ['Next morning', 'You never knew you\u2019d lost her.', 'There\u2019s a new visit in your diary.']];
  var sec = el('<section class="fn-wrap fn-sec px-sec" id="experience" aria-labelledby="px-h"><h2 class="fn-sh" id="px-h">The Funnal experience <span>\u00B7 One enquiry, start to finish. Drag to compare.</span></h2>' +
    '<div class="px-fr"><div class="px-stage" data-at="5"><div class="px-ly px-b" aria-hidden="true">' + layer('b') + '</div><div class="px-ly px-a" aria-hidden="true"><svg class="px-ln"></svg>' + layer('a') + '</div>' +
    '<div class="px-dv" role="slider" tabindex="0" aria-label="Compare before and after Funnal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="92"><i>' + ic('<path d="M9 6l-5.500 6L9 18M15 6l5.500 6L15 18"/>', 2.200) + '</i></div>' +
    '<div class="px-end" aria-hidden="true"><p>Same business. Same customer.</p><p>A completely different outcome.</p></div>' +
    '<div class="px-sw" role="group" aria-label="Show"><button type="button" data-to="b" aria-pressed="false">Before</button><button type="button" data-to="a" aria-pressed="true">After Funnal</button><span></span></div></div>' +
    '<div class="px-cp"><p class="px-say"><small></small><b></b></p><div class="px-bt" role="group" aria-label="Jump to a moment">' + BEAT.map(function (b, i) { return '<button type="button" data-i="' + i + '"><i></i>' + b[0] + '</button>'; }).join('') + '</div></div></div>' +
    '<p class="px-ft">Tenon is a made-up business, here to show how it all fits together.</p></section>');
  hero.parentNode.insertBefore(sec, hero.nextSibling); film(sec);
  function film(sec) {
    var st = $('.px-stage', sec), dv = $('.px-dv', sec), say = $('.px-say', sec), bs = $$('.px-bt button', sec), sw = $$('.px-sw button', sec), ln = $('.px-ln', sec), N = BEAT.length;
    var x = 8, at = N - 1, tm = 0, run = false, begun = false, hold = 0, raf = 0, side = '';
    function words() {
      var after = x < 50, k = (after ? 'a' : 'b') + at; if (say._k === k) return; say._k = k;
      if (at === N) { say.firstChild.textContent = 'Same business. Same customer.'; say.lastChild.textContent = 'A completely different outcome.'; }
      else { say.firstChild.textContent = BEAT[at][0]; say.lastChild.textContent = BEAT[at][after ? 2 : 1]; }
      rise(say);
    }
    function put(v) {
      x = Math.max(0, Math.min(100, v)); st.style.setProperty('--x', x + '%'); var s = x < 50 ? 'a' : 'b';
      dv.setAttribute('aria-valuenow', Math.round(100 - x)); dv.setAttribute('aria-valuetext', x > 95 ? 'Before Funnal' : x < 5 ? 'After Funnal' : Math.round(100 - x) + '% after');
      if (s !== side) { side = s; st.classList.toggle('px-is-a', s === 'a'); sw.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.to === s ? 'true' : 'false'); }); words(); }
    }
    function sweep(to, ms, then) {
      cancelAnimationFrame(raf); var from = x, t0 = 0; if (still) { put(to); then && then(); return; }
      raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / ms), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; put(from + (to - from) * e); if (p < 1) raf = requestAnimationFrame(f); else then && then(); });
    }
    function beat(i) {
      if (i < at) { st.classList.add('px-cut'); }
      at = i; st.setAttribute('data-at', i); for (var n = 0; n < N; n++) st.classList.toggle('p' + n, n <= i); st.classList.toggle('px-fin', i === N);
      void st.offsetWidth; st.classList.remove('px-cut'); bs.forEach(function (b, n) { b.classList.toggle('on', n === i); b.classList.toggle('was', n < i); b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); }); words();
    }
    function next() { clearTimeout(tm); if (!run) return; tm = setTimeout(function () { if (Date.now() < hold) { next(); return; } beat((at + 1) % (x < 50 ? N + 1 : N)); next(); }, 3500); }
    function run_(v) { if (v === run) return; run = v; sec.classList.toggle('px-run', v); if (!v) { clearTimeout(tm); return; }
      if (still) return; if (begun) { next(); return; } begun = true;
      // open on the finished picture, peek at the before, then tell the story
      tm = setTimeout(function () { sweep(46, 1100, function () { tm = setTimeout(function () { sweep(8, 1100, function () { beat(0); next(); }); }, 700); }); }, 1100); }
    function touch(ms) { hold = Date.now() + ms; if (!still) { begun = true; clearTimeout(tm); next(); } }
    // drag anywhere on the picture; up and down still scrolls the page
    var drag = null;
    st.addEventListener('pointerdown', function (e) { if (e.target.closest('button') || (e.button && e.pointerType === 'mouse')) return; drag = { x: e.clientX, on: !!e.target.closest('.px-dv'), v: x }; if (drag.on) { cancelAnimationFrame(raf); touch(5000); st.setPointerCapture(e.pointerId); } });
    st.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(dx) < 7) return; drag.on = true; cancelAnimationFrame(raf); drag.v = x; try { st.setPointerCapture(e.pointerId); } catch (q) {} } touch(5000); var r = st.getBoundingClientRect(); st.classList.add('px-dr'); if (at === N) beat(N - 1); put(e.pointerType === 'mouse' ? (e.clientX - r.left) / r.width * 100 : drag.v + dx / r.width * 100); });
    ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function () { if (drag && drag.on) { if (x < 6) sweep(0, 250); else if (x > 94) sweep(100, 250); } drag = null; st.classList.remove('px-dr'); }); });
    st.addEventListener('dragstart', function (e) { e.preventDefault(); });
    dv.addEventListener('keydown', function (e) { var k = e.key, v = k === 'ArrowLeft' || k === 'ArrowUp' ? x - 5 : k === 'ArrowRight' || k === 'ArrowDown' ? x + 5 : k === 'Home' ? 0 : k === 'End' ? 100 : null; if (v === null) return; e.preventDefault(); cancelAnimationFrame(raf); touch(5000); put(v); });
    sw.forEach(function (b) { b.onclick = function () { play(); if (at === N) beat(N - 1); touch(3000); sweep(b.dataset.to === 'a' ? 0 : 100, 1000); }; });
    bs.forEach(function (b) { b.onclick = function () { play(); cancelAnimationFrame(raf); beat(+b.dataset.i); touch(6000); }; });
    function lines() {
      var r = st.getBoundingClientRect(); if (!r.width) return; var c = {}; KEYS.forEach(function (k) { var o = $('.px-a .px-' + k, st); c[k] = { x: o.offsetLeft + o.offsetWidth / 2, y: o.offsetTop + o.offsetHeight / 2 }; });
      ln.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
      ln.innerHTML = [['social', 'web', 1], ['web', 'crm', 3], ['crm', 'paid', 5]].map(function (q) { var a = c[q[0]], b = c[q[1]], mx = (a.x + b.x) / 2, p = 'M' + a.x + ' ' + a.y + 'C' + mx + ' ' + a.y + ' ' + mx + ' ' + b.y + ' ' + b.x + ' ' + b.y; return '<path class="l' + q[2] + '" pathLength="100" d="' + p + '"/><path class="px-cm l' + q[2] + '" pathLength="100" d="' + p + '"/>'; }).join('');
    }
    at = N; beat(N - 1); put(8); lines(); if (window.ResizeObserver) new ResizeObserver(lines).observe(st);
    watch(st, function (v) { run_(v && !d.hidden); }, { threshold: .35 });
    d.addEventListener('visibilitychange', function () { if (d.hidden) run_(false); else { var r = st.getBoundingClientRect(); if (r.top < innerHeight * .65 && r.bottom > innerHeight * .35) run_(true); } });
    sec.film = { put: put, beat: beat, stop: function () { run = false; begun = true; clearTimeout(tm); cancelAnimationFrame(raf); sec.classList.add('px-run'); } };
  }

  /* ================= what can be picked ================= */
  var PI = {Instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077', Facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z', LinkedIn: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z', TikTok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z', Pinterest: 'M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z'};
  var PLAT = ['Instagram', 'Facebook', 'LinkedIn', 'TikTok', 'Pinterest'];
  var MAIN = [
    { k: 'web', ob: 'web', n: 'Website', t: 'Designed around how your customers find you, look around and get in touch.', price: '\u00A399 a month care plan', inc: ['A custom design, not a theme', 'Works beautifully on every phone', 'The SEO basics, done for you', 'Care plan: \u00A399 a month, 12 months minimum. Webflow hosting is paid to them.', 'After 12 months, it\u2019s all yours'] },
    { k: 'crm', ob: 'crm', n: 'CRM System', t: 'Enquiries, follow-ups, quotes and bookings, all in one connected system.', price: 'Quoted individually', demo: 1, inc: ['Every enquiry saved the moment it arrives', 'An instant, personal reply', 'Reminders, so nobody is forgotten', 'Works on your phone', 'After 12 months, it\u2019s all yours'],
      ol: 'Which level suits you?', o: [
        { n: 'Starter CRM', s: 'The essentials, ready quickly.', l: ['Website enquiries land as leads', 'A simple pipeline', 'Notes and reminders', 'Instant replies'] },
        { n: 'Bespoke Advanced CRM', s: 'Built around exactly how you work.', l: ['Everything in Starter', 'Quotes from your own price list', 'Bookings, calendars and team logins', 'A live dashboard, and your data moved across'] }] },
    { k: 'brand', ob: 'brand', n: 'Branding', t: 'A look that\u2019s unmistakably yours, from your logo to your van.', price: 'Quoted individually', inc: ['Logo, colours and fonts', 'A brand board that keeps it consistent', 'Templates you can use yourself', 'All yours once it\u2019s finished'] },
    { k: 'social', ob: 'social', n: 'Social Media', t: 'Content planned, made and posted for you. You approve every post first.', price: 'From \u00A3399 a month', inc: ['A calendar where you approve every post', 'Captions and hashtags written for you', 'Planned in four-week blocks', 'Three months minimum'],
      ol: 'Which plan suits you?', foot: 'Billed monthly, with a three-month minimum. Content is planned in four-week blocks.', o: [
        { n: 'Starter', p: 399, m: [12, 4, 2] }, { n: 'Growth', p: 649, m: [16, 8, 3], rec: 1 }, { n: 'Premium', p: 999, m: ['20+', '12+', 5] }] }];
  var GL = {
    ads: '<svg viewBox="0 0 64 48"><circle cx="32" cy="24" r="20"/><circle cx="32" cy="24" r="12"/><circle class="f" cx="32" cy="24" r="4"/><path class="m1" d="M58 4 35 22M58 4v7M58 4h-7"/></svg>',
    email: '<svg viewBox="0 0 64 48"><path d="M10 14h44v28H10z"/><path class="m1" d="m10 14 22 16 22-16"/><circle class="f m2" cx="54" cy="13" r="6"/></svg>',
    seo: '<svg viewBox="0 0 64 48"><path class="q" d="M10 9h44M10 24h44M10 39h44"/><path class="k" d="M10 39h44"/></svg>',
    land: '<svg viewBox="0 0 64 48"><rect x="12" y="4" width="40" height="40" rx="5"/><path class="q" d="M20 14h24M20 21h16"/><rect class="f m1" x="20" y="29" width="24" height="8" rx="4"/></svg>',
    auto: '<svg viewBox="0 0 64 48"><g class="t1"><circle cx="24" cy="26" r="10"/><path d="M24 11v5M24 36v5M9 26h5M34 26h5M13.400 15.400l3.500 3.500M31.100 33.100l3.500 3.500M34.600 15.400l-3.500 3.500M16.900 33.100l-3.500 3.500"/></g><g class="t2"><circle cx="47" cy="14" r="5"/><path d="M47 5.500v3.500M47 19v3.500M38.500 14H42M52 14h3.500"/></g></svg>',
    integ: '<svg viewBox="0 0 64 48"><rect x="6" y="14" width="20" height="20" rx="6"/><rect x="38" y="14" width="20" height="20" rx="6"/><path class="m1" d="M26 24h12"/><circle class="f m2" cx="32" cy="24" r="4"/></svg>'
  };
  var ADD = [
    { k: 'ads', n: 'Paid Advertising', t: 'Reach more of the right people with targeted Google and Meta campaigns.' },
    { k: 'email', n: 'Email Marketing', t: 'Turn past customers into repeat ones, with emails worth opening.' },
    { k: 'seo', n: 'SEO Growth', t: 'Climb the search results, month by month, and bring in better visitors.' },
    { k: 'land', n: 'Landing Pages', t: 'One focused page for a campaign, service or offer, designed to convert.' },
    { k: 'auto', n: 'Additional Automations', t: 'Hand over the repetitive jobs, from chasing quotes to asking for reviews.' },
    { k: 'integ', n: 'Bespoke Integrations', t: 'Connect the software you already use, so nothing gets typed twice.' }];
  var S = { on: {}, opt: {}, goals: [], start: '' }, SUBS = [], find = function (k) { return MAIN.concat(ADD).filter(function (m) { return m.k === k; })[0]; };
  function emit() { SUBS.forEach(function (f) { f(); }); }
  function pick(k, v) { S.on[k] = v == null ? !S.on[k] : v; if (!S.on[k]) S.opt[k] = ''; emit(); }
  function setAll(on, opt) { S.on = {}; S.opt = {}; on.forEach(function (k) { S.on[k] = true; }); Object.keys(opt || {}).forEach(function (k) { S.opt[k] = opt[k]; }); emit(); }
  function list() { return MAIN.concat(ADD).filter(function (m) { return S.on[m.k]; }); }
  function label(m) { return m.n + (S.opt[m.k] ? ' (' + S.opt[m.k] + ')' : ''); }
  function shortName(m) { return m.k === 'crm' && S.opt.crm ? S.opt.crm : m.k === 'social' && S.opt.social ? 'Social Media, ' + S.opt.social : m.n; }
  function priceOf(m) { if (m.k === 'web') return '\u00A399 a month care plan, build quoted'; if (m.k === 'social') { var o = m.o.filter(function (q) { return q.n === S.opt.social; })[0]; return o ? '\u00A3' + o.p + ' a month' : 'From \u00A3399 a month'; } return 'Quoted individually'; }

  host.textContent = '';
  host.classList.add('px-bp');
  /* ---- choose for yourself, or get a hand ---- */
  host.appendChild(el('<div class="px-mode"><h2 class="px-big">Build your package</h2><div class="px-sg" role="group" aria-label="How would you like to choose?"><button type="button" aria-pressed="true">I know what I need</button><button type="button" aria-pressed="false">Help me decide</button><span></span></div></div>'));
  var quiz = el('<div class="px-qz" hidden></div>'); host.appendChild(quiz);

  /* ---- the four services ---- */
  var g1 = el('<div class="px-g1"></div>'); host.appendChild(g1);
  MAIN.forEach(function (m, i) {
    var c = el('<div class="px-card" data-k="' + m.k + '"><div class="px-vz px-vz-' + m.ob + ' p0 p1 p2 p3 p4 p5" aria-hidden="true"><div class="px-ly px-a">' + obj(m.ob, 'a') + '</div><div class="px-ly px-b">' + obj(m.ob, 'b') + '</div></div>' +
      '<button type="button" class="px-tg" aria-pressed="false"><span>See before</span></button>' +
      '<div class="px-cb"><button type="button" class="px-pick" aria-pressed="false"><i>' + OK + '</i><b>' + m.n + '</b></button><p>' + m.t + '</p><div class="px-cf"><span>' + m.price + '</span>' + (m.demo ? '<a href="/crm-systems-demo">Try a demo</a>' : '') + '<button type="button" class="px-more" aria-expanded="false">What\u2019s included' + CHEV + '</button></div><div class="px-inc"><ul>' + m.inc.map(function (t) { return '<li>' + OK + '<span>' + t + '</span></li>'; }).join('') + '</ul></div></div></div>');
    g1.appendChild(c);
    var tg = $('.px-tg', c), more = $('.px-more', c), pk = $('.px-pick', c);
    pk.onclick = function () { play(); pick(m.k); };
    tg.onclick = function () { play(); var v = !c.classList.contains('px-bf'); c.classList.toggle('px-bf', v); tg.setAttribute('aria-pressed', v ? 'true' : 'false'); tg.firstChild.textContent = v ? 'See after' : 'See before'; };
    more.onclick = function () { play(); var v = !c.classList.contains('px-op'), mate = innerWidth > 719 ? { web: 'crm', crm: 'web', brand: 'social', social: 'brand' }[m.k] : ''; [m.k, mate].forEach(function (k) { var q = k && $('[data-k=' + k + ']', g1); if (!q) return; q.classList.toggle('px-op', v); $('.px-more', q).setAttribute('aria-expanded', v ? 'true' : 'false'); }); };
    watch($('.px-vz', c), function (v) { c.classList.toggle('px-in', v); if (v) $$('.px-vz img', c).forEach(function (q) { q.loading = 'eager'; }); }, { rootMargin: '300px 0px' });
    SUBS.push(function () { c.classList.toggle('on', !!S.on[m.k]); pk.setAttribute('aria-pressed', S.on[m.k] ? 'true' : 'false'); });
    if (!m.o) return;
    var o = el('<div class="px-ops px-ops-' + m.k + '" hidden><p class="px-ol">' + m.ol + '</p><div class="px-or" role="radiogroup" aria-label="' + m.ol + '">' + m.o.map(function (q) {
      return '<button type="button" role="radio" aria-checked="false" class="px-opt">' + (q.rec ? '<em>Recommended</em>' : '') + '<i class="px-rd">' + OK + '</i><b>' + q.n + '</b>' + (q.p ? '<strong>\u00A3' + q.p + '<small> a month</small></strong><span class="px-pl" role="img" aria-label="' + PLAT.slice(0, q.m[2]).join(', ') + '">' + PLAT.slice(0, q.m[2]).map(function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + PI[n] + '"/></svg>'; }).join('') + '</span><span class="px-nm"><u><b>' + q.m[0] + '</b> posts</u><u><b>' + q.m[1] + '</b> reels</u><u><b>' + q.m[2] + '</b> platforms</u></span>' : '<span>' + q.s + '</span><span class="px-li">' + q.l.map(function (t) { return '<u>' + OK + t + '</u>'; }).join('') + '</span>') + '</button>';
    }).join('') + '</div>' + (m.foot ? '<p class="px-of">' + m.foot + '</p>' : '') + '</div>');
    g1.appendChild(o);
    $$('.px-opt', o).forEach(function (b, n) { b.onclick = function () { play(); S.opt[m.k] = S.opt[m.k] === m.o[n].n ? '' : m.o[n].n; emit(); }; });
    SUBS.push(function () { var v = !!S.on[m.k]; if (o.hidden === v) { o.hidden = !v; if (v) rise(o); } $$('.px-opt', o).forEach(function (b, n) { var q = S.opt[m.k] === m.o[n].n; b.classList.toggle('on', q); b.setAttribute('aria-checked', q ? 'true' : 'false'); }); });
  });
  // rows of two on a computer: both cards, then whichever options are open
  ['web', 'crm', 'brand', 'social'].forEach(function (k, i) { $('[data-k=' + k + ']', g1).style.order = i < 2 ? 1 : 3; }); $('.px-ops-crm', g1).style.order = 2; $('.px-ops-social', g1).style.order = 4;

  /* ---- the extras ---- */
  host.appendChild(el('<h2 class="fn-sh px-h2">Anything to add?</h2>'));
  var g2 = el('<div class="px-g2 fn-bp-grid"></div>'); host.appendChild(g2); // fn-bp-grid tells funnal.js the builder is already here
  ADD.forEach(function (a) { var b = el('<button type="button" class="px-add" data-k="' + a.k + '" aria-pressed="false"><span class="px-at"><i class="px-rd">' + OK + '</i><b>' + a.n + '</b><span class="px-gl" aria-hidden="true">' + GL[a.k] + '</span></span><span class="px-ap">' + a.t + '</span></button>'); b.onclick = function () { play(); pick(a.k); }; g2.appendChild(b); SUBS.push(function () { b.classList.toggle('on', !!S.on[a.k]); b.setAttribute('aria-pressed', S.on[a.k] ? 'true' : 'false'); }); });

  /* ================= help me decide ================= */
  var Q = { step: 0, a: {} };
  var ASK = [
    { k: 'g', q: 'What would you like to improve?', s: 'Pick as many as you like.', many: 1, o: [['more', 'Get more enquiries'], ['conv', 'Turn more enquiries into customers'], ['admin', 'Spend less time on admin'], ['look', 'Improve how my business looks'], ['back', 'Bring customers back'], ['all', 'All of the above']] },
    { k: 'site', q: 'How\u2019s your website?', o: [['none', 'I don\u2019t have one'], ['old', 'It needs some love'], ['ok', 'I\u2019m happy with it']] },
    { k: 'track', q: 'Where do enquiries go today?', o: [['inbox', 'My inbox, or my head'], ['sheet', 'A spreadsheet'], ['sys', 'A system we already use']], when: function (h) { return h('conv') || h('admin') || h('more'); } },
    { k: 'soc', q: 'And your social media?', o: [['never', 'I never get round to it'], ['some', 'I post when I can'], ['ok', 'It\u2019s in good shape']], when: function (h) { return h('more') || h('look'); } }];
  var has = function (k) { var g = Q.a.g || []; return g.indexOf(k) > -1 || g.indexOf('all') > -1; };
  function steps() { return ASK.filter(function (a) { return !a.when || a.when(has); }); }
  function advise() {
    var a = Q.a, on = [], opt = {}, why = [], add = function (k, t) { if (on.indexOf(k) < 0) { on.push(k); why.push([k, t]); } };
    if (a.site !== 'ok') add('web', a.site === 'none' ? 'Somewhere for people to land, look around and get in touch.' : 'A site that matches the quality of your work, and makes it easy to ask.');
    if ((has('conv') || has('admin') || (has('more') && a.track === 'inbox')) && a.track !== 'sys') { opt.crm = has('admin') ? 'Bespoke Advanced CRM' : 'Starter CRM'; add('crm', has('admin') ? 'Enquiries, quotes and bookings in one place, built around how you work.' : 'Every enquiry saved, answered straight away and followed up on time.'); }
    if (a.track === 'sys' && (has('admin') || has('conv'))) { add('integ', 'Your current system stays. We connect it to everything else.'); if (has('admin')) add('auto', 'The repetitive jobs around it, done for you.'); }
    if (has('look')) add('brand', 'One look, everywhere, so people remember you.');
    if ((has('more') || has('look')) && a.soc && a.soc !== 'ok') { opt.social = (a.g || []).indexOf('all') > -1 ? 'Growth' : 'Starter'; add('social', a.soc === 'never' ? 'Regular posts, planned and made for you. You just approve them.' : 'A steady plan, so posting stops being a last-minute job.'); }
    if (has('more') && a.site === 'ok') add('seo', 'Your site\u2019s ready. This brings more of the right people to it.');
    if (has('back')) add('email', 'A friendly nudge brings past customers back.');
    if (!on.length) add('web', 'The best place to start. Everything else plugs into it.');
    var g = a.g || [], line = g.indexOf('all') > -1 ? 'You\u2019re ready for the lot. We\u2019d build it in stages, starting with the pieces that earn their keep first.' :
      a.track === 'inbox' && (has('conv') || has('admin')) ? 'Enquiries are coming in, but keeping on top of them is down to you and your memory.' : a.track === 'sheet' && (has('conv') || has('admin')) ? 'Your spreadsheet has done well to get you this far. It can\u2019t reply to people, though.' :
      has('conv') ? 'The interest is there. Now it needs a quick, reliable follow-up.' : has('admin') ? 'Too much of your week is going on jobs a system could do.' : has('more') ? 'You do good work. More people need to see it.' : has('look') ? 'Your business has outgrown the way it looks.' : 'You\u2019ve already got happy customers. Let\u2019s stay in touch with them.';
    return { on: on, opt: opt, why: why, line: line };
  }
  function drawQuiz() {
    var st = steps(), done = Q.step >= st.length, h = '<div class="px-qp" aria-hidden="true">' + st.map(function (_, i) { return '<i' + (i <= Q.step ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
    if (!done) {
      var a = st[Q.step], cur = Q.a[a.k];
      h += '<h3 tabindex="-1">' + a.q + '</h3>' + (a.s ? '<p>' + a.s + '</p>' : '') + '<div class="px-qo">' + a.o.map(function (o) { var v = a.many ? (cur || []).indexOf(o[0]) > -1 : cur === o[0]; return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + v + '"><i class="px-rd">' + OK + '</i>' + o[1] + '</button>'; }).join('') + '</div><div class="px-qn">' + (Q.step ? '<button type="button" class="px-lk" data-b>Back</button>' : '<span></span>') + (a.many ? '<button type="button" class="fn-cta" data-n' + ((cur || []).length ? '' : ' disabled') + '>Next' + NEXT + '</button>' : '') + '</div>';
    } else {
      var r = advise(); Q.r = r;
      h += '<h3 tabindex="-1">We\u2019d start here.</h3><p>' + r.line + '</p><ul class="px-qr">' + r.why.map(function (w) { var m = find(w[0]); return '<li><i class="px-rd">' + OK + '</i><span><b>' + (r.opt[w[0]] && w[0] === 'crm' ? r.opt.crm : m.n + (r.opt[w[0]] ? ', ' + r.opt[w[0]] : '')) + '</b>' + w[1] + '</span></li>'; }).join('') + '</ul><div class="px-qn"><button type="button" class="px-lk" data-r>Start again</button><span class="px-qb"><button type="button" class="fn-cta fn-ghost" data-c>Customise it</button><button type="button" class="fn-cta" data-u>Use this package' + NEXT + '</button></span></div>';
    }
    quiz.innerHTML = '<div class="px-qi">' + h + '</div>'; rise(quiz.firstChild);
    $$('[data-v]', quiz).forEach(function (b) { b.onclick = function () {
      play(); var a = st[Q.step], v = b.dataset.v;
      if (a.many) { var c = Q.a[a.k] || (Q.a[a.k] = []), i = c.indexOf(v); if (i > -1) c.splice(i, 1); else { if (v === 'all') c.length = 0; else if (c.indexOf('all') > -1) c.splice(c.indexOf('all'), 1); c.push(v); } $$('[data-v]', quiz).forEach(function (q) { q.setAttribute('aria-pressed', c.indexOf(q.dataset.v) > -1 ? 'true' : 'false'); }); $('[data-n]', quiz).disabled = !c.length; }
      else { Q.a[a.k] = v; b.setAttribute('aria-pressed', 'true'); setTimeout(function () { step(1); }, still ? 0 : 220); } }; });
    var on = function (s, f) { var n = $(s, quiz); if (n) n.onclick = function () { play(); f(); }; };
    on('[data-n]', function () { step(1); }); on('[data-b]', function () { step(-1); }); on('[data-r]', function () { Q.step = 0; Q.a = {}; drawQuiz(); focusQ(); });
    var use = function (to) { S.goals = (Q.a.g || []).map(function (g) { return ASK[0].o.filter(function (o) { return o[0] === g; })[0][1]; }); setAll(Q.r.on, Q.r.opt); mode(0); go(to); };
    on('[data-u]', function () { use(join); }); on('[data-c]', function () { use(g1); });
  }
  function focusQ() { var t = $('h3', quiz); if (t) t.focus({ preventScroll: true }); }
  function step(n) { Q.step = Math.max(0, Q.step + n); drawQuiz(); focusQ(); }
  var sg = $$('.px-sg button', host);
  function mode(i) { sg.forEach(function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); }); $('.px-sg', host).classList.toggle('two', i === 1); quiz.hidden = i !== 1; host.classList.toggle('px-quiz', i === 1); if (i === 1) drawQuiz(); }
  sg.forEach(function (b, i) { b.onclick = function () { play(); if (i === 1 && Q.step >= steps().length) { Q.step = 0; Q.a = {}; } mode(i); }; });

  /* ================= how it works together ================= */
  var note = function (i, t, s, e) { return '<p class="px-pd px-nv2"><i>' + i + '</i><span><b>' + t + '</b>' + s + '</span>' + (e ? '<em>' + e + '</em>' : '') + '</p>'; };
  var BELL = ic('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'), MAILI = ic('<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>'), STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/></svg>';
  var VIEW = {
    reel: function () { return '<div class="px-o px-social">' + OB.social.a + '</div>'; },
    search: function (ad) { return '<div class="px-o px-srch"><div><p class="px-sq">' + ic('<path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5"/>') + 'kitchen fitter near me</p><div class="px-s1">' + (ad ? '<small>Sponsored</small>' : '') + '<b>' + MARK + 'Tenon. Kitchens worth staying in for</b><span>Handmade in Holmfirth. See our latest kitchens and start your project.</span></div><s></s><s></s><s></s><s></s></div></div>'; },
    site: function () { return '<div class="px-o px-web">' + OB.web.a + '</div>'; },
    inbox: function () { return '<div class="px-o px-paid">' + note(MAILI, 'New enquiry', 'Sarah Mellor, new kitchen', 'Now') + '</div>'; },
    crm: function () { return '<div class="px-o px-crm">' + OB.crm.a + '</div>'; },
    remind: function () { return '<div class="px-o px-paid">' + note(BELL, 'Time to follow up', 'Sarah Mellor, kitchen in Honley', 'Today') + '</div>'; },
    quote: function () { return '<div class="px-o px-qt"><div><p>' + TEN + '<span>Quote for Sarah Mellor</span></p>' + img('kit') + '<u><b>Oak kitchen and island</b><i></i></u><u><b>Worktops and fitting</b><i></i></u><u><b>Tiling</b><i></i></u><em>' + OK + 'Accepted. Booking confirmed.</em></div></div>'; },
    mail: function () { return '<div class="px-o px-ml2"><div><p><b>Tenon</b><span>Time for a pantry to match, Sarah?</span></p>' + img('kl') + '<u>See ideas</u></div></div>'; },
    review: function () { return '<div class="px-o px-paid"><p class="px-pd px-rv"><span><b>How did we do, Sarah?</b><i>' + STAR + STAR + STAR + STAR + STAR + '</i></span></p></div>'; }
  };
  function phases(s) {
    var o = function (k) { return !!s.on[k]; }, adv = s.opt.crm === 'Bespoke Advanced CRM', crm = o('crm') ? (s.opt.crm || 'CRM System') : '', by = function (a) { return a.filter(o).map(function (k) { return k === 'crm' ? crm : find(k).n; }); };
    var P = [
      { n: 'Discovery', i: '<path d="M11 18.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM16.500 16.500 21 21"/>', by: by(['social', 'ads', 'seo']), t: 'They find you', s: o('social') ? 'Your latest post stops them mid-scroll.' : o('ads') ? 'Your ad reaches people who are already looking.' : 'You come up when they search.', v: o('social') ? 'reel' : 'search', ad: !o('social') && o('ads'), gap: 'Right now, you\u2019re relying on people already knowing you.', fix: 'social' },
      { n: 'Engagement', i: '<path d="M3 5h18v14H3zM3 9.500h18M6 7.200h.01M8.500 7.200h.01"/>', by: by(['web', 'land']), t: 'They like what they see', s: o('web') ? 'Your website shows your best work and makes it easy to ask.' : 'One page, built around one offer, with a clear next step.', v: 'site', gap: 'They\u2019ll want somewhere to look around.', fix: 'web' },
      { n: 'Enquiry', i: '<path d="M4 5h16v11H10l-5 4v-4H4zM8.500 10.500h7"/>', by: by(['crm']), t: 'They get in touch', s: adv ? 'Their record is created, a personal reply goes out and you have all you need to quote.' : 'Their details are saved and a personal reply goes straight out.', v: 'crm', gap: 'Enquiries still wait for you to spot them.', fix: 'crm' },
      { n: 'Conversion', i: '<path d="M6 3h9l4 4v14H6zM9 13l2.500 2.500L16 11"/>', by: by(['crm', 'auto']), t: 'They say yes', s: adv ? 'You send a quote from your own price list. If they go quiet, it follows up for you.' : crm ? 'You get a nudge at the right moment, so nobody goes cold.' : 'Follow-ups go out by themselves, so nobody goes cold.', v: adv ? 'quote' : 'remind', gap: 'Following up is still down to your memory.', fix: 'crm' },
      { n: 'Retention', i: '<path d="M20 12a8 8 0 1 1-2.600-5.900M20 3v4.500h-4.500"/>', by: by(['email', 'auto']), t: 'They come back', s: o('email') ? 'The right email, months later, brings them back.' : 'When the job\u2019s done, a review request goes out by itself.', v: o('email') ? 'mail' : 'review', gap: 'Happy customers won\u2019t hear from you again.', fix: 'email' }];
    if (!P[0].by.length && o('web')) { P[0].by = ['Website']; P[0].s = 'Your website launches with the SEO basics in place, so people can find it.'; }
    if (!P[2].by.length && (o('web') || o('land'))) { P[2].by = [o('web') ? 'Website' : 'Landing Pages']; P[2].s = 'Their message lands in your inbox, ready for you to answer.'; P[2].v = 'inbox'; P[2].tip = 'crm'; }
    return P;
  }
  var SAY = { w: 'A site they\u2019ll love. Now, who\u2019s sending people to it?', c: 'Nobody gets forgotten. Now let\u2019s find you more of them.', b: 'You look the part. Now let\u2019s show people.', s: 'People will find you. Now give them somewhere to land.', wc: 'Every enquiry from your site lands straight in your system.', wb: 'A site that looks like you, and nobody else.', ws: 'They see you, they tap, they land somewhere lovely.', cb: 'Sharp on the outside. Organised on the inside.', cs: 'People find you, and every one of them gets a reply.', bs: 'They\u2019ll know it\u2019s you before they read the name.', wcb: 'All joined up. Social would bring more people to the door.', wcs: 'Found, answered, booked. That\u2019s the good stuff.', wbs: 'Looks great everywhere. A CRM would catch every enquiry it brings.', cbs: 'Nearly there. A website ties these together.', wcbs: 'The full Funnal. Everything talks to everything.' };
  var join = el('<section class="px-jn" aria-labelledby="px-jh"><div class="px-jh"><h2 id="px-jh">How your package works together</h2><p></p></div><div class="px-jr" role="group" aria-label="Your customer\u2019s journey"></div><div class="px-jb2"><i></i><span>Branding runs through all of it</span><i></i></div><div class="px-jp"><div class="px-jt" aria-live="polite"></div><div class="px-jv p0 p1 p2 p3 p4 p5" aria-hidden="true"></div></div></section>');
  host.appendChild(join);
  (function () {
    var row = $('.px-jr', join), txt = $('.px-jt', join), vw = $('.px-jv', join), sub = $('.px-jh p', join), at = 0, P = [], demo = false, tm = 0, run = false, hold = 0, sig = '';
    var DEMO = { on: { web: 1, crm: 1, brand: 1, social: 1, email: 1, auto: 1 }, opt: { crm: 'Bespoke Advanced CRM' } };
    for (var i = 0; i < 5; i++) row.appendChild(el((i ? '<i class="px-wr"><u></u></i>' : '') ? '<span class="px-ws"><i class="px-wr"><u></u></i></span>' : '<span hidden></span>')), row.appendChild(el('<button type="button" class="px-nd"><span></span><b></b></button>'));
    var nd = $$('.px-nd', row), wr = $$('.px-wr', row);
    function draw() {
      var any = list().length > 0; if (any) demo = false; var s = any ? S : demo ? DEMO : { on: {}, opt: {} }; P = phases(s);
      var k = ['web', 'crm', 'brand', 'social'].map(function (q, i) { return s.on[q] ? 'wcbs'[i] : ''; }).join('');
      sub.textContent = demo ? 'An example: everything, working together.' : any ? SAY[k] || 'Nice extras. Pick a main service to plug them into.' : 'Pick a service above and watch your customer\u2019s journey build.';
      nd.forEach(function (b, i) { b.firstChild.innerHTML = ic(P[i].i, 1.800); b.lastChild.textContent = P[i].n; b.classList.toggle('lit', P[i].by.length > 0); });
      wr.forEach(function (e, i) { e.classList.toggle('on', P[i].by.length > 0 && P[i + 1].by.length > 0); });
      join.classList.toggle('px-br2', !!s.on.brand); join.classList.toggle('px-none', !any && !demo);
      var g = JSON.stringify([s.on, s.opt, demo]); if (g !== sig) { sig = g; if (!P[at].by.length) { var f = P.map(function (p) { return p.by.length > 0; }).indexOf(true); if (f > -1) at = f; } show(at); }
    }
    function show(i) {
      at = i; var p = P[i], lit = p.by.length > 0, any = list().length > 0 || demo; nd.forEach(function (b, n) { b.classList.toggle('at', any && n === i); b.setAttribute('aria-pressed', any && n === i ? 'true' : 'false'); });
      if (!any) { txt.innerHTML = '<h3>See it with everything on</h3><p>From the first scroll to the second sale.</p><button type="button" class="fn-cta px-lt" data-d>Show me an example' + NEXT + '</button>'; $('[data-d]', txt).onclick = function () { play(); demo = true; at = 0; draw(); hold = 0; next(); }; vw.innerHTML = VIEW.crm(); vw.className = 'px-jv p0 p1 p2 p3 p4 p5 px-dim'; return; }
      var add = function (k) { return '<button type="button" class="px-ad" data-a="' + k + '">' + PLUS + 'Add ' + (k === 'crm' ? 'a CRM System' : k === 'web' ? 'a Website' : find(k).n) + '</button>'; };
      txt.innerHTML = '<small>' + p.n + '</small><h3>' + (lit ? p.t : 'There\u2019s a gap here') + '</h3><p>' + (lit ? p.s : p.gap) + '</p>' + (lit ? '<p class="px-by">' + p.by.map(function (b) { return '<span>' + b + '</span>'; }).join('') + '</p>' : '') + (!demo && (!lit || p.tip) ? add(lit ? p.tip : p.fix) : '');
      var a = $('[data-a]', txt); if (a) a.onclick = function () { play(); hold = Date.now() + 6000; pick(a.dataset.a, true); };
      vw.className = 'px-jv p0 p1 p2 p3 p4 p5 px-in' + (lit ? '' : ' px-dim'); vw.innerHTML = lit ? VIEW[p.v](p.ad) : '<div class="px-gap">' + ic(p.i, 1.200) + '</div>'; $$('img', vw).forEach(function (q) { q.loading = 'eager'; });
      rise(txt); if (!still && vw.animate) vw.animate([{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.9,.2,1)' });
    }
    function next() { clearTimeout(tm); if (!run || still) return; tm = setTimeout(function () { if (Date.now() >= hold && (list().length || demo)) { for (var n = 1; n <= 5; n++) { var j = (at + n) % 5; if (P[j].by.length) { if (j !== at) show(j); break; } } } next(); }, 4200); }
    nd.forEach(function (b, i) { b.onclick = function () { if (!list().length && !demo) demo = true, draw(); play(); hold = Date.now() + 12000; show(i); }; });
    watch(join, function (v) { run = v; join.classList.toggle('px-go2', v); if (v) next(); else clearTimeout(tm); }, { threshold: .3 });
    SUBS.push(draw); draw();
  })();

  /* ================= real examples ================= */
  var W = BASE + 'assets/work/';
  var EX = [['occurelle', 'Occurelle', 'Website', 'A calm, editorial site for a luxury wedding planner.', '2 weeks', 'from start to launch', ['web'], {}], ['swalsh', 'S Walsh Illustrations', 'Branding and Social Media', 'A brand that finally matches her artwork.', '429%', 'more monthly content views', ['brand', 'social'], {}], ['fable', 'Fable & Bear', 'Social Media and Paid Advertising', 'Reels first, with targeted ads, for a one-woman brand.', '585%', 'more reach', ['social', 'ads'], {}]];
  var SLUG = { occurelle: 'occurelle', swalsh: 's-walsh-illustrations', fable: 'fable-bear' };
  var ex = el('<section class="fn-wrap fn-sec px-exs" id="examples" aria-labelledby="px-xh"><h2 class="px-big" id="px-xh">See what\u2019s possible</h2><p class="px-il">Real packages, for real businesses.</p><div class="px-xg">' + EX.map(function (e, i) { return '<article class="px-x"><a href="/work/' + SLUG[e[0]] + '" aria-label="Read the ' + e[1].replace('&', 'and') + ' story"><img src="' + W + e[0] + '.webp" alt="" loading="lazy" decoding="async" width="900" height="620"></a><p class="px-xr"><b>' + e[4] + '</b> ' + e[5] + '</p><h3>' + e[1].replace('&', '&amp;') + '</h3><p>' + e[3] + '</p><p class="px-xs">' + e[2] + '</p><button type="button" class="px-xb" data-x="' + i + '">Build a similar package' + NEXT + '</button></article>'; }).join('') + '</div></section>');
  builder.parentNode.insertBefore(ex, builder.nextSibling);
  $$('[data-x]', ex).forEach(function (b) { b.onclick = function () { play(); var e = EX[+b.dataset.x]; setAll(e[6], e[7]); mode(0); go(builder); }; });

  /* ================= the free review ================= */
  var nx = d.getElementById('next'), NOTES = [['Lead with your best kitchen', 'It\u2019s the first thing people came to see.'], ['Make it easy to ask', 'One clear button beats five menu links.'], ['Reply in minutes', 'Whoever answers first usually gets the job.']];
  if (nx) {
    nx.classList.add('px-ins'); nx.textContent = '';
    nx.appendChild(el('<h2 class="px-big" id="next-h">A little insight before you invest</h2>'));
    nx.appendChild(el('<p class="px-il">We look over your business, record a video of where we\u2019d start, and send a private quote with clear options. Completely free.</p>'));
    nx.appendChild(el('<div class="px-ig2"><div class="px-ev"><div class="px-es"><div aria-hidden="true"><div class="px-o px-web">' + OB.web.b + '</div><span class="px-rg"></span><div class="px-en">' + NOTES.map(function (n, i) { return '<p><b>' + n[0] + '</b>' + n[1] + '</p>'; }).join('') + '</div><em>' + LOGO + '</em></div><button type="button" class="px-pb">' + '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg><span>Play the example</span></button></div><i class="px-tl"><u></u></i><p class="px-ic"><b>Your video review</b>What we\u2019d change, and why.</p></div>' +
      '<div class="px-e2"><div class="px-rc"><p class="px-ic"><b>What we\u2019d do first</b>In order, in plain English.</p><ol>' + NOTES.map(function (n, i) { return '<li><i>' + (i + 1) + '</i>' + n[0] + '</li>'; }).join('') + '</ol></div>' +
      '<div class="px-qt2"><p class="px-ic"><b>Your private quote</b>Options side by side. Pay your way.</p><div class="px-tb" role="group" aria-label="How to pay"><button type="button" aria-pressed="true">Pay in full</button><button type="button" aria-pressed="false">Monthly</button><span></span></div><div class="px-qc" aria-hidden="true"><p><b>Essential</b><i></i><s></s><s></s></p><p><b>Recommended</b><i></i><s></s><s></s><s></s></p><p><b>Complete</b><i></i><s></s><s></s></p></div></div></div></div>'));
    nx.appendChild(el('<p class="px-ft">Examples made for Tenon, our made-up joiner. Yours will be about you.</p>'));
    var cs = d.querySelector('.fn-ct'); cs = cs && cs.closest('section'); if (cs) cs.parentNode.insertBefore(nx, cs);
    (function () {
      var ev = $('.px-ev', nx), pb = $('.px-pb', nx), tm = 0, i = -1, lab = $('span', pb);
      function set(n) { i = n; ev.setAttribute('data-n', n); ev.classList.toggle('on', n > -1); lab.textContent = n > -1 ? 'Stop' : 'Play the example'; pb.classList.toggle('on', n > -1); }
      function next() { clearTimeout(tm); tm = setTimeout(function () { if (i >= NOTES.length - 1) set(-1); else { set(i + 1); next(); } }, 4400); }
      pb.onclick = function () { play(); if (i > -1) { clearTimeout(tm); set(-1); } else { set(0); next(); } }; set(-1);
      var tb = $('.px-tb', nx); $$('button', tb).forEach(function (b, n) { b.onclick = function () { play(); $$('button', tb).forEach(function (q, m) { q.setAttribute('aria-pressed', m === n ? 'true' : 'false'); }); $('.px-qt2', nx).classList.toggle('two', n === 1); }; });
    })();
  }

  /* ================= the form ================= */
  var fsec = form.closest('section'), ui = {};
  fsec.id = fsec.id || 'send'; fsec.insertBefore(el('<h2 class="px-big px-fh2">Get your free review and quote</h2>'), fsec.firstChild);
  ['ct-name', 'ct-email'].forEach(function (id) { var n = d.getElementById(id); if (n) n.removeAttribute('placeholder'); });
  var field = function (l, id, ph) { var f = el('<div class="fn-ct-f"><label for="' + id + '">' + l + '</label><input class="fn-ct-in w-input" type="text" id="' + id + '"' + (ph ? ' placeholder="' + ph + '"' : '') + '></div>'); ui[id] = $('input', f); ui[id].addEventListener('input', emit); return f; };
  var row = el('<div class="fn-ct-row"></div>'); row.appendChild(field('Business name', 'bp-biz')); row.appendChild(field('Your website or Instagram', 'bp-site', 'So we can take a look'));
  var r0 = $('.fn-ct-row', form); r0.parentNode.insertBefore(row, r0.nextSibling);
  var sf = el('<div class="fn-ct-f"><span class="fn-ct-lab" id="bp-start-l">When would you like to start?</span><div class="fn-bp-chips" role="radiogroup" aria-labelledby="bp-start-l"></div></div>'); row.parentNode.insertBefore(sf, row.nextSibling);
  ['As soon as possible', 'In the next three months', 'Just exploring'].forEach(function (t) { var b = el('<div class="fn-chipb" role="radio" tabindex="0" aria-checked="false">' + t + '</div>'), f = function () { play(); S.start = S.start === t ? '' : t; $$('.fn-chipb', sf).forEach(function (q) { var v = q === b && !!S.start; q.classList.toggle('fn-on', v); q.setAttribute('aria-checked', v ? 'true' : 'false'); }); emit(); }; b.onclick = f; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; $('.fn-bp-chips', sf).appendChild(b); });
  var msg = d.getElementById('ct-msg'); if (msg) msg.setAttribute('placeholder', 'We\u2019re getting plenty of enquiries, but it\u2019s hard to keep on top of quotes and follow-ups.');
  var send = $('.fn-ct-send', form), sum = el('<div class="px-sum"></div>');
  if (send) {
    r0.parentNode.insertBefore(sum, r0); send.parentNode.insertBefore(el('<p class="fn-bp-small">Free, with no obligation. We\u2019ll confirm when to expect your review.</p>'), send.nextSibling);
    var bt = $('[data-ct-send] span', form) || $('.fn-cta span', send), WANT = 'Get my free review and quote'; // funnal.js puts its own words back after a failed send
    if (bt) { var fixT = function () { if (/^Send for my quote$/.test(bt.textContent)) bt.textContent = WANT; }; fixT(); new MutationObserver(fixT).observe(bt, { childList: true, characterData: true, subtree: true }); }
  }
  var soc = $('.fn-ct-soc'); // keep people on the form: a kind word in place of the social links
  if (soc) (soc.parentNode.querySelector('h2') ? soc.parentNode : soc).replaceWith(el('<figure class="px-kw"><blockquote>\u201CI\u2019ve had such an influx of wholesale orders \u2013 seven shops in one weekend.\u201D</blockquote><figcaption><b>Helen</b>Founder, Fable &amp; Bear</figcaption></figure>'));

  /* ---- the summary: in the form, and floating while people choose ---- */
  var rows = function () { return list().map(function (m) { return '<li><i class="px-rd">' + OK + '</i><span><b>' + shortName(m) + '</b>' + priceOf(m) + '</span><button type="button" data-rm="' + m.k + '" aria-label="Remove ' + m.n + '">' + X + '</button></li>'; }).join(''); };
  var fp = el('<aside class="px-fp" aria-label="Your package"><button type="button" class="px-fh" aria-expanded="false"><b>Your package</b><span></span>' + CHEV + '</button><div class="px-fb"><ul></ul></div><a class="fn-cta" href="#send">Review it' + NEXT + '</a></aside>'); d.body.appendChild(fp);
  var fh = $('.px-fh', fp), fy = 0, fold = function (v) { fy = scrollY; fp.classList.toggle('open', v); fh.setAttribute('aria-expanded', v ? 'true' : 'false'); };
  fh.onclick = function () { play(); fold(!fp.classList.contains('open')); };
  addEventListener('scroll', function () { if (fp.classList.contains('open') && Math.abs(scrollY - fy) > 90) fold(false); }, { passive: true });
  d.addEventListener('pointerdown', function (e) { if (fp.classList.contains('open') && !fp.contains(e.target)) fold(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fp.classList.contains('open')) { fold(false); fh.focus(); } });
  var near = { form: false, zone: false }; function seen() { fp.classList.toggle('on', list().length > 0 && near.zone && !near.form); if (!list().length) fp.classList.remove('open'); }
  watch(fsec, function (v) { near.form = v; seen(); }, { rootMargin: '0px 0px -25% 0px' });
  addEventListener('scroll', function () { var z = builder.getBoundingClientRect().top < innerHeight * .8 && fsec.getBoundingClientRect().bottom > 0; if (z !== near.zone) { near.zone = z; seen(); } }, { passive: true });
  var was = 0;
  SUBS.push(function () {
    var l = list(), h = rows(); $('ul', fp).innerHTML = h; $('.px-fh span', fp).textContent = l.length + (l.length === 1 ? ' service' : ' services');
    sum.innerHTML = '<p><b>Your package</b></p>' + (l.length ? '<ul>' + h + '</ul><a class="px-lk" href="#builder">Change it</a>' : '<p>Nothing picked yet. <a class="px-lk" href="#builder">Build your package</a></p>'); sum.classList.toggle('on', l.length > 0);
    $$('[data-rm]', fp).concat($$('[data-rm]', sum)).forEach(function (b) { b.onclick = function () { play('close'); pick(b.dataset.rm, false); }; });
    if (l.length > was && !still && fp.animate && fp.classList.contains('on')) $('.px-fh span', fp).animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); was = l.length;
    near.zone = builder.getBoundingClientRect().top < innerHeight * .8 && fsec.getBoundingClientRect().bottom > 0; seen();
    // what actually gets sent, in the same shape as before
    var main = MAIN.filter(function (m) { return S.on[m.k]; }).map(label), add = ADD.filter(function (m) { return S.on[m.k]; }).map(label), biz = ui['bp-biz'].value.trim(), site = ui['bp-site'].value.trim();
    cat.value = l.length ? 'Package builder. Plan: ' + (main.join(', ') || 'none') + '. Add-ons: ' + (add.join(', ') || 'none') + '.' + (S.goals.length ? ' Wants to: ' + S.goals.join('; ').toLowerCase() + '.' : '') + (biz ? ' Business: ' + biz + '.' : '') + (site ? ' Website or Instagram: ' + site + '.' : '') + (S.start ? ' Start: ' + S.start + '.' : '') : '';
    if (l.length && cat.nextElementSibling) cat.nextElementSibling.textContent = '';
  });
  d.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-ct-again]')) setTimeout(function () { ui['bp-biz'].value = ''; ui['bp-site'].value = ''; emit(); }, 0); });
  emit();
  window.__px = { S: S, setAll: setAll, emit: emit };
})();
