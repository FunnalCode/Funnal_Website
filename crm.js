// CRM Systems page: hero cards, the glass showroom (one system, three looks) and the parts grid. Loaded only on /crm-systems.
(function () {
  var d = document, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ic = {
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>', ph: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[k] + '</svg>'; };
  // sample businesses: same screens, different colours, stages and words
  var S = [
    { t: 'Venues', n: 'Your Venue', c: [[.13, .035, .075], [.44, .13, .22], [.95, .62, .58]], a: '#F3B6AE', p: ['#F3B6AE', '#EBCB9B', '#C9A7C7', '#FFF6F2'],
      st: ['Enquiry', 'Viewing', 'Offer', 'Booked'], k: ['Enquiries this week', 'Offers out', 'Dates booked'], v: [23, 48600, 11],
      l: [['Amy & Tom', 'Summer wedding', 6800], ['Priya & Dan', 'Barn, 120 guests', 9200], ['Hughes party', '60th birthday', 2400], ['Ellie & Jo', 'Winter wedding', 7450], ['Northline Ltd', 'Away day', 3100], ['Grace & Sam', 'Marquee', 8300], ['Kay & Liam', 'Micro wedding', 3900]],
      e: ['Viewing', 'Tasting', 'Wedding', 'Call', 'Set-up'], q: 'Hi! Is Saturday 14 August still free?', r: 'Hi Amy, it is. Here are three viewing times to pick from.' },
    { t: 'Trades', n: 'Your Workshop', c: [[.03, .07, .12], [.10, .27, .42], [.45, .78, .90]], a: '#8CCBE6', p: ['#8CCBE6', '#F2C063', '#F08D6B', '#F4F8FA'],
      st: ['Lead', 'Survey', 'Quoted', 'Won'], k: ['Leads this week', 'Quotes out', 'Jobs won'], v: [31, 72400, 14],
      l: [['Sarah M.', 'Garden room', 18400], ['Oakfield Rd', 'New kitchen', 12600], ['Dev P.', 'Oak staircase', 5200], ['Lane End Farm', 'Barn doors', 7900], ['Mrs Shaw', 'Fitted shelves', 1850], ['Mill Lofts', 'Six windows', 9300], ['J. Barker', 'Porch', 4100]],
      e: ['Survey', 'Fitting', 'Delivery', 'Call', 'Sign-off'], q: 'Hello, could you quote for a garden room?', r: 'Hi Sarah, yes. When suits for a quick survey?' },
    { t: 'Clinics', n: 'Your Clinic', c: [[.025, .085, .07], [.09, .32, .25], [.66, .90, .70]], a: '#A6E0BE', p: ['#A6E0BE', '#F3DDA2', '#9CC7D8', '#F4FBF6'],
      st: ['Enquiry', 'Call back', 'Consult', 'Booked'], k: ['Enquiries this week', 'Plans out', 'Booked in'], v: [42, 16200, 27],
      l: [['Hannah R.', 'First visit', 95], ['Joe T.', 'Follow-up', 60], ['Marcus L.', 'Six-week plan', 540], ['Beth W.', 'First visit', 95], ['Anya K.', 'Membership', 420], ['The Coopers', 'Family plan', 780], ['Rob F.', 'Consultation', 120]],
      e: ['Consult', 'Review', 'New', 'Call', 'Admin'], q: 'Do you have anything free this Thursday?', r: 'Hi Hannah, 10:30 or 2:15 are open. Tap to book.' }
  ];
  var gbp = function (n) { return '\u00a3' + Math.round(n).toLocaleString('en-GB'); };
  var ini = function (s) { return s.split(/[ .&]+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(''); };
  function count(el, to, f, ms) {
    if (still) { el.textContent = f(to); return; }
    var t0 = performance.now();
    (function go(t) { var k = Math.max(0, Math.min(1, (t - t0) / (ms || 1300))); k = 1 - Math.pow(1 - k, 4); el.textContent = f(to * k); if (k < 1 && el.isConnected) requestAnimationFrame(go); })(t0);
  }
  var V = {
    Overview: function (s) {
      return '<div class="cx-kp">' + s.k.map(function (k, i) { return '<div class="cx-g" style="--i:' + i + '"><span>' + k + '</span><b data-n="' + s.v[i] + '"' + (i === 1 ? ' data-m' : '') + '>0</b></div>'; }).join('') + '</div>' +
        '<div class="cx-ov"><div class="cx-g cx-ch" style="--i:3"><span>Enquiries, last 12 weeks</span><svg viewBox="0 0 600 190" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a)" stop-opacity=".42"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient></defs><path class="cx-fill" d="M0 150C40 140 60 118 110 122S180 152 220 128 290 62 340 78 420 118 460 84 540 22 600 30V190H0Z" fill="url(#cxf)"/><path class="cx-ln" pathLength="1" d="M0 150C40 140 60 118 110 122S180 152 220 128 290 62 340 78 420 118 460 84 540 22 600 30"/></svg></div>' +
        '<div class="cx-g cx-rg" style="--i:4"><span>Replied within 5 minutes</span><div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="cx-arc" cx="50" cy="50" r="42" pathLength="1"/></svg><b data-n="96" data-pc>0</b></div></div>' +
        '<div class="cx-g cx-hot" style="--i:5"><span>Waiting on you</span>' + s.l.slice(0, 5).map(function (x) { return '<p><i>' + ini(x[0]) + '</i><em>' + x[0] + '<small>' + x[1] + '</small></em><b>' + gbp(x[2]) + '</b></p>'; }).join('') + '</div></div>';
    },
    Pipeline: function (s) {
      var m = [[0, 1], [2, 3], [4, 5], [6]], c = function (x, k, i, cl) { return '<div class="cx-cd ' + (cl || '') + '" style="--c:' + s.p[k] + ';--i:' + i + '"><b>' + x[0] + '</b><span>' + x[1] + '</span><em>' + gbp(x[2]) + '</em></div>'; }, n = 0;
      return '<div class="cx-pl">' + m.map(function (g, k) {
        return '<div class="cx-co"><h4><i style="background:' + s.p[k] + '"></i>' + s.st[k] + '</h4>' + (k === 3 ? c(s.l[4], 3, 0, 'cx-in') : '') + g.map(function (j) { return c(s.l[j], k, n++, j === 4 ? 'cx-out' : ''); }).join('') + '</div>';
      }).join('') + '</div><div class="cx-to">' + svg('ok') + s.l[4][0] + ' moved to ' + s.st[3] + '</div>';
    },
    Calendar: function (s) {
      var D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], E = [[0, 0, 2, 0], [0, 3, 2, 1], [1, 1, 2, 3], [1, 4, 1, 0], [2, 0, 1, 1], [2, 2, 3, 2], [3, 0, 2, 3], [3, 3, 2, 0], [4, 1, 3, 2], [4, 5, 1, 4]];
      return '<div class="cx-cal"><div class="cx-hd">' + D.map(function (x, i) { return '<span' + (i === 2 ? ' class="on"' : '') + '>' + x + '</span>'; }).join('') + '</div><div class="cx-gr">' + E.map(function (e, i) {
        return '<div class="cx-ev" style="grid-column:' + (e[0] + 1) + ';grid-row:' + (e[1] + 1) + '/span ' + e[2] + ';--c:' + s.p[e[3] % 4] + ';--i:' + i + '"><b>' + s.e[e[3]] + '</b>' + (e[2] > 1 ? '<span>' + s.l[i % 7][0] + '</span>' : '') + '</div>';
      }).join('') + '<i class="cx-now"></i></div></div>';
    },
    Inbox: function (s) {
      var k = ['web', 'ig', 'ph', 'mail'], w = ['Website form', 'Instagram', 'Missed call', 'Email'];
      return '<div class="cx-ib"><div class="cx-li">' + k.map(function (x, i) { return '<div class="cx-g cx-ro' + (i ? '' : ' on') + '" style="--i:' + i + '"><i>' + svg(x) + '</i><p><b>' + s.l[i][0] + '</b><span>' + w[i] + '</span></p><em>' + ['now', '4m', '18m', '1h'][i] + '</em></div>'; }).join('') + '</div>' +
        '<div class="cx-g cx-th" style="--i:2"><p class="cx-q">' + s.q + '</p><p class="cx-ty" aria-hidden="true"><i></i><i></i><i></i></p><p class="cx-r">' + s.r + '</p><p class="cx-se">' + svg('ok') + 'Replied in 40 seconds, automatically</p></div></div>';
    }
  };
  var N = Object.keys(V);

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
    var run = silk(b.firstChild, function () { return S[1].c; }); if (run) seen(z, run);
  }

  function room() {
    var how = d.getElementById('how') || null, first = d.querySelector('main section'); if (!first || d.getElementById('showroom')) return;
    var sec = d.createElement('section'); sec.className = 'fn-wrap fn-sec cx'; sec.id = 'showroom'; sec.setAttribute('aria-labelledby', 'cx-h');
    sec.innerHTML = '<div class="cx-hdr"><h2 class="fn-sh" id="cx-h">One system <span>\u00b7 Dressed for your business.</span></h2><div class="cx-sk" role="group" aria-label="Choose a type of business">' + S.map(function (s, i) { return '<button type="button" aria-pressed="' + !i + '">' + s.t + '</button>'; }).join('') + '</div></div>' +
      '<div class="cx-st"><canvas aria-hidden="true"></canvas><div class="cx-w"><div class="cx-tp"><span class="cx-lo" aria-hidden="true"></span><b class="cx-nm"></b><div class="cx-nv" role="group" aria-label="Choose a screen"><i aria-hidden="true"></i>' + N.map(function (n, i) { return '<button type="button" aria-pressed="' + !i + '">' + n + '</button>'; }).join('') + '</div><button type="button" class="cx-go"><span>Open it</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button></div><div class="cx-bd"></div></div></div>' +
      '<div class="cx-ft"><p>These really work. Open one, send yourself an enquiry, price it and win it. The customers are made up.</p><button type="button" class="fn-cta cx-big"></button></div>';
    first.parentNode.insertBefore(sec, first.nextSibling);
    var st = sec.querySelector('.cx-st'), bd = sec.querySelector('.cx-bd'), nm = sec.querySelector('.cx-nm'), nv = sec.querySelector('.cx-nv'), pill = nv.querySelector('i'), nb = nv.querySelectorAll('button'), sb = sec.querySelectorAll('.cx-sk button');
    var big = sec.querySelector('.cx-big'), si = 0, vi = 0, auto = !still, vis = false, tm = 0;
    var place = function () { var b = nb[vi]; pill.style.width = b.offsetWidth + 'px'; pill.style.transform = 'translateX(' + b.offsetLeft + 'px)'; if (nv.scrollWidth > nv.clientWidth) nv.scrollTo({ left: b.offsetLeft - 30, behavior: still ? 'auto' : 'smooth' }); };
    var draw = function () {
      var s = S[si]; st.style.setProperty('--a', s.a);
      st.style.setProperty('--d', 'rgb(' + s.c[0].map(function (x) { return Math.round(x * 255); }) + ')'); st.style.setProperty('--m', 'rgb(' + s.c[1].map(function (x) { return Math.round(x * 255); }) + ')');
      nm.textContent = s.n; big.textContent = 'Open the ' + s.t.toLowerCase() + ' CRM';
      bd.innerHTML = '<div class="cx-v cx-v' + vi + '">' + V[N[vi]](s) + '</div>';
      Array.prototype.forEach.call(nb, function (b, i) { b.setAttribute('aria-pressed', i === vi); }); Array.prototype.forEach.call(sb, function (b, i) { b.setAttribute('aria-pressed', i === si); });
      Array.prototype.forEach.call(bd.querySelectorAll('[data-n]'), function (e) { count(e, +e.getAttribute('data-n'), e.hasAttribute('data-m') ? gbp : function (n) { return Math.round(n) + (e.hasAttribute('data-pc') ? '%' : ''); }); });
      var pl = bd.querySelector('.cx-pl'); if (pl && pl.scrollWidth > pl.clientWidth + 4 && !still) setTimeout(function () { if (pl.isConnected) pl.scrollTo({ left: pl.scrollWidth, behavior: 'smooth' }); }, 1500);
      place();
    };
    var next = function () { clearTimeout(tm); if (auto && vis) tm = setTimeout(function () { vi++; if (vi === N.length) { vi = 0; si = (si + 1) % S.length; } draw(); next(); }, 4800); };
    Array.prototype.forEach.call(nb, function (b, i) { b.addEventListener('click', function () { auto = false; clearTimeout(tm); vi = i; draw(); }); });
    Array.prototype.forEach.call(sb, function (b, i) { b.addEventListener('click', function () { auto = false; clearTimeout(tm); si = i; draw(); }); });
    var launch = function () { auto = false; clearTimeout(tm); app({ b: ['venues', 'trades', 'clinics'][si], v: ['today', 'pipe', 'cal', 'inbox'][vi], from: st.getBoundingClientRect() }); };
    big.addEventListener('click', launch); sec.querySelector('.cx-go').addEventListener('click', launch); bd.addEventListener('click', launch);
    if ('IntersectionObserver' in window) { var w = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { w.disconnect(); load(); } }, { rootMargin: '300px' }); w.observe(st); }
    draw(); window.addEventListener('resize', place, { passive: true }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(place);
    var run = silk(st.querySelector('canvas'), function () { return S[si].c; }); var begun = false;
    seen(st, function (v) { if (run) run(v); });
    seen(st, function (v) { vis = v; if (v && !begun) { begun = true; draw(); } next(); }, .25);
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
