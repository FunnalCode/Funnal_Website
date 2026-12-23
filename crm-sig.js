// The showpieces inside the example CRMs: a wedding day, a live town map and a figure made of light. Canvas 2D, drawn only while on screen.
(function () {
  if (window.FnlSig) return;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mix = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  var hx = function (s) { return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; };
  var css = function (c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')'; };
  var rnd = function (n) { var s = n; return function () { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; };
  var sm = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // a canvas that fills its box, redraws at about 30 frames a second and rests when hidden
  function stage(el, draw) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), on = true, last = 0, W = 0, H = 0, vis = true, io; cv.setAttribute('aria-hidden', 'true'); el.insertBefore(cv, el.firstChild);
    var fr = function (now) {
      if (!on) return; if (!cv.isConnected) { on = false; return; } requestAnimationFrame(fr); if (now - last < 31 || document.hidden || !vis) return; var dt = Math.min(.1, (now - last) / 1000); last = now;
      var r = Math.min(2, window.devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      if (W !== w || H !== h) { W = w; H = h; cv.width = w * r; cv.height = h * r; } g.setTransform(r, 0, 0, r, 0, 0); draw(g, w, h, now / 1000, dt);
    };
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; }); io.observe(el); }
    requestAnimationFrame(fr); return { cv: cv, stop: function () { on = false; if (io) io.disconnect(); } };
  }

  /* ---------- a wedding day, sunrise to sparklers ---------- */
  var SKY = [[8, '#9fc3da', '#f8e2cf', '#8fa585', '#c9cfae'], [12, '#79b0d8', '#e3eff3', '#7d9d70', '#b5c993'], [16.5, '#86b2d2', '#f9e3bf', '#88a06b', '#ccc88f'], [19.3, '#5d6296', '#f79b69', '#5d6a5b', '#a98a62'], [20.6, '#252b58', '#a35f78', '#333d4d', '#545064'], [24, '#0c1230', '#2a3565', '#161d33', '#222b46']].map(function (k) { return [k[0]].concat(k.slice(1).map(hx)); });
  function day(el, o) {
    var t = 8, want = o.t || 14, rr = rnd(77), i, G = [], F = [], ST = [], SP = [];
    for (i = 0; i < 46; i++) G.push({ x: .1, y: 0, c: ['#e8c7bd', '#8a94a8', '#c9b48f', '#6d7f74', '#b98d92', '#465066', '#dcd3c4'][i % 7], s: .85 + rr() * .3, p: rr() * 6, k: rr(), a: 0 });
    for (i = 0; i < 90; i++) ST.push([rr(), rr() * .55, rr() * 1.2 + .3, rr() * 6]); for (i = 0; i < 26; i++) F.push([rr(), .62 + rr() * .34, rr() * 6, rr()]);
    var ph = function (h) { return h < 12.8 ? 0 : h < 14.4 ? 1 : h < 16.4 ? 2 : h < 19.3 ? 3 : h < 22.6 ? 4 : 5; };
    var spot = function (g, i, p, u, w, gy, tx, ax) { // where each guest stands at each part of the day, in pixels
      if (p === 0) return i < 5 ? [w * .5 + (i - 2) * 46 * u, gy + (18 + g.k * 22) * u, 1] : [w * .28, gy + 6 * u, 0];
      if (p === 1) { var c = i % 8, r = Math.floor(i / 8); return [ax - (26 + r * (w < 640 ? 15 : 17)) * u, gy + (5 + (c < 4 ? c : c + 1.3) * 6.6) * u, r < 6 ? 1 : 0]; }
      if (p === 2) return [w * .3 + g.k * (tx - w * .3 - 120 * u) + Math.sin(g.p) * 20 * u, gy + (12 + ((i * 37) % 46)) * u, 1];
      if (p === 3) return [tx + ((i % 12) - 5.5) * 17 * u, gy + (3 + Math.floor(i / 12) * 5) * u, .9];
      if (p === 4) return [tx + Math.cos(i * 2.4) * (30 + g.k * 74) * u, gy + (22 + Math.sin(i * 2.4) * 15) * u, 1];
      return [w * (w < 640 ? .08 : .36) + Math.floor(i / 2) * 13 * u, gy + (i % 2 ? 50 : 20) * u, 1];
    };
    var st = stage(el, function (g, w, h, now, dt) {
      t += (want - t) * (still ? 1 : Math.min(1, dt * 2.6)); if (Math.abs(want - t) < .002) t = want;
      var a = 0; while (a < SKY.length - 2 && t > SKY[a + 1][0]) a++; var A = SKY[a], B = SKY[a + 1], k = Math.max(0, Math.min(1, (t - A[0]) / (B[0] - A[0]))), top = mix(A[1], B[1], k), low = mix(A[2], B[2], k), hill = mix(A[3], B[3], k), lawn = mix(A[4], B[4], k), nt = sm(19, 21, t), u = Math.min(h / 340, w / 620 + .18), gy = h * .66, x, y, j, gr;
      gr = g.createLinearGradient(0, 0, 0, gy + 30 * u); gr.addColorStop(0, css(top)); gr.addColorStop(1, css(low)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      if (nt > .05) ST.forEach(function (s) { g.fillStyle = css([255, 246, 226], nt * (.45 + .45 * Math.sin(now * 1.3 + s[3]))); g.fillRect(s[0] * w, s[1] * h, s[2], s[2]); });
      var sun = (t - 7) / 13.2, sx = w * (.06 + .86 * sun), sy = gy - Math.sin(Math.max(0, Math.min(1, sun)) * Math.PI) * gy * .82 + 4, sc = mix([255, 247, 222], [255, 176, 104], sm(16, 19.4, t));
      if (sun < 1.04) { gr = g.createRadialGradient(sx, sy, 2, sx, sy, 190 * u); gr.addColorStop(0, css(sc, .85)); gr.addColorStop(.18, css(sc, .34)); gr.addColorStop(1, css(sc, 0)); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = css(mix(sc, [255, 255, 255], .4)); g.beginPath(); g.arc(sx, sy, 17 * u, 0, 7); g.fill(); }
      if (t > 20) { x = w * (.12 + (t - 20) * .05); y = gy * (.62 - (t - 20) * .1); g.fillStyle = css([250, 243, 224], nt); g.beginPath(); g.arc(x, y, 13 * u, .5, 4.3); g.arc(x + 6.5 * u, y - 3.5 * u, 11.2 * u, 3.75, 1.05, true); g.fill(); }
      for (j = 0; j < 4; j++) { x = ((j * .29 + now * .0035 * (1 + j * .3)) % 1.25 - .12) * w; y = gy * (.17 + j * .13); g.fillStyle = css(mix(low, [255, 255, 255], .55 * (1 - nt)), .5 - nt * .32); for (i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + (i - 2) * 23 * u, y + Math.abs(i - 2) * 3 * u, (30 - Math.abs(i - 2) * 6) * u, (9 - Math.abs(i - 2) * 1.7) * u, 0, 0, 7); g.fill(); } }
      for (j = 0; j < 3; j++) { g.fillStyle = css(mix(mix(hill, low, .58 - j * .2), [0, 0, 0], j * .03)); g.beginPath(); g.moveTo(0, h); for (x = 0; x <= w + 12; x += 12) g.lineTo(x, gy - (54 - j * 21) * u - Math.sin(x / (170 - j * 24) / Math.max(.7, u) + j * 2.1) * (17 - j * 4) * u - Math.sin(x / 61 / u + j) * 3 * u); g.lineTo(w, h); g.fill(); }
      gr = g.createLinearGradient(0, gy - 8 * u, 0, h); gr.addColorStop(0, css(lawn)); gr.addColorStop(1, css(mix(lawn, hill, .7))); g.fillStyle = gr; g.beginPath(); g.moveTo(0, gy); g.quadraticCurveTo(w * .5, gy - 15 * u, w, gy + 2 * u); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      for (j = 0; j < 7; j++) { g.fillStyle = css(mix(lawn, [255, 255, 255], .1), .13 * (1 - nt)); g.beginPath(); x = w * (j / 7); g.moveTo(x, gy - 4 * u); g.lineTo(x + w * .045, gy - 5 * u); g.lineTo(x * 1.25 - w * .06, h); g.lineTo(x * 1.25 - w * .15, h); g.fill(); }
      var nar = w < 640, bx = nar ? -84 * u : Math.max(16 * u, w * .055), tx = nar ? w - 58 * u : w - Math.max(152 * u, w * .19), ax = nar ? w * .5 : Math.max(w * .55, bx + 262 * u); if (!nar && ax > tx - 116 * u) ax = tx - 116 * u;
      var tree = function (x, y, s, q) { var c = mix(hill, [24, 44, 30], .34); g.fillStyle = css(mix(c, [60, 40, 30], .5)); g.fillRect(x - 3 * s, y - 34 * s, 6 * s, 36 * s); [[0, -62, 27], [-19, -48, 21], [19, -46, 22], [-8, -78, 19], [11, -74, 18]].forEach(function (b, i) { g.fillStyle = css(mix(c, sc, (i > 2 ? .2 : .06) * (1 - nt))); g.beginPath(); g.arc(x + b[0] * s + Math.sin(now * .7 + q + i) * .9, y + b[1] * s, b[2] * s, 0, 7); g.fill(); }); };
      tree(bx + 226 * u, gy + 3 * u, u * (nar ? .8 : 1.05), 0); tree(w * .985, gy + 2 * u, u * 1.2, 2); if (w > 900) tree(w * .5, gy - 5 * u, u * .62, 4);
      // the barn
      var bw = 176 * u, bh = 56 * u, by = gy + 10 * u, wall = mix(mix([222, 205, 180], low, .22), [32, 36, 62], nt * .74), roof = mix(mix([112, 92, 84], top, .16), [18, 22, 44], nt * .7), lit = Math.max(nt, .12);
      g.fillStyle = css(wall); g.fillRect(bx, by - bh, bw, bh); g.fillStyle = css(mix(wall, [0, 0, 0], .1)); g.fillRect(bx, by - 7 * u, bw, 7 * u);
      g.fillStyle = css(roof); g.beginPath(); g.moveTo(bx - 9 * u, by - bh + 2 * u); g.lineTo(bx + 15 * u, by - bh - 43 * u); g.lineTo(bx + bw - 15 * u, by - bh - 43 * u); g.lineTo(bx + bw + 9 * u, by - bh + 2 * u); g.fill(); g.strokeStyle = css(mix(roof, [255, 255, 255], .14)); g.lineWidth = u; for (j = 1; j < 5; j++) { g.beginPath(); g.moveTo(bx - 9 * u + j * 4.8 * u, by - bh + 2 * u - j * 9 * u); g.lineTo(bx + bw + 9 * u - j * 4.8 * u, by - bh + 2 * u - j * 9 * u); g.stroke(); }
      g.fillStyle = css(roof); g.fillRect(bx + bw * .5 - 9 * u, by - bh - 58 * u, 18 * u, 16 * u); g.beginPath(); g.moveTo(bx + bw * .5 - 13 * u, by - bh - 57 * u); g.lineTo(bx + bw * .5, by - bh - 72 * u); g.lineTo(bx + bw * .5 + 13 * u, by - bh - 57 * u); g.fill();
      var glow = css(mix([112, 128, 134], [255, 206, 122], lit)), arch = function (x, w2, h2) { g.beginPath(); g.moveTo(x - w2 / 2, by); g.lineTo(x - w2 / 2, by - h2 + w2 / 2); g.arc(x, by - h2 + w2 / 2, w2 / 2, Math.PI, 0); g.lineTo(x + w2 / 2, by); g.fill(); };
      [[.5, 38, 47], [.17, 20, 34], [.83, 20, 34]].forEach(function (b) { g.fillStyle = css(mix(wall, [255, 255, 255], .3)); arch(bx + bw * b[0], (b[1] + 5) * u, (b[2] + 3) * u); g.fillStyle = glow; arch(bx + bw * b[0], b[1] * u, b[2] * u); g.fillStyle = css(mix(wall, [255, 255, 255], .3)); g.fillRect(bx + bw * b[0] - .8 * u, by - b[2] * u, 1.6 * u, b[2] * u); });
      if (nt > .1) { gr = g.createRadialGradient(bx + bw / 2, by, 4, bx + bw / 2, by, 130 * u); gr.addColorStop(0, css([255, 200, 120], .4 * nt)); gr.addColorStop(1, css([255, 200, 120], 0)); g.fillStyle = gr; g.fillRect(bx - 60 * u, by - 90 * u, bw + 120 * u, 190 * u); }
      // the marquee
      var mk = mix(mix([255, 251, 240], low, .2), [70, 66, 100], nt * .45), tw = 236 * u, ty = gy + 13 * u; mk = mix(mk, [255, 214, 146], nt * .55);
      if (nt > .1) { gr = g.createRadialGradient(tx, ty - 20 * u, 10, tx, ty - 20 * u, 190 * u); gr.addColorStop(0, css([255, 196, 112], .5 * nt)); gr.addColorStop(1, css([255, 196, 112], 0)); g.fillStyle = gr; g.fillRect(tx - 200 * u, ty - 200 * u, 400 * u, 330 * u); }
      g.fillStyle = css(mix(mk, [96, 78, 70], .3 + .1 * (1 - nt))); g.fillRect(tx - tw / 2 + 10 * u, ty - 32 * u, tw - 20 * u, 33 * u); if (nt > .1) { gr = g.createLinearGradient(0, ty - 32 * u, 0, ty); gr.addColorStop(0, css([255, 220, 150], nt)); gr.addColorStop(1, css([226, 142, 84], nt)); g.fillStyle = gr; g.fillRect(tx - tw / 2 + 10 * u, ty - 32 * u, tw - 20 * u, 33 * u); }
      g.fillStyle = css(mk); g.beginPath(); g.moveTo(tx - tw / 2, ty - 26 * u); [-78, 0, 78].forEach(function (p, i) { var px = tx + p * u, ht = (i === 1 ? 92 : 80) * u, v = px + 39 * u; g.quadraticCurveTo(px - 13 * u, ty - 42 * u, px, ty - ht); if (i < 2) g.quadraticCurveTo(px + 13 * u, ty - 47 * u, v, ty - 45 * u); else g.quadraticCurveTo(px + 13 * u, ty - 42 * u, tx + tw / 2, ty - 26 * u); }); g.lineTo(tx + tw / 2, ty - 21 * u); for (j = 12; j > 0; j--) { x = tx - tw / 2 + tw * (j - 1) / 12; g.quadraticCurveTo(x + tw / 24, ty - 15 * u, x, ty - 21 * u); } g.fill();
      g.strokeStyle = css(mix(mk, [120, 100, 90], .28), .55); g.lineWidth = .8 * u; [-78, 0, 78].forEach(function (p, i) { for (j = -2; j < 3; j++) { g.beginPath(); g.moveTo(tx + p * u, ty - (i === 1 ? 90 : 78) * u); g.quadraticCurveTo(tx + (p + j * 5) * u, ty - 44 * u, tx + (p + j * 17) * u, ty - 24 * u); g.stroke(); } var fl = Math.sin(now * 3 + i) * 2 * u; g.fillStyle = css(mix([222, 160, 140], [255, 220, 180], nt * .4)); g.beginPath(); g.moveTo(tx + p * u, ty - (i === 1 ? 108 : 96) * u); g.quadraticCurveTo(tx + (p + 9) * u, ty - (i === 1 ? 108 : 96) * u + fl, tx + (p + 17) * u, ty - (i === 1 ? 102 : 90) * u); g.lineTo(tx + p * u, ty - (i === 1 ? 97 : 85) * u); g.fill(); });
      g.strokeStyle = css(mix(mk, [90, 70, 60], .5), .8); g.lineWidth = 1.5 * u; [-1, -.34, .34, 1].forEach(function (p) { g.beginPath(); g.moveTo(tx + p * (tw / 2 - 5 * u), ty - 22 * u); g.lineTo(tx + p * (tw / 2 - 5 * u), ty + u); g.stroke(); });
      // flower arch and chairs
      var fa = sm(8.6, 10, t) * (1 - sm(16.6, 17.6, t) * .0), ay = gy + 24 * u; g.strokeStyle = css(mix([150, 116, 84], [40, 38, 60], nt * .6)); g.lineWidth = 2 * u; g.beginPath(); g.arc(ax, ay - 36 * u, 17 * u, Math.PI, 0); g.moveTo(ax - 17 * u, ay - 36 * u); g.lineTo(ax - 17 * u, ay); g.moveTo(ax + 17 * u, ay - 36 * u); g.lineTo(ax + 17 * u, ay); g.stroke();
      for (j = 0; j < 30; j++) { var an = Math.PI * (j / 29), on = j / 30 < fa ? 1 : 0; if (!on) continue; g.fillStyle = css(mix(hx(['#f2c4b6', '#fff3ea', '#e59d92', '#9db28a', '#f7dcc5'][j % 5]), [40, 40, 70], nt * .5)); g.beginPath(); g.arc(ax + Math.cos(an) * -17 * u + Math.sin(j * 9) * 2.4 * u, ay - 36 * u - Math.sin(an) * 17 * u + Math.cos(j * 5) * 2.4 * u, (2.3 + (j % 3)) * u, 0, 7); g.fill(); }
      // festoon lights
      var L = [[bx + bw - 6 * u, by - bh + u], [bx + 226 * u, gy - 70 * u], [Math.min(ax, tx - 128 * u), gy - 66 * u], [tx - 78 * u, ty - 78 * u]]; for (i = 0; i < 3; i++) { var p0 = L[i], p1 = L[i + 1], n = Math.max(5, Math.round((p1[0] - p0[0]) / (17 * u))); g.strokeStyle = css([60, 48, 48], .5); g.lineWidth = .8 * u; g.beginPath(); for (j = 0; j <= n; j++) { x = p0[0] + (p1[0] - p0[0]) * j / n; y = p0[1] + (p1[1] - p0[1]) * j / n + Math.sin(j / n * Math.PI) * 19 * u; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); for (j = 1; j < n; j++) { x = p0[0] + (p1[0] - p0[0]) * j / n; y = p0[1] + (p1[1] - p0[1]) * j / n + Math.sin(j / n * Math.PI) * 19 * u + 3 * u; if (nt > .04) { g.fillStyle = css([255, 200, 112], nt * (.2 + .05 * Math.sin(now * 4 + j * 2))); g.beginPath(); g.arc(x, y, 8 * u, 0, 7); g.fill(); } g.fillStyle = css(mix([246, 238, 220], [255, 232, 176], nt)); g.beginPath(); g.arc(x, y, 2 * u, 0, 7); g.fill(); } }
      // people
      var P = ph(t), man = function (x, y, s, c, bob) { g.fillStyle = css([0, 0, 0], .13); g.beginPath(); g.ellipse(x, y, 4 * s, 1.5 * s, 0, 0, 7); g.fill(); y -= bob; g.fillStyle = c; g.beginPath(); g.moveTo(x - 2.8 * s, y); g.lineTo(x - 1.9 * s, y - 9.5 * s); g.quadraticCurveTo(x, y - 12 * s, x + 1.9 * s, y - 9.5 * s); g.lineTo(x + 2.8 * s, y); g.fill(); g.fillStyle = css(mix([238, 200, 172], [90, 76, 100], nt * .45)); g.beginPath(); g.arc(x, y - 13 * s, 2.2 * s, 0, 7); g.fill(); };
      var Z = G.map(function (q, i) { var s = spot(q, i, P, u, w, gy, tx, ax); if (!q.go) { q.x = s[0]; q.y = s[1]; q.go = 1; } var v = Math.min(1, dt * (1.1 + q.k)); q.x += (s[0] - q.x) * v; q.y += (s[1] - q.y) * v; q.a += (s[2] - q.a) * Math.min(1, dt * 2.4); return [q.x, q.y, q, 0]; });
      if (P) { var ce = P === 1 ? [ax, ay + 4 * u] : P === 2 ? [w * .5, gy + 34 * u] : P === 3 ? [tx, ty + 3 * u] : P === 4 ? [tx, gy + 30 * u] : [w * (nar ? .08 : .36) + ((now * 16 * u) % (24 * 13 * u)), gy + 37 * u]; el._c = el._c || ce.slice(); el._c[0] += (ce[0] - el._c[0]) * Math.min(1, dt * (P === 5 ? 6 : 1.6)); el._c[1] += (ce[1] - el._c[1]) * Math.min(1, dt * 1.6); Z.push([el._c[0] - 3.4 * u, el._c[1], 0, 1], [el._c[0] + 3.4 * u, el._c[1] + .1, 0, 2]); }
      Z.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (z, i) { var q = z[2], s = u * (q ? q.s : 1.25) * 1.08, bob = P === 4 && !still ? Math.abs(Math.sin(now * 5 + (q ? q.p : 0))) * 2.6 * u : 0; if (q) { if (q.a < .03) return; g.globalAlpha = q.a; man(z[0], z[1], s, css(mix(hx(q.c), [30, 32, 60], nt * .5)), bob); g.globalAlpha = 1; if (P === 5) { x = z[0] + 5 * u; y = z[1] - 16 * u; gr = g.createRadialGradient(x, y, 0, x, y, 15 * u); gr.addColorStop(0, css([255, 236, 170], .9 * q.a)); gr.addColorStop(.25, css([255, 190, 90], .35 * q.a)); gr.addColorStop(1, css([255, 190, 90], 0)); g.fillStyle = gr; g.fillRect(x - 15 * u, y - 15 * u, 30 * u, 30 * u); g.strokeStyle = css([255, 240, 190], .9 * q.a); g.lineWidth = .7 * u; for (j = 0; j < 6; j++) { an = Math.random() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * (3 + Math.random() * 7) * u, y + Math.sin(an) * (3 + Math.random() * 7) * u); g.stroke(); } } } else man(z[0], z[1], s, z[3] === 1 ? css(mix([255, 255, 255], [200, 196, 226], nt * .35)) : css(mix([44, 46, 58], [20, 22, 44], nt)), bob); });
      if (nt > .2 && !still) F.forEach(function (f) { g.fillStyle = css([214, 240, 140], nt * Math.max(0, Math.sin(now * .9 + f[2])) * .8); g.beginPath(); g.arc((f[0] + Math.sin(now * .2 + f[2]) * .02) * w, (f[1] + Math.cos(now * .3 + f[2]) * .02) * h, 1.4, 0, 7); g.fill(); });
      if (t > 13.4 && t < 14.6 && !still) { if (SP.length < 60) SP.push([ax + (Math.random() - .5) * 60 * u, ay - 66 * u, Math.random() * 6, '#' + ['f2c4b6', 'fff3ea', 'e8a79a', 'f7dcc5'][SP.length % 4]]); }
      SP = SP.filter(function (p) { p[1] += dt * 26 * u; p[0] += Math.sin(now * 2 + p[2]) * .5; g.fillStyle = p[3]; g.save(); g.translate(p[0], p[1]); g.rotate(now * 2 + p[2]); g.fillRect(-1.8 * u, -1.1 * u, 3.6 * u, 2.2 * u); g.restore(); return p[1] < ay + 14 * u; });
      if (o.tick) o.tick(t);
    });
    return { stop: st.stop, set: function (h) { want = h; }, jump: function (h) { want = t = h; } };
  }

  /* ---------- a small town, with the vans out in it ---------- */
  function city(el, o) {
    var n = 15, rr = rnd(4211), M = [], x, y, R = [3, 7, 11], isR = function (v) { return R.indexOf(v) >= 0; };
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var road = isR(x) || isR(y), pk = !road && (x > 3 && x < 7 && y > 7 && y < 11); M.push({ x: x, y: y, road: road, park: pk, h: road ? 0 : pk ? 0 : rr() < .16 ? .12 : .3 + rr() * rr() * 1.9, t: rr(), in: .1 + rr() * .08, w: rr() }); }
    var V = [{ c: 0, p: [[3, 13], [3, 7], [7, 7], [7, 3], [11, 3], [11, 7]], q: .3, v: .52 }, { c: 1, p: [[13, 11], [7, 11], [7, 7], [3, 7], [3, 4]], q: .2, v: .46 }, { c: 2, p: [[1, 3], [3, 3], [3, 11], [11, 11]], q: .4, v: .4 }];
    V.forEach(function (v) { v.len = 0; v.seg = v.p.slice(1).map(function (b, i) { var a = v.p[i], l = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); v.len += l; return [a, b, l]; }); });
    var at = function (v, q) { q *= v.len; for (var i = 0; i < v.seg.length; i++) { var s = v.seg[i]; if (q <= s[2] || i === v.seg.length - 1) { var k = Math.min(1, q / s[2]); return [s[0][0] + (s[1][0] - s[0][0]) * k, s[0][1] + (s[1][1] - s[0][1]) * k, s[1][0] !== s[0][0]]; } q -= s[2]; } };
    var sel = 0, T = 0, pins = [];
    if (o.pins) V.forEach(function (v, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ca-pin'; b.setAttribute('data-do', 'van'); b.setAttribute('data-a', i); b.innerHTML = o.pins[i]; el.appendChild(b); pins.push(b); });
    var st = stage(el, function (g, w, h, now, dt) {
      T = Math.min(1, T + dt / 1.5); if (still) T = 1; var acc = o.color(), a = w / n * (w < 560 ? 1.15 : 1) + h / n * 1.05, bx = a, by = a * .5, ox = w * .5, oy = h * .5 - (n * by) / 2 - a * .06; var pr = function (x, y, z) { return [ox + (x - y) * bx * .5, oy + (x + y) * by * .5 - (z || 0) * a * .5 + a * .3]; };
      var poly = function (p, c) { g.fillStyle = c; g.beginPath(); p.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); };
      g.fillStyle = '#121416'; g.fillRect(0, 0, w, h);
      M.forEach(function (c) { var q = [pr(c.x, c.y), pr(c.x + 1, c.y), pr(c.x + 1, c.y + 1), pr(c.x, c.y + 1)]; poly(q, c.road ? '#343a3f' : c.park ? '#29432f' : '#1f2326'); });
      g.setLineDash([a * .12, a * .14]); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = Math.max(1, a * .018); R.forEach(function (r) { var p = pr(r + .5, 0), q = pr(r + .5, n); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); p = pr(0, r + .5); q = pr(n, r + .5); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); });
      V.forEach(function (v) { v.q += dt * v.v / v.len; if (v.q > 1.12) v.q = 0; if (still) v.q = .55; });
      var S = V[sel], line = function (q0, q1) { g.beginPath(); for (var i = 0; i <= 40; i++) { var p = at(S, q0 + (q1 - q0) * i / 40), z = pr(p[0] + .5, p[1] + .5); i ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1]); } }; g.lineCap = g.lineJoin = 'round'; g.setLineDash([]);
      var qs = Math.min(1, S.q); line(0, 1); g.strokeStyle = css(acc, .22); g.lineWidth = a * .2; g.stroke(); line(qs, 1); g.strokeStyle = css(acc, .9); g.lineWidth = a * .075; g.stroke(); g.setLineDash([a * .1, a * .3]); g.lineDashOffset = -now * a * .6; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = a * .035; line(qs, 1); g.stroke(); g.setLineDash([]);
      var end = pr(S.p[S.p.length - 1][0] + .5, S.p[S.p.length - 1][1] + .5), pu = (now * .7) % 1; g.strokeStyle = css(acc, 1 - pu); g.lineWidth = 2; g.beginPath(); g.ellipse(end[0], end[1], a * (.12 + pu * .5), a * (.06 + pu * .25), 0, 0, 7); g.stroke(); g.fillStyle = css(acc); g.beginPath(); g.ellipse(end[0], end[1], a * .12, a * .06, 0, 0, 7); g.fill();
      var box = function (x0, y0, x1, y1, z, c, t, l) { poly([pr(x0, y1, 0), pr(x1, y1, 0), pr(x1, y1, z), pr(x0, y1, z)], css(mix(c, [0, 0, 0], .34))); poly([pr(x1, y0, 0), pr(x1, y1, 0), pr(x1, y1, z), pr(x1, y0, z)], css(mix(c, [0, 0, 0], .52))); poly([pr(x0, y0, z), pr(x1, y0, z), pr(x1, y1, z), pr(x0, y1, z)], css(c)); };
      var W = V.map(function (v, i) { var p = at(v, Math.min(1, v.q)); return { x: p[0], y: p[1], h: p[2], i: i }; });
      M.forEach(function (c) { // painter's order: back to front, vans slotted in as we go
        var k = sm(0, 1, T * 2.1 - (c.x + c.y) / (n * 2)), z = c.h * k;
        if (z > .02) { var b = c.t < .5 ? [68, 75, 82] : [82, 88, 93]; box(c.x + c.in, c.y + c.in, c.x + 1 - c.in, c.y + 1 - c.in, z, b); if (z > .6 && k > .95) { for (var i = 0; i < 3; i++) for (var j = .28; j < z - .15; j += .3) { if (((c.x * 7 + c.y * 13 + i * 5 + Math.round(j * 10)) % 5) > 1) continue; var xx = c.x + c.in + .12 + i * .23; poly([pr(xx, c.y + 1 - c.in, j), pr(xx + .12, c.y + 1 - c.in, j), pr(xx + .12, c.y + 1 - c.in, j + .13), pr(xx, c.y + 1 - c.in, j + .13)], 'rgba(255,206,128,.75)'); } } }
        if (c.park && c.w > .35) { var p = pr(c.x + .5, c.y + .5), s = a * (.1 + c.w * .1) * k; g.fillStyle = '#1c4a35'; g.beginPath(); g.arc(p[0], p[1] - s * 1.3, s, 0, 7); g.fill(); g.fillStyle = '#2c6a4b'; g.beginPath(); g.arc(p[0] - s * .25, p[1] - s * 1.55, s * .7, 0, 7); g.fill(); }
        W.forEach(function (v) { if (Math.round(v.x) !== c.x || Math.round(v.y) !== c.y || T < .5) return; var on = v.i === sel, cc = on ? acc : [226, 230, 232], X = v.x + .5, Y = v.y + .5, l = .34, q = .15; if (on) { var gp = pr(X, Y), gr = g.createRadialGradient(gp[0], gp[1], 0, gp[0], gp[1], a * .8); gr.addColorStop(0, css(acc, .5)); gr.addColorStop(1, css(acc, 0)); g.fillStyle = gr; g.fillRect(gp[0] - a, gp[1] - a, a * 2, a * 2); } if (v.h) box(X - l, Y - q, X + l, Y + q, .34, cc); else box(X - q, Y - l, X + q, Y + l, .34, cc); });
      });
      var vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .68); vg.addColorStop(0, 'rgba(18,20,22,0)'); vg.addColorStop(1, 'rgba(18,20,22,.92)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      pins.forEach(function (b, i) { var v = W[i], p = pr(v.x + .5, v.y + .5, .5), px = Math.max(52, Math.min(w - 52, p[0])), py = Math.max(44, Math.min(h - 16, p[1])); b.style.transform = 'translate(-50%,-100%) translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; b.setAttribute('aria-pressed', i === sel); });
      if (o.tick) o.tick(sel, Math.max(0, 1 - V[sel].q));
    });
    return { stop: st.stop, pick: function (i) { sel = i; if (V[i].q > .85) V[i].q = .1; } };
  }

  /* ---------- a figure made of light ---------- */
  var PTS;
  function human() {
    if (PTS) return PTS; var C = [], add = function (a, b, r, s, m) { C.push([a, b, r, s, 1]); if (m) C.push([[-a[0], a[1], a[2]], [-b[0], b[1], b[2]], r, s, 1]); };
    add([0, 1.625, .005], [0, 1.7, 0], .088, .086); add([0, 1.575, .03], [0, 1.6, .02], .05, .06); add([0, 1.42, -.01], [0, 1.56, 0], .062, .05);
    add([-.115, 1.335, 0], [.115, 1.335, 0], .098, .098); add([-.085, 1.22, .005], [.085, 1.22, .005], .1, .1); add([-.055, 1.08, 0], [.055, 1.08, 0], .096, .096); add([-.08, .945, -.005], [.08, .945, -.005], .1, .1);
    add([.19, 1.395, 0], [.2, 1.375, 0], .062, .06, 1); add([.21, 1.375, 0], [.262, 1.12, -.01], .05, .04, 1); add([.264, 1.1, -.01], [.3, .87, .03], .041, .026, 1); add([.302, .85, .032], [.312, .755, .045], .028, .022, 1);
    add([.088, .9, 0], [.1, .52, .005], .092, .055, 1); add([.1, .5, .005], [.102, .1, -.015], .054, .032, 1); add([.102, .4, -.025], [.102, .33, -.024], .05, .044, 1); add([.103, .05, -.03], [.118, .035, .11], .036, .03, 1);
    var sd = function (x, y, z) { var m = 9, k = .035; for (var i = 0; i < C.length; i++) { var c = C[i], a = c[0], b = c[1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))), dx = px - bx * t, dy = py - by * t, dz = (pz - bz * t) * 1.12, v = Math.sqrt(dx * dx + dy * dy + dz * dz) - (c[2] + (c[3] - c[2]) * t), h = Math.max(k - Math.abs(m - v), 0) / k; m = Math.min(m, v) - h * h * k * .25; } return m; };
    var r = rnd(91), P = []; while (P.length < 8600) { var x = (r() - .5) * .78, y = r() * 1.82, z = (r() - .5) * .34, v = sd(x, y, z); if (Math.abs(v) > .05) continue; var nx, ny, nz; for (var i = 0; i < 3; i++) { v = sd(x, y, z); nx = sd(x + .002, y, z) - v; ny = sd(x, y + .002, z) - v; nz = sd(x, y, z + .002) - v; var l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; x -= nx * v; y -= ny * v; z -= nz * v; } P.push([x, y, z, nx, ny, nz, r()]); }
    return PTS = P;
  }
  var SPOT = { Neck: [0, 1.5, -.05, 2.75], Shoulder: [.2, 1.39, .02, -.35], Back: [0, 1.12, -.1, 3.5], Wrist: [.302, .86, .03, -.3], Hip: [.13, .96, .03, -.55], Knee: [.1, .51, .05, -.4], Ankle: [.102, .1, .0, -.6] };
  function figure(el, o) {
    var P = human(), yaw = -1.6, aim = -.3, sel = o.spot, T = 0, dr = null, free = 0, heal = 0, wantH = 0, B = {}, tl = el.querySelector('.ca-spots');
    Object.keys(SPOT).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-do', 'spot'); b.setAttribute('data-a', k); b.setAttribute('data-f', 's' + k); b.setAttribute('aria-label', k); b.innerHTML = '<i></i><span>' + k + '</span>'; tl.appendChild(b); B[k] = b; });
    aim = SPOT[sel][3];
    var st = stage(el, function (g, w, h, now, dt) {
      T = Math.min(1.25, T + dt / 1.9); if (still) T = 1.25; if (!dr) { if (free > 0) free -= dt; else { var to = aim + Math.sin(now * .55) * .24; yaw += (to - yaw) * Math.min(1, dt * 2.2); } } heal += (wantH - heal) * Math.min(1, dt * 2);
      g.clearRect(0, 0, w, h); var s = Math.min(h / 1.98, w / .95), ox = w / 2, oy = h * .5 + s * .905, cy = Math.cos(yaw), sy = Math.sin(yaw), S = SPOT[sel], pul = .5 + .5 * Math.sin(now * 3.2), scan = T * 1.75, ink = o.ink(), hot = mix([240, 96, 78], o.color(), heal);
      g.fillStyle = css(ink, .07); g.beginPath(); g.ellipse(ox, oy + s * .01, s * .27, s * .05, 0, 0, 7); g.fill(); g.strokeStyle = css(ink, .16); g.lineWidth = 1; [.3, .37].forEach(function (r, i) { g.beginPath(); g.ellipse(ox, oy + s * .01, s * r, s * r * .19, 0, now * .3 + i, now * .3 + i + 4.4); g.stroke(); });
      for (var i = 0; i < P.length; i++) { var p = P[i]; if (p[1] > scan) continue; var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, nz = -p[3] * sy + p[5] * cy, ed = 1 - Math.abs(nz), dx = p[0] - S[0], dy = p[1] - S[1], dz = p[2] - S[2], q = Math.sqrt(dx * dx + dy * dy + dz * dz), hh = Math.max(0, 1 - q / (.13 + pul * .03 * (1 - heal))), al = nz < 0 ? .1 + ed * .16 : .3 + ed * .6, sz = nz < 0 ? 1.1 : 1.35 + ed * .5; var nw = scan - p[1]; if (nw < .09) { al = 1; sz += 1.4 * (1 - nw / .09); }
        if (hh > 0) { g.fillStyle = css(mix(ink, hot, Math.min(1, hh * 2.2)), Math.min(1, al + hh * .7)); sz += hh * 1.7; } else g.fillStyle = css(ink, al); g.fillRect(ox + x * s - sz / 2, oy - p[1] * s - sz / 2, sz, sz); }
      if (scan < 1.85) { g.fillStyle = css(o.color(), .6); g.fillRect(ox - s * .34, oy - scan * s, s * .68, 1.5); }
      Object.keys(SPOT).forEach(function (k) { var q = SPOT[k], x = q[0] * cy + q[2] * sy, z = -q[0] * sy + q[2] * cy, b = B[k]; b.style.transform = 'translate(-50%,-50%) translate(' + (ox + x * s).toFixed(1) + 'px,' + (oy - q[1] * s).toFixed(1) + 'px)'; b.style.opacity = T > 1 ? 1 : 0; b.setAttribute('aria-pressed', k === sel); });
    });
    var dn = function (e) { if (e.target.closest('button')) return; dr = [e.clientX, yaw]; }, mv = function (e) { if (dr) { yaw = dr[1] + (e.clientX - dr[0]) * .011; free = 2.5; } }, up = function () { dr = null; };
    el.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return { stop: function () { st.stop(); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); }, set: function (k) { sel = k; aim = SPOT[k][3]; while (yaw - aim > Math.PI) yaw -= Math.PI * 2; while (aim - yaw > Math.PI) yaw += Math.PI * 2; free = 0; }, heal: function (v) { wantH = v; } };
  }
  window.FnlSig = { day: day, city: city, figure: figure, hx: hx };
})();
