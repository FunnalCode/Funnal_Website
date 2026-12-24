// CRM Systems page: hero cards, the glass showroom (one system, five looks) and the parts grid. Loaded only on /crm-systems.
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
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href$="/crm-systems-demo"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); app({ b: 'trades', v: 'today', from: a.getBoundingClientRect() }); });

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
    var launch = function () { var r = st.getBoundingClientRect(); busy = true; app({ b: S[si][0], v: 'today', from: r }); };
    window.addEventListener('resize', slide); if (d.fonts && d.fonts.ready) d.fonts.ready.then(slide); go.addEventListener('click', launch); lv.addEventListener('click', launch); paint();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) start(); }, { rootMargin: '200px' }).observe(st); else { vis = true; start(); }
  }

  function parts() {
    var old = null; Array.prototype.forEach.call(d.querySelectorAll('main section'), function (s) { var h = s.querySelector('h2'); if (h && /^What.s inside/.test(h.textContent.trim())) old = s; });
    if (!old || d.getElementById('parts')) return;
    var sec = d.createElement('section'); sec.className = 'fn-wrap fn-sec cx-p'; sec.id = 'parts'; sec.setAttribute('aria-labelledby', 'cxp-h');
    var tile = function (c, h, p, art) { return '<article class="cx-t ' + c + '"><div class="cx-tt"><h3>' + h + '</h3><p>' + p + '</p></div><div class="cx-a" aria-hidden="true">' + art + '</div></article>'; };
    sec.innerHTML = '<h2 class="fn-sh" id="cxp-h">What\u2019s inside <span>\u00b7 Built from the parts you need.</span></h2><div class="cx-be">' +
      tile('t1', 'Quotes in a few taps', 'Priced from your own list. You\u2019ll know the moment it\u2019s opened.', '<div class="cx-pa"><header><i></i><span>Quote Q-2741</span></header>' + [['Garden room, 4 \u00d7 3m', 14900], ['Lighting pack', 1250], ['Delivery and fitting', 2250]].map(function (x, i) { return '<p style="--i:' + i + '"><span>' + x[0] + '</span><b>' + gbp(x[1]) + '</b></p>'; }).join('') + '<footer><span>Total</span><b data-t="18400">' + gbp(18400) + '</b></footer></div><span class="cx-op">' + svg('ok') + 'Opened just now</span>') +
      tile('t2', 'It chases, so you don\u2019t', 'Replies, reminders and review requests send themselves.', ['Instant reply', 'Reminder, day before', 'Quote follow-up', 'Review request'].map(function (x, i) { return '<p class="cx-tg" style="--i:' + i + '"><span>' + x + '</span><i></i></p>'; }).join('')) +
      tile('t3', 'The right screen for each person', 'Everyone gets a login. Everyone sees only what they need.', [['A', 'Office', 'Leads, quotes, calendar'], ['M', 'Owner', 'Everything, plus the numbers'], ['R', 'On site', 'Today\u2019s jobs']].map(function (x, i) { return '<div class="cx-lg" style="--i:' + i + '"><i>' + x[0] + '</i><p><b>' + x[1] + '</b><span>' + x[2] + '</span></p></div>'; }).join('')) +
      tile('t4', 'Your business, in your pocket', 'Works on the phone you already have, wherever the job is.', '<div class="cx-fo"><span></span><b>9:41</b>' + [['web', 'New enquiry', 'Sarah M. \u00b7 Garden room'], ['ok', 'Quote accepted', 'Lane End Farm'], ['ph', 'Call back at 2pm', 'Dev P. \u00b7 Staircase']].map(function (x, i) { return '<div style="--i:' + i + '"><i>' + svg(x[0]) + '</i><p><b>' + x[1] + '</b><small>' + x[2] + '</small></p></div>'; }).join('') + '</div>') + '</div>';
    old.parentNode.insertBefore(sec, old); old.hidden = true;
    Array.prototype.forEach.call(sec.querySelectorAll('.cx-t'), function (t) { var go = false; seen(t, function (v) { if (!v || go) return; go = true; t.classList.add('cx-go'); var n = t.querySelector('[data-t]'); if (n) setTimeout(function () { count(n, 18400, gbp, 1100); }, 700); }, .35); });
  }
  function go() { hero(); room(); parts(); }
  if (d.readyState === 'complete') go(); else d.addEventListener('DOMContentLoaded', function () { setTimeout(go, 0); });
})();
