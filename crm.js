// CRM Systems page: hero cards, the showroom (one system, five looks) and the short sections under it. Loaded only on /crm-systems.
(function () {
  var d = document, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ic = {
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>', ph: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[k] + '</svg>'; };
  // the five example businesses; the CRMs themselves are in crm-app.js
  var S = [['venues', 'Venues', '#0F0D0B', 'Never double-book a Saturday. Or a table.', 'Weddings, parties and the restaurant, in one diary.'], ['trades', 'Trades', '#17382D', 'Quoted before the van\u2019s unloaded.', 'Jobs, crews and quotes, from first call to final bill.'], ['wellness', 'Wellness', '#DCEEEC', 'Fill the gaps in your day.', 'Bookings, packages and a waiting list that fills itself.'], ['shops', 'Shops', '#F4F0E8', 'Every order out. Every anniversary remembered.', 'Orders, commissions and appointments, all in one place.'], ['solo', 'Personal', '#52627A', 'One of you. Nothing forgotten.', 'Your day, your clients, your money and your tax, in one calm place.']], SILK = [[.03, .07, .12], [.10, .27, .42], [.45, .78, .90]];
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
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform float t,r;uniform vec3 A,B,C;void main(){vec2 p=(v-.5)*vec2(r,1.)*2.2;p=mat2(.82,-.57,.57,.82)*p;for(float i=1.;i<4.;i++){p.x+=.55/i*sin(i*1.5*p.y+t*.32+i*1.7);p.y+=.38/i*cos(i*1.3*p.x+t*.24+i);}float f=sin(p.x*1.6+p.y*2.4);float g=pow(.5+.5*f,2.);float h=pow(.5+.5*sin(p.y*4.2+p.x*1.1),9.);vec3 c=mix(A,B,g);c+=C*h*.34*g;c*=.72+.4*(1.-length(v-.5));gl_FragColor=vec4(c,1.);}'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['t', 'r', 'A', 'B', 'C'].forEach(function (u) { U[u] = gl.getUniformLocation(p, u); });
    var cur = get().map(function (c) { return c.slice(); }), on = false, last = 0;
    var fr = function (now) {
      if (!on) return; requestAnimationFrame(fr);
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
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) start(); }, { rootMargin: '200px' }).observe(st); else { vis = true; start(); }
  }

  // everything below the showroom: four cards, two ways in, the steps and one list of details. The long versions stay behind buttons
  var pl = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/><path class="v" d="M12 5v14"/></svg>';
  var tap = function (k) { var f = window.__funnal; if (f && f.play) try { f.play(k); } catch (e) { } };
  var mk = function (id, c, h) { var s = d.createElement('section'); s.className = 'fn-wrap fn-sec ' + c; s.id = id; s.setAttribute('aria-labelledby', id + '-t'); s.innerHTML = h; return s; };
  var head = function (id, a, b) { return '<h2 class="fn-sh" id="' + id + '-t">' + a + ' <span><i>\u00b7 </i>' + b + '</span></h2>'; };

  function parts(after) {
    var C = [
      ['Quotes in a few taps', 'Priced from your own list and sent as a branded PDF. You\u2019ll know the moment it\u2019s opened.', '<div class="cy-q"><p><span>Garden room</span><b>' + gbp(14900) + '</b></p><p><span>Fitting</span><b>' + gbp(3500) + '</b></p><footer data-t="18400">' + gbp(18400) + '</footer><em>' + svg('ok') + 'Opened just now</em></div>'],
      ['It chases, so you don\u2019t', 'Instant replies, reminders, quote follow-ups and review requests all send themselves.', '<div class="cy-g">' + ['Instant reply', 'Quote follow-up', 'Review request'].map(function (x, i) { return '<p style="--i:' + i + '">' + x + '<i></i></p>'; }).join('') + '</div>'],
      ['The right screen for everyone', 'Each person gets their own login and sees only what they need. The office sees every booking. The team sees today\u2019s jobs.', '<div class="cy-g">' + [['O', 'Owner'], ['A', 'Office'], ['T', 'Team']].map(function (x, i) { return '<p style="--i:' + i + '" class="w' + i + '"><u>' + x[0] + '</u>' + x[1] + '</p>'; }).join('') + '</div>'],
      ['Your business, in your pocket', 'It works on the phone you already have, wherever the job is.', '<div class="cy-f"><span></span><b>9:41</b>' + [['web', 'New enquiry'], ['ok', 'Quote accepted']].map(function (x, i) { return '<p style="--i:' + i + '"><i>' + svg(x[0]) + '</i>' + x[1] + '</p>'; }).join('') + '</div>']];
    var s = mk('parts', 'cy-p', head('parts', 'What it does', 'The busy work, done.') + '<div class="cy-r">' + C.map(function (c, i) {
      return '<article class="cy-c cy-c' + i + '"><h3>' + c[0] + '</h3><div class="cy-a" aria-hidden="true">' + c[2] + '</div><div class="cy-m" id="cy-m' + i + '"><p>' + c[1] + '</p></div><button type="button" class="cy-b" aria-expanded="false" aria-controls="cy-m' + i + '" aria-label="Read more: ' + c[0] + '"><span>Read more</span>' + pl + '</button></article>';
    }).join('') + '</div>');
    after.after(s);
    Array.prototype.forEach.call(s.querySelectorAll('.cy-c'), function (t) {
      var ok = false, b = t.querySelector('.cy-b'), n = t.querySelector('[data-t]');
      b.addEventListener('click', function () { var o = !t.classList.contains('on'); t.classList.toggle('on', o); b.setAttribute('aria-expanded', o); b.firstChild.textContent = o ? 'Close' : 'Read more'; b.setAttribute('aria-label', b.firstChild.textContent + ': ' + t.querySelector('h3').textContent); tap(o ? 'open' : 'close'); });
      seen(t, function (v) { if (!v || ok) return; ok = true; t.classList.add('go'); if (n) setTimeout(function () { count(n, 18400, gbp, 1100); }, 500); }, .4);
    });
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
