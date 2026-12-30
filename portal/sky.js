/* The little sky on a client's home header. The sun sits where it really is at that time of day, the colours turn at
   sunset, and the moon and stars come out at night. Add ?sky=dawn, day, dusk or night to the address to see each one. */
(function () {
  var root = document.getElementById('cp-root'), began = 0, FORCE = (/[?&]sky=(dawn|day|dusk|night)\b/.exec(location.search) || [])[1];
  if (!root) return;
  // Sunrise and sunset to within a few minutes for the middle of Britain. No location is asked for.
  function sun(d) {
    var y = d.getFullYear(), n = Math.floor((d - new Date(y, 0, 0)) / 864e5), dec = -23.44 * Math.cos(2 * Math.PI * (n + 10) / 365) * Math.PI / 180, lat = 53.5 * Math.PI / 180;
    var c = (Math.sin(-.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec)), half = Math.acos(Math.max(-1, Math.min(1, c))) * 12 / Math.PI;
    var summer = (Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) - d.getTimezoneOffset()) / 60, noon = 12.12 + summer;
    return { up: noon - half, down: noon + half };
  }
  function now() {
    if (FORCE) return { m: FORCE, t: { dawn: .1, day: .42, dusk: .88, night: .6 }[FORCE] };
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60, s = sun(d), t = (h - s.up) / (s.down - s.up);
    if (h < s.up - .7 || h > s.down + .7) { var dark = 24 - (s.down - s.up); return { m: 'night', t: ((h - s.down + 24) % 24) / dark }; }
    return { m: h < s.up + 1 ? 'dawn' : h > s.down - 1.2 ? 'dusk' : 'day', t: t };
  }
  var STARS = [[22, 60, 1.1], [44, 22, 1.6], [61, 84, .9], [78, 48, 1.2], [92, 14, 1], [104, 98, .8], [118, 66, 1.1], [139, 26, .9], [152, 110, 1.1], [171, 74, .8], [186, 16, 1.4], [203, 96, 1], [214, 44, 1.1], [228, 72, .8], [231, 20, 1], [34, 104, .8]], SPARK = [[58, 40, 5], [196, 58, 4], [126, 118, 3.4]];
  function cloud(x, y, k, cls) { return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k + ')"><path class="cl ' + cls + '" d="M-30 12a10 10 0 0 1 1-20 15 15 0 0 1 28-6 12 12 0 0 1 20 6 10 10 0 0 1 1 20z"/></g>'; }
  function near(s, x, y, d) { return Math.hypot(s[0] - x, s[1] - y) < d; }
  function scene(w) {
    var t = Math.max(.17, Math.min(.86, w.t)), x = 60 + 164 * t, y = 150 * (1 - t) * (1 - t) - 164 * t * (1 - t) + 150 * t * t, at = 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')', night = w.m === 'night', cx = t > .5 ? 84 : 206, cy = t > .5 ? 36 : 104, o;
    o = '<svg viewBox="0 0 240 160" preserveAspectRatio="xMaxYMin meet"><defs><radialGradient id="cpsun" cx=".38" cy=".32" r=".8"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></radialGradient><mask id="cpmoon"><circle r="20" fill="#fff"/><circle cx="10" cy="-7" r="17" fill="#000"/></mask></defs>';
    if (night) o += STARS.map(function (s, i) { return near(s, x, y, 32) || near(s, cx, cy, 24) ? '' : '<circle class="st" style="--n:' + i + '" cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '"/>'; }).join('') +
      SPARK.map(function (s, i) { return near(s, x, y, 32) || near(s, cx, cy, 24) ? '' : '<g transform="translate(' + s[0] + ' ' + s[1] + ') scale(' + s[2] / 5 + ')"><path class="st sp" style="--n:' + i * 5 + '" d="M0-7Q.8-.8 7 0 .8.800 0 7-.8.800-7 0-.8-.8 0-7z"/></g>'; }).join('') + '<g transform="translate(176 8) rotate(152)"><path class="sh" d="M0 0h34"/></g>';
    o += '<path class="arc" d="M60 150Q142-82 224 150" pathLength="100"/><g transform="' + at + '"><g class="up"><g class="ha"><circle r="58"/><circle r="42"/><circle r="29"/></g>' + (night ? '<g transform="rotate(-14)"><circle class="mo" r="20" mask="url(#cpmoon)"/></g>' : '<circle class="su" r="20" fill="url(#cpsun)"/>') + '</g></g>';
    o += cloud(x + (t > .6 ? -25 : 27), y + 22, .8, 'a') + cloud(cx, cy, .56, 'b');
    return o + '</svg>';
  }
  function paint(e) {
    var h = e.closest('.cp-hero'), w = now(); if (!h) return; if (e.closest('.in') && e.dataset.sky === undefined || !began) began = Date.now();
    e.dataset.sky = w.m; h.dataset.sky = w.m; h.style.setProperty('--went', (began - Date.now()) + 'ms'); e.innerHTML = scene(w);
  }
  function look() { var e = root.querySelector('.cp-hero .cp-fly:not([data-sky])'); if (e) paint(e); }
  new MutationObserver(look).observe(root, { childList: true, subtree: true }); look();
  setInterval(function () { var e = root.querySelector('.cp-fly[data-sky]'); if (e && !document.hidden) paint(e); }, 3e5);
})();
