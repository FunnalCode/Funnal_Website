// CRM Systems page: hero cards, the showroom (one system, five looks) and the short sections under it. Loaded only on /crm-systems.
(function () {
  var d = document, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ic = {
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>', ph: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    pay: '<path d="M16.5 7.5A4 4 0 0 0 9 9.5c0 3 1.5 4.5 0 9.5h8M7 13h7"/>', cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[k] + '</svg>'; };
  // the five example businesses; the CRMs themselves are in crm-app.js
  var S = [['venues', 'Venues', '#1C0E15', 'Never double-book a Saturday. Or a table.', 'Weddings, parties and the restaurant, in one diary.'], ['trades', 'Trades', '#17382D', 'Quoted before the van\u2019s unloaded.', 'Jobs, crews and quotes, from first call to final bill.'], ['wellness', 'Wellness', '#DCEEEC', 'Fill the gaps in your day.', 'Bookings, packages and a waiting list that fills itself.'], ['shops', 'Shops', '#FCFAF5', 'Every order out. Every anniversary remembered.', 'Orders, commissions and appointments, all in one place.'], ['solo', 'Personal', '#52627A', 'One of you. Nothing forgotten.', 'Your day, your clients, your money and your tax, in one calm place.']], SILK = [[.03, .07, .12], [.10, .27, .42], [.45, .78, .90]];
  var gbp = function (n) { return '\u00a3' + Math.round(n).toLocaleString('en-GB'); };

  function count(el, to, f, ms) {
    if (still) { el.textContent = f(to); return; }
    var t0 = performance.now();
    (function go(t) { var k = Math.max(0, Math.min(1, (t - t0) / (ms || 1300))); k = 1 - Math.pow(1 - k, 4); el.textContent = f(to * k); if (k < 1 && el.isConnected) requestAnimationFrame(go); })(t0);
  }
  // flowing silk behind the glass: a small shader, drawn at low resolution, only while on screen
  function silk(cv, get) {
    var gl = !still && cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var soft = false; try { var gx = gl.getExtension('WEBGL_debug_renderer_info'); soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(gx ? gx.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch (e) { } // no graphics chip: one still picture
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform float t,r;uniform vec3 A,B,C;void main(){vec2 p=(v-.5)*vec2(r,1.)*2.2;p=mat2(.82,-.57,.57,.82)*p;for(float i=1.;i<4.;i++){p.x+=.55/i*sin(i*1.5*p.y+t*.32+i*1.7);p.y+=.38/i*cos(i*1.3*p.x+t*.24+i);}float f=sin(p.x*1.6+p.y*2.4);float g=pow(.5+.5*f,2.);float h=pow(.5+.5*sin(p.y*4.2+p.x*1.1),9.);vec3 c=mix(A,B,g);c+=C*h*.34*g;c*=.72+.4*(1.-length(v-.5));gl_FragColor=vec4(c,1.);}'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['t', 'r', 'A', 'B', 'C'].forEach(function (u) { U[u] = gl.getUniformLocation(p, u); });
    var cur = get().map(function (c) { return c.slice(); }), on = false, last = 0;
    var fr = function (now) {
      if (!on) return; if (soft) on = false; else requestAnimationFrame(fr);
      if (now - last < 32 || d.hidden) return; last = now;
      var w = Math.min(520, cv.clientWidth), h = Math.round(w * cv.clientHeight / Math.max(1, cv.clientWidth));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      get().forEach(function (c, i) { c.forEach(function (x, j) { cur[i][j] += (x - cur[i][j]) * .06; }); });
      gl.uniform1f(U.t, now / 1000); gl.uniform1f(U.r, w / h); gl.uniform3fv(U.A, cur[0]); gl.uniform3fv(U.B, cur[1]); gl.uniform3fv(U.C, cur[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3); if (!cv.style.opacity) cv.style.opacity = 1;
    };
    return function (v) { if (v && !on) { on = true; requestAnimationFrame(fr); } else if (!v) on = false; };
  }
  function seen(el, f, m) { if (!('IntersectionObserver' in window)) { f(true); return; } new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, { threshold: m || 0 }).observe(el); }

  // the working CRMs live in their own file, fetched when the showroom is close
  var me = (d.currentScript && d.currentScript.src || '').replace(/[^/]*$/, ''), ld;
  function load() { return ld || (ld = new Promise(function (ok, no) { var x = d.createElement('script'); x.src = me + 'crm-app.min.js'; x.onload = ok; x.onerror = no; d.head.appendChild(x); })); }
  function app(o) { load().then(function () { window.FnlCRM.open(o); }, function () { location.href = '/crm-systems-demo?b=' + o.b; }); }
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href$="/crm-systems-demo"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); app({ b: 'trades', v: 'today', from: a.getBoundingClientRect(), back: a }); });

  function hero() {
    var z = d.querySelector('.fn-svc-viz'); if (!z || z.classList.contains('cx-hero')) return;
    z.classList.add('cx-hero');
    var b = d.createElement('div'); b.className = 'cx-h'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<canvas></canvas>' + [['web', 'New enquiry', 'Sarah M. \u00b7 Garden room', 'now'], ['mail', 'Quote opened', gbp(18400) + ' \u00b7 twice today', '2m'], ['ok', 'Booked', 'Fitting starts Monday', '1h']].map(function (x, i) {
      return '<div class="cx-hc" style="--i:' + i + '"><i>' + svg(x[0]) + '</i><p><b>' + x[1] + '</b><span>' + x[2] + '</span></p><em>' + x[3] + '</em></div>';
    }).join('');
    z.appendChild(b);
    var run = silk(b.firstChild, function () { return SILK; }); if (run) seen(z, run);
  }

  function room() {
    var how = d.getElementById('how') || null, first = d.querySelector('main section'); if (!first || d.getElementById('showroom')) return;
    var sec = d.createElement('section'); sec.className = 'fn-wrap fn-sec cx'; sec.id = 'showroom'; sec.setAttribute('aria-labelledby', 'cx-h');
    sec.innerHTML = '<div class="cx-hdr"><h2 class="fn-sh" id="cx-h">One system <span>\u00b7 Dressed for your business.</span></h2><div class="cx-sk" role="group" aria-label="Choose a type of business"><i aria-hidden="true"></i>' + S.map(function (s, i) { return '<button type="button" aria-pressed="' + !i + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="cx-st"><div class="cx-live"></div></div>' +
      '<div class="cx-ft"><div class="cx-hl" aria-live="polite"><h3></h3><p></p></div><button type="button" class="cx-open"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button></div>';
    first.parentNode.insertBefore(sec, first.nextSibling);
    var st = sec.querySelector('.cx-st'), lv = sec.querySelector('.cx-live'), go = sec.querySelector('.cx-open'), sb = sec.querySelectorAll('.cx-sk button'), si = 0, vis = false, auto = !still, busy = false, tm = 0, n = 0;
    // the live preview tours its best screens until someone takes over
    var TOUR = [[0, 'today', 4500], [0, 'tables', 5000], [0, 'cal', 4500], [1, 'today', 5000], [1, 'cal', 4500], [1, 'tool', 4500], [2, 'today', 4500], [2, 'cal', 4500], [3, 'today', 5000], [3, 'orders', 5000], [4, 'today', 6000], [4, 'pay', 5000]];
    var hl = sec.querySelector('.cx-hl'), pill = sec.querySelector('.cx-sk>i'), slide = function () { var b = sb[si]; pill.style.cssText = 'width:' + b.offsetWidth + 'px;height:' + b.offsetHeight + 'px;transform:translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)'; };
    var paint = function () { if (hl.firstChild.textContent !== S[si][3]) { hl.firstChild.textContent = S[si][3]; hl.lastChild.textContent = S[si][4]; hl.classList.remove('go'); void hl.offsetWidth; hl.classList.add('go'); } slide(); st.style.background = S[si][2]; go.firstChild.textContent = 'Open the ' + S[si][1].toLowerCase() + ' CRM'; Array.prototype.forEach.call(sb, function (b, i) { b.setAttribute('aria-pressed', i === si); }); };
    var start = function () { load().then(function () { if (busy || lv.firstChild) return; window.FnlCRM.preview(lv, { b: S[si][0] }); window.FnlCRM.onclose = function () { busy = false; if (vis) start(); }; next(); }, function () {}); };
    var next = function () { clearTimeout(tm); if (!auto) return; tm = setTimeout(function () { if (vis && !busy && !d.hidden) { n = (n + 1) % TOUR.length; si = TOUR[n][0]; paint(); window.FnlCRM.show(S[si][0], TOUR[n][1]); } next(); }, TOUR[n][2]); };
    Array.prototype.forEach.call(sb, function (b, i) { b.addEventListener('click', function () { auto = false; clearTimeout(tm); si = i; paint(); if (window.FnlCRM) window.FnlCRM.show(S[i][0], 'today'); }); });
    var launch = function () { var r = st.getBoundingClientRect(); busy = true; app({ b: S[si][0], v: 'today', from: r, back: go }); };
    window.addEventListener('resize', slide); if (d.fonts && d.fonts.ready) d.fonts.ready.then(slide); go.addEventListener('click', launch); lv.addEventListener('click', launch); paint();
    // the demo's code is fetched once the page itself has loaded and it's close, but it only starts running when it can really be seen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) start(); }, { rootMargin: '0px 0px -12% 0px' }).observe(st);
      var near = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { near.disconnect(); load().catch(function () { }); } }, { rootMargin: '500px' }), arm = function () { setTimeout(function () { near.observe(st); }, 600); };
      if (d.readyState === 'complete') arm(); else window.addEventListener('load', arm);
    } else { vis = true; start(); }
  }

  // everything below the showroom: four cards, two ways in, the steps and one list of details. The long versions stay behind buttons
  var pl = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/><path class="v" d="M12 5v14"/></svg>';
  var tap = function (k) { var f = window.__funnal; if (f && f.play) try { f.play(k); } catch (e) { } };
  var mk = function (id, c, h) { var s = d.createElement('section'); s.className = 'fn-wrap fn-sec ' + c; s.id = id; s.setAttribute('aria-labelledby', id + '-t'); s.innerHTML = h; return s; };
  var head = function (id, a, b) { return '<h2 class="fn-sh" id="' + id + '-t">' + a + ' <span><i>\u00b7 </i>' + b + '</span></h2>'; };

  /* ---------- What it does: eight little films, moving like Funnal's new year video, in the site's navy. Each plays by itself, and answers when it's tapped ---------- */
  var ph = function (x, c) { return '<div class="cf-ph ' + (c || '') + '"><div class="cf-sc"><header><b>9:41</b><i></i><svg viewBox="0 0 34 12" fill="currentColor"><rect x="0" y="7" width="2.6" height="4" rx=".8"/><rect x="4" y="5" width="2.6" height="6" rx=".8"/><rect x="8" y="3" width="2.6" height="8" rx=".8"/><rect x="12" y="1" width="2.6" height="10" rx=".8"/><rect x="20" y="2" width="13" height="8" rx="2.4"/></svg></header>' + x + '</div></div>'; };
  var nf = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  // a number that rolls from wherever it is now
  function roll(el, to, f, ms) {
    if (el._to === to && !still) return; el._to = to; // already on its way there
    var a = el._v || 0, t0 = performance.now(), id = el._id = (el._id || 0) + 1, end = function () { if (el._id !== id) return; el._id++; el._v = to; el.textContent = f(to); }; f = f || nf; if (a === to || still) { end(); return; }
    setTimeout(end, (ms || 800) + 40); // lands on time even if the phone skips frames
    (function go(t) { if (el._id !== id) return; var k = Math.max(0, Math.min(1, (t - t0) / (ms || 800))); k = 1 - Math.pow(1 - k, 4); el._v = a + (to - a) * k; el.textContent = f(el._v); if (k < 1) requestAnimationFrame(go); })(t0);
  }
  var say = function (el, t) { if (el.textContent === t) return; el.textContent = t; if (!still && el.animate) el.animate([{ opacity: 0, transform: 'translateY(7px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.3,1)' }); };
  var all = function (r, q) { return Array.prototype.slice.call(r.querySelectorAll(q)); }, tog = function (e, c, v) { e.classList.toggle(c, !!v); };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  var FILMS = [
    ['sky', 'Every enquiry,<br>one place', 'Website, email, Instagram and phone all land in one list, so nothing is missed when someone\u2019s off.',
      ph('<div class="cf-top"><strong>0</strong><span>To reply</span></div><div class="cf-in">' + [['web', 'Amy & Tom', 'Is 14 August still free?'], ['ig', 'Priya & Dan', 'Could you seat 120?'], ['ph', 'The Hughes party', 'Missed call, 22s'], ['mail', 'Grace & Sam', 'Room for a live band?']].map(function (x) { return '<p data-k><i>' + svg(x[0]) + svg('ok') + '</i><span><b>' + x[1].replace('&', '&amp;') + '</b>' + x[2] + '</span></p>'; }).join('') + '</div>'),
      function (r) {
        var P = all(r, '.cf-in p'), n = r.querySelector('strong'), l = r.querySelector('.cf-top span'), on = [], ok = {};
        var draw = function () { P.forEach(function (p, i) { var k = on.indexOf(i); tog(p, 'cf-on', k > -1); tog(p, 'cf-ok', ok[i]); p.style.setProperty('--y', (k < 0 ? 0 : k) * 60 + 'px'); }); var c = on.filter(function (i) { return !ok[i]; }).length; roll(n, c, nf, 420); say(l, c || !on.length ? 'To reply' : 'All answered'); };
        var add = function (i) { return function () { on.unshift(i); draw(); }; }, rep = function (i) { return function () { ok[i] = 1; draw(); }; };
        return { s: [[700, function () { on = []; ok = {}; draw(); }], [950, add(0)], [850, add(1)], [850, add(2)], [1500, add(3)], [520, rep(3)], [520, rep(2)], [520, rep(1)], [2600, rep(0)]], still: function () { on = [3, 2, 1, 0]; ok = { 0: 1 }; draw(); },
          tap: function (e) { var p = e.closest('[data-k]'), i = P.indexOf(p); if (i < 0 || on.indexOf(i) < 0) { on = [3, 2, 1, 0]; ok = {}; } else ok[i] = !ok[i]; draw(); } };
      }],
    ['fig', 'Nothing<br>missed', 'Replies, calls, invoices and clashes are tracked for you, so you can see what needs doing and clear it.',
      '<div class="cf-4">' + ['To reply', 'Missed calls', 'Unpaid', 'Double booked'].map(function (x) { return '<p class="cf-t" data-k><span>' + x + '</span><b>0</b></p>'; }).join('') + '</div><div class="cf-ln">All clear</div>',
      function (r) {
        var P = all(r, '.cf-4 p'), ln = r.querySelector('.cf-ln'), V = [32, 18, 2140, 4], c = [];
        var draw = function (ms) { P.forEach(function (p, i) { tog(p, 'cf-ok', c[i]); roll(p.lastChild, c[i] ? 0 : V[i], i === 2 ? gbp : nf, ms || 900); }); var q = 0; P.forEach(function (p, i) { q += c[i] ? 0 : 1; }); say(ln, ['All clear', 'One to go', 'Two to go', 'Three to go', 'Four to go'][q]); }, clr = function (i) { return function () { c[i] = 1; draw(); }; };
        return { s: [[2100, function () { c = []; draw(1500); }], [800, clr(0)], [800, clr(1)], [800, clr(2)], [3000, clr(3)]], still: function () { c = [1, 1]; draw(); }, tap: function (e) { var i = P.indexOf(e.closest('[data-k]')); if (i < 0) return; c[i] = !c[i]; draw(); } };
      }],
    ['sky', 'Quotes in<br>a few taps', 'Priced from your own list and sent as a branded PDF. You\u2019ll know the moment it\u2019s opened.',
      '<div class="cf-t cf-1 cf-ok cf-qt"><span>Sarah M., garden room</span><strong>' + gbp(14900) + '</strong><div>' + [['Garden room', 14900], ['Fitting', 2100], ['Bi-fold doors', 1400]].map(function (x) { return '<p data-k><i>' + svg('ok') + '</i>' + x[0] + '<b>' + gbp(x[1]) + '</b></p>'; }).join('') + '</div><em data-k><u>Send the quote</u></em></div><s class="cf-fi"></s>',
      function (r) {
        var P = all(r, '.cf-qt p'), V = [14900, 2100, 1400], n = r.querySelector('strong'), em = r.querySelector('em'), u = em.firstChild, on = [1], z = 0; n._v = n._to = 14900;
        var draw = function () { P.forEach(function (p, i) { tog(p, 'cf-on', on[i]); }); roll(n, V.reduce(function (a, v, i) { return a + (on[i] ? v : 0); }, 0), gbp, 700); tog(em, 'cf-z', z); say(u, ['Send the quote', 'Sent', 'Opened just now'][z]); };
        return { s: [[900, function () { on = [1]; z = 0; draw(); }], [650, function (g) { g(P[1]); }], [900, function () { on[1] = 1; draw(); }], [650, function (g) { g(P[2]); }], [1100, function () { on[2] = 1; draw(); }], [650, function (g) { g(em); }], [1200, function (g) { z = 1; draw(); g(); }], [3000, function () { z = 2; draw(); }]], still: function () { on = [1, 1, 1]; z = 2; draw(); },
          tap: function (e) { var k = e.closest('[data-k]'), i = P.indexOf(k); if (k === em) z = z ? 0 : 1; else if (i > 0) { on[i] = !on[i]; z = 0; } else return; draw(); if (z === 1) return [900, function () { z = 2; draw(); }]; } };
      }],
    ['fig', 'It chases,<br>so you don\u2019t', 'Instant replies, reminders, quote follow-ups and review requests all send themselves.',
      '<div class="cf-t cf-1 cf-ch"><span>The Harrisons\u2019 quote</span><strong>Sent</strong><small>Monday, 9:00am</small><div class="cf-dr" data-d><svg viewBox="0 0 240 96"><path d="M8 82H232" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/><path class="cf-g" d="M8 82C96 80 160 64 232 16" fill="none" stroke="#8CCBE6" stroke-width="2.4" stroke-linecap="round"/><g fill="#fff"><circle cx="8" cy="82" r="3.2"/><circle cx="120" cy="82" r="3.2"/><circle cx="232" cy="82" r="3.2"/></g></svg><i></i></div><footer><p><b>Mon</b>Sent</p><p><b>Wed</b>Nudge</p><p><b>Fri</b>Yes</p></footer></div>',
      function (r) {
        var g = r.querySelector('.cf-g'), dot = r.querySelector('.cf-dr i'), n = r.querySelector('strong'), l = r.querySelector('small'), F = all(r, 'footer p'), p = 0, id = 0, k0 = -1;
        var draw = function () { // the dot sits exactly on the line, and the gold stops at the dot
          var T = g._t || (g._t = g.getTotalLength()), lo = 0, hi = T, X = 8 + 224 * p, q = 0; for (var i = 0; i < 14; i++) { var m = (lo + hi) / 2; q = g.getPointAtLength(m); if (q.x < X) lo = m; else hi = m; }
          dot.style.left = X / 2.4 + '%'; dot.style.top = q.y / .96 + '%'; g.style.strokeDasharray = lo + ' ' + (T + 9); g.style.opacity = p > .004 ? 1 : 0;
          var k = p < .42 ? 0 : p < .9 ? 1 : 2; if (k !== k0) { k0 = k; say(n, ['Sent', 'Nudged', 'Accepted'][k]); say(l, ['Monday, 9:00am', 'Wednesday, by itself', 'Friday, deposit requested'][k]); F.forEach(function (f, i) { tog(f, 'cf-on', i === k); }); }
        };
        var to = function (v, ms) { return function () { var a = p, t0 = performance.now(), me = ++id; if (still) { p = v; draw(); return; } (function go(t) { if (me !== id) return; var k = Math.max(0, Math.min(1, (t - t0) / ms)); p = a + (v - a) * (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); draw(); if (k < 1) requestAnimationFrame(go); })(t0); }; };
        return { s: [[1700, to(0, 900)], [2700, to(.5, 1200)], [3600, to(1, 1300)]], still: function () { p = 1; draw(); }, drag: function (x) { id++; p = x; draw(); } };
      }],
    ['sky', 'Never<br>double-booked', 'One calendar for everyone. If a day\u2019s taken, it says so and offers the next free one.',
      ph('<div class="cf-top"><strong>21</strong><span>Booked in January</span></div><div class="cf-cal">' + 'MTWTFSS'.split('').map(function (x) { return '<u>' + x + '</u>'; }).join('') + '<s></s><s></s><s></s><s></s>' + Array.apply(0, Array(31)).map(function (x, i) { return '<b data-k>' + (i + 1) + '</b>'; }).join('') + '</div><div class="cf-ms"><span>Tap a free day</span></div>') + '<s class="cf-fi"></s>',
      function (r) {
        var D = all(r, '.cf-cal b'), n = r.querySelector('strong'), m = r.querySelector('.cf-ms span'), FR = [4, 6, 11, 13, 17, 19, 20, 25, 28, 31], got = {}, last = 0, W = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; n._v = n._to = 21; n.textContent = 21;
        var day = function (i) { return W[(i + 4) % 7] + ' ' + i; }, free = function (i) { return FR.indexOf(i) > -1 && !got[i]; };
        var draw = function () { D.forEach(function (b, i) { tog(b, 'cf-on', !free(i + 1)); tog(b, 'cf-nw', got[i + 1]); }); roll(n, 21 + Object.keys(got).length, nf, 400); };
        var pick = function (i) { if (free(i)) { got[i] = 1; last = i; draw(); D.forEach(function (b) { b.classList.remove('cf-hi'); }); say(m, day(i) + ', booked'); return; } for (var j = i + 1; j < 32 && !free(j); j++); var b = D[i - 1]; if (!still && b.animate) b.animate([{ translate: '0' }, { translate: '-4px' }, { translate: '4px' }, { translate: '-3px' }, { translate: '0' }], { duration: 380 }); D.forEach(function (x, q) { tog(x, 'cf-hi', q === j - 1); }); say(m, j < 32 ? 'Taken. Try the ' + j + (j % 10 === 1 && j !== 11 ? 'st' : j % 10 === 2 && j !== 12 ? 'nd' : j % 10 === 3 && j !== 13 ? 'rd' : 'th') : 'That one\u2019s taken'); };
        draw();
        return { s: [[1100, function () { got = {}; D.forEach(function (b) { b.classList.remove('cf-hi'); }); draw(); say(m, 'Tap a free day'); }], [700, function (g) { g(D[15]); }], [2300, function () { pick(16); }], [700, function (g) { g(D[16]); }], [3000, function (g) { pick(17); g(); }]], still: function () { pick(17); }, tap: function (e) { var i = D.indexOf(e.closest('[data-k]')); if (i > -1) pick(i + 1); } };
      }],
    ['fig', 'The right screen<br>for everyone', 'Each person gets their own login and sees only what they need. The office sees every booking. The team sees today\u2019s jobs.',
      ph('<nav class="cf-nv"><i></i><b data-k>Owner</b><b data-k>Office</b><b data-k>Team</b></nav><div class="cf-vw">' +
        '<section><strong>' + gbp(8420) + '</strong><span>In this week</span><div class="cf-br">' + [30, 46, 38, 62, 54, 78, 100].map(function (h, i) { return '<i style="height:' + h + '%"' + (i === 6 ? ' class="cf-g"' : '') + '></i>'; }).join('') + '</div><p><b>Quotes out</b>6</p><p><b>To be paid</b>' + gbp(1260) + '</p></section>' +
        '<section><strong>12</strong><span>Bookings today</span>' + [['9:00', 'Mrs Shaw'], ['10:30', 'Dev Patel'], ['1:00', 'Lane End Farm'], ['3:30', 'Calder View']].map(function (x) { return '<p><b>' + x[1] + '</b>' + x[0] + '</p>'; }).join('') + '</section>' +
        '<section><strong>2</strong><span>Jobs for you today</span>' + [['The Harrisons', 'Roof on'], ['John Barker', 'Fit the porch']].map(function (x) { return '<p class="cf-j"><b>' + x[0] + '</b>' + x[1] + '</p>'; }).join('') + '<em>On my way</em></section></div>'),
      function (r) {
        var B = all(r, '.cf-nv b'), S = all(r, '.cf-vw section'), pl = r.querySelector('.cf-nv i');
        var go = function (k) { return function () { pl.style.transform = 'translateX(' + k * 100 + '%)'; B.forEach(function (b, i) { tog(b, 'cf-on', i === k); }); S.forEach(function (s, i) { s.className = i === k ? 'cf-on' : i < k ? 'cf-l' : ''; }); }; };
        go(0)(); return { s: [[2700, go(0)], [2700, go(1)], [2900, go(2)]], still: go(0), tap: function (e) { var i = B.indexOf(e.closest('[data-k]')); if (i > -1) go(i)(); } };
      }],
    ['sky', 'Know your<br>numbers', 'Enquiries, quotes and sales at a glance, live. Slide along to see any month.',
      '<div class="cf-t cf-1 cf-ok cf-nb"><span>Sales in January</span><strong>' + gbp(0) + '</strong><div class="cf-dr cf-br" data-d>' + [31, 44, 40, 58, 52, 70, 63, 84, 74, 100, 80, 66].map(function (h) { return '<i style="height:' + h + '%"></i>'; }).join('') + '</div><footer><p><b>48</b>Enquiries</p><p><b>31</b>Quotes</p><p><b>19</b>Won</p></footer></div>',
      function (r) {
        var V = [6200, 8800, 8000, 11600, 10400, 14000, 12600, 16800, 14800, 20000, 16000, 13200], B = all(r, '.cf-br i'), n = r.querySelector('strong'), l = r.querySelector('span'), F = all(r, 'footer b'), at = -1;
        var go = function (k, ms) { return function () { if (k === at) return; at = k; B.forEach(function (b, i) { tog(b, 'cf-g', i === k); }); l.textContent = 'Sales in ' + MON[k]; roll(n, V[k], gbp, ms || 420); var q = Math.round(V[k] / 640); roll(F[0], Math.round(q * 2.6), nf, 420); roll(F[1], Math.round(q * 1.6), nf, 420); roll(F[2], q, nf, 420); }; };
        var s = [[1200, go(0, 900)]]; for (var i = 1; i < 10; i++) s.push([i === 9 ? 3200 : 300, go(i, i === 9 ? 900 : 260)]);
        return { s: s, still: go(9), drag: function (x) { go(Math.min(11, Math.floor(x * 12)), 300)(); } };
      }],
    ['fig', 'Your business,<br>in your pocket', 'It works on the phone you already have, wherever the job is.',
      ph('<div class="cf-lk"><span>Monday 4 January</span><strong>9:41</strong></div><div class="cf-in cf-no">' + [['web', 'New enquiry', 'From your website'], ['ok', 'Quote accepted', gbp(18400) + ', Sarah M.'], ['pay', 'Deposit paid', gbp(4600) + ', just now'], ['cal', 'Booked in', 'Tuesday, 9:00am']].map(function (x) { return '<p><i>' + svg(x[0]) + '</i><span><b>' + x[1] + '</b>' + x[2] + '</span></p>'; }).join('') + '</div>', 'cf-lkp'),
      function (r) {
        var P = all(r, '.cf-in p'), on = [], c = 0, bz = r.querySelector('.cf-ph');
        var draw = function () { P.forEach(function (p, i) { var k = on.indexOf(i); tog(p, 'cf-on', k > -1); p.style.setProperty('--y', (k < 0 ? 0 : k) * 63 + 'px'); }); };
        var nx = function () { if (on.length > 3) on = []; on.unshift(c++ % 4); draw(); if (!still && bz.animate) bz.animate([{ translate: '0' }, { translate: '-1.5px' }, { translate: '1.5px' }, { translate: '-1px' }, { translate: '0' }], { duration: 260 }); };
        return { s: [[900, function () { on = []; c = 0; draw(); }], [1200, nx], [1200, nx], [1200, nx], [3400, nx]], still: function () { on = [1, 0]; draw(); }, tap: function () { if (on.length > 3) { on = []; c = 0; draw(); return [260, nx]; } nx(); } };
      }]
  ];

  function parts(after) {
    var ar = function (d0) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d0 + '"/></svg>'; };
    var s = mk('parts', 'cy-p', head('parts', 'What it does', 'The busy work, done.') + '<div class="cf-r" tabindex="0" role="group" aria-label="What a CRM does, eight short animations">' + FILMS.map(function (f, i) {
      var nm = f[1].replace('<br>', ' ');
      return '<article class="cf" data-b="' + f[0] + '"' + (i % 4 === 3 ? ' data-m' : '') + '><div class="cf-bg" aria-hidden="true">' + '<i></i>' + '</div><h3>' + f[1] + '</h3><div class="cf-s" aria-hidden="true">' + f[3] + '</div><div class="cf-m" id="cf-m' + i + '"><p>' + f[2] + '</p></div><button type="button" class="cf-p" aria-expanded="false" aria-controls="cf-m' + i + '" aria-label="Read more: ' + nm + '">' + pl + '</button></article>';
    }).join('') + '</div><div class="cf-ft"><div class="cf-dt" aria-hidden="true">' + FILMS.map(function () { return '<i></i>'; }).join('') + '</div><button type="button" class="cf-pp" aria-label="Pause the animations"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="cf-a" d="M8 5h3v14H8zM13.5 5h3v14h-3z"/><path class="cf-b" d="M8 5l11 7-11 7z"/></svg></button><button type="button" class="cf-ar" aria-label="Back">' + ar('M15 5l-7 7 7 7') + '</button><button type="button" class="cf-ar" aria-label="More">' + ar('M9 5l7 7-7 7') + '</button></div>');
    after.after(s);
    var R = s.querySelector('.cf-r'), C = all(s, '.cf'), dots = all(s, '.cf-dt i'), A = all(s, '.cf-ar'), pp = s.querySelector('.cf-pp'), off = still, near = false;
    var film = C.map(function (c, i) {
      var sc = c.querySelector('.cf-s'), f = FILMS[i][4](sc), fi = sc.querySelector('.cf-fi'), tm = 0, ht = 0, k = 0, on = false, hold = false;
      // a soft fingertip that shows where the tap happens
      var g = function (e) { if (!fi) return; if (!e) { fi.className = 'cf-fi'; return; } var a = e.getBoundingClientRect(), b = sc.getBoundingClientRect(), z = b.width / sc.offsetWidth || 1; fi.style.transform = 'translate(' + (a.left + a.width * (a.width > 80 ? .6 : .5) - b.left) / z + 'px,' + (a.top + a.height * .5 - b.top) / z + 'px)'; fi.className = 'cf-fi cf-on'; setTimeout(function () { if (fi.classList.contains('cf-on')) fi.classList.add('cf-dn'); }, 470); setTimeout(function () { fi.classList.remove('cf-dn'); }, 700); };
      var step = function () { clearTimeout(tm); if (!on || off || hold || d.hidden) return; var q = f.s[k]; k = (k + 1) % f.s.length; q[1](g); tm = setTimeout(function () { requestAnimationFrame(step); }, q[0]); }; // waits for a painted frame, so a slow phone never gets ahead of itself
      var mine = function () { hold = true; clearTimeout(tm); clearTimeout(ht); g(); ht = setTimeout(function () { hold = false; k = 0; step(); }, 6500); };
      f.still();
      if (f.tap) sc.addEventListener('click', function (e) { var r = f.tap(e.target); mine(); tap('tab'); if (r) setTimeout(function () { if (hold) r[1](); }, r[0]); });
      var dz = sc.querySelector('[data-d]');
      if (dz) { var mv = function (e) { var r = dz.getBoundingClientRect(); f.drag(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); mine(); }, dn = false; dz.addEventListener('pointerdown', function (e) { dn = true; try { dz.setPointerCapture(e.pointerId); } catch (x) { } mv(e); }); dz.addEventListener('pointermove', function (e) { if (dn || e.pointerType === 'mouse') mv(e); }); ['pointerup', 'pointercancel'].forEach(function (x) { dz.addEventListener(x, function () { dn = false; }); }); }
      var b = c.querySelector('.cf-p'), nm = b.getAttribute('aria-label').slice(11);
      b.addEventListener('click', function () { var o = !c.classList.contains('cf-on'); c.classList.toggle('cf-on', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', (o ? 'Close: ' : 'Read more: ') + nm); tap(o ? 'open' : 'close'); });
      return { on: function (v) { if (v === on) return; on = v; tog(c, 'cf-pl', v && !off); if (v) { c.classList.add('cf-go'); if (!hold) { k = 0; clearTimeout(tm); tm = setTimeout(step, 500); } } else clearTimeout(tm); }, kick: function () { tog(c, 'cf-pl', on && !off); step(); } };
    });
    // plays whichever cards are properly in view
    var look = function () {
      var w = R.getBoundingClientRect(), vh = window.innerHeight, L = Math.max(0, w.left), E = Math.min(window.innerWidth, w.right), best = 0, bv = -1;
      C.forEach(function (c, i) { var r = c.getBoundingClientRect(), v = Math.max(0, Math.min(r.right, E) - Math.max(r.left, L)) / r.width, y = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / r.height; if (v > bv + .02) { bv = v; best = i; } c._v = near && v > .6 && y > .35; });
      C.forEach(function (c, i) { film[i].on(!!c._v); tog(dots[i], 'cf-on', window.innerWidth < 760 ? i === best : c.getBoundingClientRect().left >= w.left - 4 && c.getBoundingClientRect().right <= w.right + 4); });
      A[0].disabled = R.scrollLeft < 8; A[1].disabled = R.scrollLeft > R.scrollWidth - R.clientWidth - 8;
    }, rq = 0, ask = function () { if (!rq) rq = requestAnimationFrame(function () { rq = 0; look(); }); };
    R.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask);
    seen(s, function (v) { near = v; if (v) window.addEventListener('scroll', ask, { passive: true }); else window.removeEventListener('scroll', ask); ask(); });
    d.addEventListener('visibilitychange', function () { if (!d.hidden) film.forEach(function (f) { f.kick(); }); });
    A.forEach(function (a, i) { a.addEventListener('click', function () { var st = C[1].offsetLeft - C[0].offsetLeft, n = Math.max(1, Math.floor((R.clientWidth + 20) / st)); R.scrollBy({ left: (i ? 1 : -1) * st * n, behavior: still ? 'auto' : 'smooth' }); tap('tab'); }); });
    var lab = function () { tog(pp, 'cf-off', off); pp.setAttribute('aria-label', off ? 'Play the animations' : 'Pause the animations'); }; lab();
    pp.addEventListener('click', function () { off = !off; lab(); film.forEach(function (f) { f.kick(); }); tap('tab'); });
    return s;
  }

  // two ways in: the ticks fold away under "What's included"
  function levels() {
    Array.prototype.forEach.call(d.querySelectorAll('#levels .fn-pcard'), function (c, i) {
      var l = c.querySelector('.fn-inc'); if (!l || c.querySelector('.cy-b')) return; l = l.parentNode;
      var w = d.createElement('div'), b = d.createElement('button'); w.className = 'cy-x'; w.id = 'cy-x' + i; l.before(w); w.appendChild(l);
      b.type = 'button'; b.className = 'cy-b'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', w.id); b.innerHTML = '<span>What\u2019s included</span>' + pl; w.before(b); var nm = (c.querySelector('h3') || {}).textContent || '', lab = function () { b.setAttribute('aria-label', b.firstChild.textContent + ': ' + nm); }; lab();
      b.addEventListener('click', function () { var o = !c.classList.contains('on'); c.classList.toggle('on', o); b.setAttribute('aria-expanded', o); b.firstChild.textContent = o ? 'Close' : 'What\u2019s included'; lab(); tap(o ? 'open' : 'close'); });
    });
  }

  // one list for the price, care plan, common questions and terms. Questions and terms are read from the page, so they are still edited in Webflow
  function details(before) {
    var Q = [], T = d.querySelector('.fn-terms-l');
    Array.prototype.forEach.call(d.querySelectorAll('.fn-faq-item'), function (x) { var q = x.querySelector('.fn-faq-q'), a = x.querySelector('.fn-faq-a'); if (q && a) Q.push([q.textContent.trim(), a.textContent.trim()]); });
    if (!Q.length) return null;
    var first = [], pick = function (r) { for (var i = 0; i < Q.length; i++) if (r.test(Q[i][0])) return first.push(Q.splice(i, 1)[0]); };
    pick(/cost/i); if (first[0]) first[0][1] = 'Every system is priced to your project, and you see a fixed quote before we start. Pay half up front and half when it\u2019s done, or spread it monthly.';
    pick(/how long/i); pick(/move us/i); pick(/data safe/i);
    first.push(['What happens after launch?', 'A monthly care plan covers backups, fixes, support for your team and a set amount of changes each month.']);
    var esc = function (t) { var e = d.createElement('i'); e.textContent = t; return e.innerHTML; }, k = 0;
    var row = function (q, a, c) { var id = 'cy-d' + k++; return '<div class="cy-i' + (c || '') + '"><h3><button type="button" aria-expanded="false" aria-controls="' + id + '"><span>' + esc(q) + '</span>' + pl + '</button></h3><div class="cy-x" id="' + id + '"><div>' + a + '</div></div></div>'; };
    var p = function (x) { return row(x[0], '<p>' + esc(x[1]) + '</p>'); };
    var s = mk('details', 'cy-d', head('details', 'Good to know', 'Tap for the detail.') + '<div class="cy-l">' + first.map(p).join('') + (T ? row('Terms and conditions', '<ol>' + T.innerHTML + '</ol>') : '') + (Q.length ? '<div class="cy-x cy-all" id="cy-all"><div>' + Q.map(p).join('') + '</div></div><button type="button" class="cy-b" aria-expanded="false" aria-controls="cy-all"><span>More questions</span>' + pl + '</button>' : '') + '</div>');
    before.before(s);
    s.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var o = b.getAttribute('aria-expanded') !== 'true', all = b.classList.contains('cy-b');
      b.setAttribute('aria-expanded', o); (all ? d.getElementById('cy-all') : b.closest('.cy-i')).classList.toggle('on', o); if (all) b.firstChild.textContent = o ? 'Fewer questions' : 'More questions'; tap(o ? 'open' : 'close');
    });
    return s;
  }

  function tidy() {
    var show = d.getElementById('showroom'), hi = d.getElementById('contact'); if (!show || d.getElementById('parts')) return;
    var h = d.querySelector('#approach .fn-sh'); parts(show); levels();
    var lh = d.querySelector('#levels .fn-sh'); if (lh) lh.innerHTML = 'Two ways in <span>\u00b7 Start simple, or go big.</span>';
    if (h) h.innerHTML = 'How it goes <span>\u00b7 Four to six weeks.</span>';
    var x = d.querySelector('.fn-svc-cta .fn-ghost'); if (x) { x.textContent = 'See it working'; x.setAttribute('href', '#showroom'); x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tap('tab'); var hd = d.querySelector('header'); window.scrollTo({ top: show.getBoundingClientRect().top + window.pageYOffset - Math.max(100, Math.min(170, hd ? hd.offsetHeight + 16 : 0)), behavior: still ? 'auto' : 'smooth' }); }); }
    // the step numbers are for the eye; the names alone are read out. And the contact form opens with CRM Systems picked
    Array.prototype.forEach.call(d.querySelectorAll('#approach [role=tab]'), function (b) { var w = b.querySelector('.fn-stp-t b'); if (w) b.setAttribute('aria-label', w.textContent.trim()); });
    Array.prototype.forEach.call(d.querySelectorAll('main a[href$="/contact"]'), function (a) { a.setAttribute('href', a.getAttribute('href') + '?service=crm'); });
    // the long versions these replace are only hidden once the short ones are in
    if (hi && details(hi)) d.documentElement.classList.add('cy');
  }
  function go() { hero(); room(); tidy(); }
  if (d.readyState === 'complete') go(); else d.addEventListener('DOMContentLoaded', function () { setTimeout(go, 0); });
})();
