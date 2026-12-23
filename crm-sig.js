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
  window.FnlSig = { figure: figure, hx: hx };
})();
