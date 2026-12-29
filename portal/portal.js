/* Funnal client portal. One page for everyone: a client sees their own home, Sam and James see every client.
   Reads window.CC_CONFIG = {url, key}. ?demo shows a made-up client and needs no login; ?demo=team shows the Funnal side. */
(function () {
  'use strict';
  var root = document.getElementById('cp-root'); if (!root) return;
  var B = (document.currentScript && document.currentScript.src || '').replace(/portal(\.min)?\.js.*$/, '');
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var DEMO = (function () { try { var q = new URLSearchParams(location.search); return q.has('demo') ? (q.get('demo') === 'team' ? 'team' : 'client') : ''; } catch (e) { return ''; } })();
  var CODE = (function () { try { return new URLSearchParams(location.search).get('demo') === 'code'; } catch (e) { return false; } })();
  var HI = /[?&]demo=welcome\b/.test(location.search);
  // Embedded in the Packages page: the demo without its strip and account buttons, showing the spaces picked there
  var EMBED = (function () { try { return !!DEMO && new URLSearchParams(location.search).has('embed') && window.top !== window; } catch (e) { return false; } })(), WITH = null;
  var $ = function (s, n) { return (n || root).querySelector(s); }, $$ = function (s, n) { return [].slice.call((n || root).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safe(u) { return /^https:\/\/[^\s"'<>]+$/i.test(u || '') ? esc(u) : ''; }
  function hex(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#C7B1B1'; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* ---- icons ---- */
  function ic(p, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.7) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var I = {
    home: ic('<path d="M4 11.2 12 4.500l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M9.500 20.500v-6h5v6"/>'),
    start: ic('<path d="M5 21V4M5 5h11.500l-2 3.800 2 3.700H5"/>'),
    calendar: ic('<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
    website: ic('<rect x="3" y="4.500" width="18" height="15" rx="3"/><path d="M3 9h18M6.200 6.800h.01M8.700 6.800h.01"/>'),
    crm: ic('<path d="M4 5h6v14H4zM14 5h6v8h-6zM14 17h6v2h-6z"/>'),
    branding: ic('<path d="m14.500 4.500 5 5L9 20l-5.500.5L4 15z"/><path d="m12.500 6.500 5 5"/>'),
    docs: ic('<path d="M6.500 3.500h7l4.500 4.500v11a1.500 1.500 0 0 1-1.500 1.500h-10A1.500 1.500 0 0 1 5 19V5a1.500 1.500 0 0 1 1.500-1.500z"/><path d="M13.500 3.500V8H18M8.500 12.500h6M8.500 16h4"/>'),
    payments: ic('<rect x="3" y="5.500" width="18" height="13" rx="3"/><path d="M3 10h18M7 14.800h3"/>'),
    clients: ic('<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.6-3.400 3.200-5 6.500-5s5.900 1.600 6.500 5M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 14.900c1.900.7 3.100 2.200 3.500 4.600"/>'),
    more: ic('<path d="M5.500 12h.01M12 12h.01M18.500 12h.01"/>', 3),
    paste: ic('<rect x="5" y="5" width="14" height="16" rx="3"/><path d="M9 5a3 3 0 0 1 6 0v1.500H9zM9 12h6M9 16h4"/>'), crew: ic('<circle cx="12" cy="5.500" r="2.200"/><path d="M12 7.700V20.500M8 11h8M4.500 13.500c.4 4.200 3.400 7 7.500 7s7.100-2.800 7.500-7M4.500 13.500 3 15.500M4.500 13.500l2.300 1.200M19.500 13.500l1.500 2M19.500 13.500l-2.300 1.200"/>'), pipe: ic('<path d="M4 5h16l-6 7.500V19l-4 1.500v-8z"/>'),
    tick: ic('<path class="cp-tk" d="m5.500 12.500 4.200 4.200 8.800-9.200"/>', 2.600),
    arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>', 2), out: ic('<path d="M8 16 17 7M9.500 7H17v7.500"/>', 2), back: ic('<path d="M19 12H5M11 6l-6 6 6 6"/>', 2),
    x: ic('<path d="M6 6l12 12M18 6 6 18"/>', 2.200), plus: ic('<path d="M12 5v14M5 12h14"/>', 2.200), up: ic('<path d="m6 15 6-6 6 6"/>', 2.200), down: ic('<path d="m6 9 6 6 6-6"/>', 2.200),
    folder: ic('<path d="M3.500 7A1.500 1.500 0 0 1 5 5.500h4.200L11.500 8H19a1.500 1.500 0 0 1 1.500 1.500V18a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 18z"/>'),
    sign: ic('<path d="M3.500 19.500h17M5 15.500c3-9 6.500-12 7.500-10.500s-3.800 9.500-2.500 10.500 3-3.500 4.200-3.200.3 2.700 1.500 2.900 1.800-.7 2.800-1.200"/>'),
    guide: ic('<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-13c-3.500 0-6.500.5-8.500 2zM12 6.500v13"/>'),
    changes: ic('<path d="M4.500 19.500 14 10M12.500 8.500l3 3M10.500 4v3M9 5.500h3M19 12.500v3M17.500 14h3M18.500 4v2.500M17.200 5.200h2.600"/>'), inbox: ic('<path d="M4 13.500 6.200 6A2 2 0 0 1 8.100 4.500h7.800A2 2 0 0 1 17.800 6l2.200 7.500V18a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18z"/><path d="M4 13.500h4.500l1.200 2.200h4.600l1.200-2.200H20"/>'), cam: ic('<rect x="3.500" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.500"/><path d="m5 17.500 4.500-4 3 2.500 3-3 4 3.500"/>'), send: ic('<path d="M12 19V5.500M6 11l6-6 6 6"/>', 2.200), share: ic('<path d="M12 14.500V3.500M8.500 6.500 12 3l3.500 3.500M8 10H6.500A1.500 1.500 0 0 0 5 11.500V19a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7.500a1.500 1.500 0 0 0-1.500-1.500H16"/>'),
    lock: ic('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'),
    mail: ic('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.500 8 6 8-6"/>'), chat: ic('<path d="M20.500 11.500a8 8 0 0 1-11.800 7L4 20l1.500-4.500a8 8 0 1 1 15-4z"/>'),
    moon: '<span class="cp-m">' + ic('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>') + '</span>', sun: '<span class="cp-s">' + ic('<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100"/>') + '</span>'
  };
  var LOGO = '<svg class="cp-lgo" viewBox="0 0 295 295" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M289.6 2.9C288.6 2.3 288.0 2.1 287.0 1.7C286.0 1.4 285.6 1.1 283.7 0.8C281.7 0.5 278.5 0.0 275.2 0.0C271.9 -0.0 267.6 0.4 263.8 0.8C260.1 1.1 256.8 1.6 252.7 2.3C248.7 3.0 245.2 3.6 239.5 4.8C233.8 6.1 225.5 8.0 218.7 9.7C211.9 11.4 206.5 12.9 198.9 15.1C191.3 17.2 182.1 19.9 173.1 22.7C164.1 25.4 154.8 28.4 144.8 31.7C134.8 34.9 133.1 35.3 113.1 42.2C93.2 49.1 40.9 67.3 25.3 73.0C9.6 78.7 21.4 74.9 19.4 76.2C17.4 77.5 15.1 79.2 13.2 80.7C11.4 82.2 9.8 83.9 8.4 85.5C7.0 87.1 5.8 88.9 5.0 90.2C4.1 91.6 3.7 92.4 3.2 93.5C2.7 94.7 2.4 95.3 1.9 97.1C1.4 98.9 0.6 102.1 0.4 104.4C0.1 106.7 0.1 108.5 0.3 111.0C0.5 113.5 1.0 116.7 1.6 119.5C2.2 122.3 3.0 125.0 3.9 128.0C4.9 131.0 6.1 134.1 7.5 137.5C8.9 140.8 9.5 142.3 12.2 148.1C15.0 153.9 21.7 168.0 23.9 172.4C26.2 176.9 25.1 174.0 25.8 174.7C26.5 175.4 27.1 176.0 28.1 176.6C29.1 177.3 30.5 178.1 31.9 178.7C33.2 179.4 33.1 179.5 36.1 180.6C39.2 181.6 42.2 182.8 50.1 185.0C58.0 187.3 76.6 192.0 83.6 194.1C90.7 196.1 90.5 196.6 92.3 197.4C94.2 198.2 94.2 198.4 94.9 198.9C95.7 199.4 96.1 199.9 96.7 200.5C97.2 201.2 97.7 202.0 98.2 202.9C98.6 203.8 99.1 204.9 99.5 206.0C99.8 207.1 100.1 208.2 100.3 209.5C100.6 210.8 100.8 211.7 100.8 213.5C100.9 215.4 101.2 216.0 100.8 220.6C100.4 225.2 98.8 236.7 98.3 241.4C97.8 246.0 97.8 246.1 97.8 248.5C97.8 250.8 97.9 253.4 98.1 255.6C98.3 257.8 98.6 259.5 99.2 261.7C99.8 263.9 100.8 266.6 101.9 268.8C103.0 270.9 104.0 272.7 105.7 274.7C107.5 276.7 109.8 279.0 112.2 281.0C114.6 283.0 117.3 285.0 120.0 286.6C122.7 288.2 125.5 289.6 128.3 290.7C131.0 291.8 134.4 292.7 136.8 293.3C139.1 293.9 140.5 294.0 142.2 294.2C143.8 294.3 144.7 294.5 146.7 294.4C148.6 294.4 151.8 294.1 153.8 293.9C155.7 293.6 156.9 293.3 158.2 292.9C159.6 292.5 160.1 292.5 161.8 291.7C163.5 290.9 167.0 289.1 168.6 288.2C170.3 287.2 170.7 286.8 171.7 285.9C172.7 285.0 173.5 284.4 174.8 283.0C176.0 281.5 177.8 279.5 179.2 277.0C180.6 274.6 179.7 276.7 183.3 268.5C187.0 260.4 187.7 259.2 201.1 228.4C214.6 197.6 248.5 119.0 263.9 83.8C279.3 48.7 288.3 29.1 293.4 17.2C298.6 5.4 294.5 13.9 294.7 12.5C294.8 11.1 294.7 10.2 294.4 9.0C294.1 7.8 293.5 6.5 292.7 5.5C291.9 4.4 290.5 3.5 289.6 2.9ZM245.1 37.3C245.5 37.5 246.0 38.0 246.3 38.5C246.5 39.1 246.6 39.7 246.6 40.6C246.5 41.6 246.4 42.8 246.1 44.2C245.8 45.5 245.7 46.3 244.9 48.9C244.0 51.5 243.1 54.7 241.1 59.8C239.1 64.8 237.1 69.6 232.9 79.1C228.7 88.6 223.3 100.4 215.8 116.7C208.3 132.9 195.8 159.7 187.7 176.7C179.6 193.6 172.4 207.8 167.0 218.5C161.7 229.1 159.2 233.8 155.7 240.4C152.2 247.1 147.9 255.0 146.0 258.4C144.0 261.8 144.8 260.2 144.0 260.6C143.3 261.1 142.7 261.2 141.7 261.2C140.8 261.2 139.8 261.1 138.4 260.9C137.0 260.6 135.1 260.2 133.4 259.6C131.8 259.1 129.6 258.3 128.5 257.7C127.5 257.2 127.5 257.1 127.1 256.4C126.7 255.8 126.5 254.7 126.3 253.7C126.1 252.7 126.0 252.3 125.9 250.4C125.8 248.4 125.7 245.7 125.9 242.1C126.2 238.5 126.4 235.6 127.5 228.9C128.6 222.1 131.4 207.8 132.5 201.5C133.6 195.1 133.8 194.0 134.1 190.8C134.4 187.7 134.4 184.2 134.3 182.3C134.3 180.4 134.0 180.3 133.8 179.5C133.6 178.7 133.4 178.1 132.9 177.4C132.5 176.7 131.9 175.9 131.1 175.4C130.2 174.8 134.2 175.6 128.0 174.1C121.8 172.6 101.5 168.1 94.0 166.3C86.5 164.5 86.5 164.3 83.1 163.3C79.8 162.3 77.4 161.7 73.9 160.4C70.4 159.1 64.9 156.8 62.1 155.6C59.4 154.4 58.7 153.8 57.4 153.0C56.1 152.3 55.4 152.0 54.3 151.0C53.2 150.0 52.0 148.8 50.8 147.1C49.6 145.5 48.3 143.3 47.2 141.2C46.1 139.2 45.1 137.1 44.0 134.6C43.0 132.1 41.8 129.0 40.9 126.4C40.0 123.8 39.4 121.6 38.8 119.0C38.2 116.5 37.7 113.4 37.4 111.2C37.1 109.1 37.1 107.4 37.1 106.0C37.2 104.7 37.4 103.8 37.6 103.0C37.8 102.2 37.8 101.8 38.3 101.1C38.7 100.4 39.2 99.7 40.4 98.9C41.6 98.1 41.6 97.9 45.3 96.2C49.1 94.5 56.3 91.4 63.1 88.8C69.9 86.2 75.4 84.2 86.2 80.5C97.0 76.9 114.2 71.3 127.8 67.1C141.4 62.9 153.2 59.3 167.7 55.1C182.1 51.0 204.3 45.0 214.5 42.3C224.6 39.6 224.9 39.8 228.6 38.9C232.4 38.1 234.8 37.7 236.9 37.3C239.0 37.0 240.2 36.9 241.4 36.8C242.5 36.8 243.1 36.8 243.7 36.9C244.4 37.0 244.7 37.0 245.1 37.3Z"/></svg>';
  var TIPI = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 40V22L24 9l17 13v18"/><path d="M18 40V28a6 6 0 0 1 12 0v12M4 40h40M24 9V4.500"/></svg>';

  /* ---- dates and money ---- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dt(s) { var p = String(s).slice(0, 10).split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function fmt(s, o) { return (s instanceof Date ? s : dt(s)).toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' }); }
  function today() { return dt(iso(new Date())); }
  function until(s) { var n = Math.round((dt(s) - today()) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; }
  function money(n) { n = +n; return '\u00A3' + n.toLocaleString('en-GB', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }
  var EVERY = { month: 'every month', '4weeks': 'every four weeks', year: 'every year', once: 'one-off' };
  // The next dates a payment falls on, from today. Months keep the day they started on (31 Jan, 28 Feb, 31 Mar).
  function dues(p, count) {
    if (!p.starts_on) return [];
    var s = dt(p.starts_on), t = today(), end = p.ends_on ? dt(p.ends_on) : null, out = [], i, d;
    for (i = 0; i < 1200 && out.length < count; i++) {
      if (p.every === '4weeks') d = add(s, 28 * i);
      else if (p.every === 'once') { if (i) break; d = s; }
      else { var m = s.getMonth() + i * (p.every === 'year' ? 12 : 1), last = new Date(s.getFullYear(), m + 1, 0).getDate(); d = new Date(s.getFullYear(), m, Math.min(s.getDate(), last)); }
      if (end && d > end) break;
      if (d >= t) out.push(iso(d));
    }
    return out;
  }
  function upcoming(list, n) {
    var o = []; list.forEach(function (p) { dues(p, n).forEach(function (d) { o.push({ d: d, p: p }); }); });
    return o.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }).slice(0, n);
  }
  function hello() { var h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening'; }

  /* ---- sounds, the same soft set and switch as the calendar ---- */
  var SND = (function () {
    var c = null, g0, on = true; try { on = localStorage.getItem('cc-sound') !== 'off'; } catch (e) {}
    function tone(f, at, dur, type, vol, f2) {
      if (!c) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); g0 = c.createGain(); g0.gain.value = .8; g0.connect(c.destination); }
      if (c.state === 'suspended') c.resume();
      var t = c.currentTime + .005 + at, o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .04, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(g0); o.start(t); o.stop(t + dur + .03);
    }
    var L = { send: function () { tone(520, 0, .13, 'sine', .035, 990); }, ping: function () { tone(880, 0, .14, 'sine', .04); tone(1318.500, .09, .26, 'sine', .035); }, build: function () { [196, 246.900, 293.700, 392, 493.900].forEach(function (f, i) { tone(f, i * .5, 1.5, 'sine', .022 + i * .004); }); }, ta: function () { [523.250, 659.250, 783.990, 1046.500, 1318.500].forEach(function (f, i) { tone(f, i * .06, .9, 'triangle', .04); }); }, night: function () { [[659.250, .05, .7, .05], [493.880, .17, .9, .045], [329.630, .3, 1.1, .04]].forEach(function (n) { tone(n[0], n[1], n[2], 'sine', n[3]); }); }, day: function () { [[329.630, .05, .7, .045], [493.880, .17, .8, .045], [659.250, .29, .9, .045], [987.770, .42, .9, .025]].forEach(function (n) { tone(n[0], n[1], n[2], 'sine', n[3]); }); }, tap: function () { tone(1700, 0, .04, 'sine', .024); }, open: function () { tone(430, 0, .17, 'sine', .04, 780); }, close: function () { tone(660, 0, .13, 'sine', .03, 390); }, save: function () { tone(784, 0, .12, 'sine', .045); tone(1175, .075, .22, 'sine', .04); }, off: function () { tone(660, 0, .1, 'sine', .03, 440); }, all: function () { [523.250, 659.250, 783.990, 1046.500].forEach(function (f, i) { tone(f, i * .07, .34, 'triangle', .045); }); }, err: function () { tone(330, 0, .12, 'triangle', .045); tone(247, .11, .2, 'triangle', .045); }, hello: function () { [392, 523.250, 659.250].forEach(function (f, i) { tone(f, i * .09, .3, 'sine', .035); }); } };
    function p(n) { if (EMBED) try { if (localStorage.getItem('fnl-sound') === '0') return; } catch (e) {} if (on) try { L[n](); } catch (e) {} }
    p.on = function () { return on; }; p.set = function (v) { on = v; try { localStorage.setItem('cc-sound', v ? 'on' : 'off'); } catch (e) {} if (v) p('tap'); };
    return p;
  })();
  function confetti(n) {
    if (REDUCED || !n || !n.animate) return;
    var r = n.getBoundingClientRect(), box = document.createElement('div'), cols = ['#F7A8B8', '#FFC99A', '#C7B1B1', '#5FA77F', '#7FA2D2', '#DDA94D'], left = 34; box.className = 'cp-conf'; document.body.appendChild(box);
    for (var i = 0; i < 34; i++) (function (i) {
      var s = document.createElement('i'), a = Math.random() * 6.280, v = 70 + Math.random() * 150, x = Math.cos(a) * v, y = Math.sin(a) * v - 90; s.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;background:' + cols[i % 6] + (i % 3 ? '' : ';border-radius:50%'); box.appendChild(s);
      s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + x + 'px,' + y + 'px) rotate(300deg)', opacity: 1, offset: .5 }, { transform: 'translate(' + x * 1.200 + 'px,' + (y + 260) + 'px) rotate(700deg)', opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = function () { if (!--left) box.remove(); };
    })(i);
  }

  /* ---- what each space is, and the stages a project goes through ---- */
  var SP = {
    home: { n: 'Home', i: 'home' }, start: { n: 'Getting started', s: 'To do', i: 'start' }, calendar: { n: 'Calendar', i: 'calendar' }, website: { n: 'Website', i: 'website' }, crm: { n: 'CRM', i: 'crm' },
    branding: { n: 'Branding', i: 'branding' }, docs: { n: 'Documents', s: 'Files', i: 'docs' }, payments: { n: 'Payments', i: 'payments' }, changes: { n: 'Changes', i: 'changes' }, chat: { n: 'Chat', i: 'chat' }
  }, ORDER = ['start', 'calendar', 'website', 'crm', 'branding', 'docs', 'payments', 'changes', 'chat'];
  var STAGE = {
    website: [['Onboarding', 'We\u2019re gathering what we need. Once your steps are ticked, we start designing.'], ['Build', 'We\u2019re designing and building it. We\u2019ll send you a private link the moment there\u2019s something to see.'], ['Revise', 'Have a good look round and tell us what to change. You get up to three rounds.'], ['Launch', 'Final checks, then we point your address at the new site.'], ['Live', 'It\u2019s out in the world. We keep it safe, quick and up to date.']],
    crm: [['Plan', 'We\u2019re mapping out how you work, so the system fits you.'], ['Build', 'We\u2019re building it around the way you already do things.'], ['Test', 'Have a play and try to break it. Tell us what you find.'], ['Launch', 'Moving your real customers and jobs in.'], ['Live', 'It\u2019s yours. We keep it running and add to it as you grow.']],
    branding: [['Brief', 'We\u2019re getting to know you, and what you like.'], ['Ideas', 'We\u2019re drawing. The first ideas are on their way.'], ['Refine', 'Pick your favourite and tell us what to change.'], ['Files', 'We\u2019re getting every size and format ready for you.'], ['Done', 'All finished. Everything is in your documents.']]
  };
  // Ready-made checklists, taken from Funnal's own Start Here guides. [title, detail, who does it, optional]
  var READY = {
    social: { n: 'Social media', l: [['Sign your agreement', 'It\u2019s in your documents. Have a read, then sign it online.'], ['Share your photos and videos', 'Drop them in your shared folder. Originals please, not screenshots or WhatsApp copies.'], ['Share your logo and brand files', 'Logo, colours and fonts, if you have them.'], ['Give us access to Instagram and Facebook', 'Follow Access Guide 1 in your documents. It takes about five minutes.'], ['Share your TikTok login through LastPass', 'Follow Access Guide 2. Never send a password by email, WhatsApp or text.'], ['Show us accounts you love', 'Send us a few links. It helps us get your style right.', 0, 1], ['Add ideas to your calendar', 'Events, offers, launches. Anything you want people to know about.', 0, 1], ['Set up your payment', 'Use the secure Stripe link we sent you.'], ['Plan your first four weeks', 'We\u2019ll fill your calendar, then ask you to check it.', 1]] },
    website: { n: 'Website', l: [['Sign your agreement', 'It\u2019s in your documents. Have a read, then sign it online.'], ['Invite us to your current website', 'Follow the access guide in your documents.'], ['Choose your email', 'Tell us which address you\u2019d like enquiries to go to.'], ['Upload your logo and brand files', 'Pop them in your shared folder.'], ['Upload your photos', 'The original, full-size ones please. Not screenshots or WhatsApp copies.'], ['Tell us about your pages', 'Any words or notes you already have.', 0, 1], ['Show us websites you love', 'And what you like about them.', 0, 1], ['Accept the Webflow hosting request', 'We\u2019ll send this just before launch. Hosting is paid straight to Webflow.'], ['Design your home page', 'We\u2019ll send you a private link to look at.', 1]] },
    crm: { n: 'CRM', l: [['Sign your agreement', 'It\u2019s in your documents. Have a read, then sign it online.'], ['Show us how you work now', 'Spreadsheets, notebooks, inboxes. We\u2019ve seen it all.'], ['Tell us who needs a login', 'Names and email addresses.'], ['Send your customer list', 'Pop it in your shared folder, never by email.'], ['Map out your system', 'We\u2019ll show you the plan before we build.', 1]] },
    branding: { n: 'Branding', l: [['Sign your agreement', 'It\u2019s in your documents. Have a read, then sign it online.'], ['Tell us about your business', 'Who it\u2019s for and how it should feel.'], ['Show us brands you love', 'Any industry. The odder the better.'], ['Draw your first ideas', 'We\u2019ll send them over as soon as they\u2019re ready.', 1]] }
  };
  var KIND = { agreement: ['Agreement', 'sign'], guide: ['Guide', 'guide'], brand: ['Brand', 'branding'], folder: ['Folder', 'folder'], other: ['Document', 'docs'] };
  var TEAM = [{ name: 'Sam', role: 'Your main contact', email: 'sam@funnal.co.uk' }];

  /* ---- data: the real thing ---- */
  function live(cfg) {
    var sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, storageKey: 'cc-auth' } });
    function ok(r) { if (r.error) throw r.error; return r.data; }
    var T = ['cp_portals', 'cp_projects', 'cp_tasks', 'cp_docs', 'cp_payments'];
    return {
      async user() { var s = (await sb.auth.getSession()).data.session; return s && s.user; },
      async signIn(e, p) { return ok(await sb.auth.signInWithPassword({ email: e, password: p })).user; },
      async signOut() { await sb.auth.signOut({ scope: 'local' }); },
      async passed() { return !!ok(await sb.rpc('cp_ok')); },
      // the second step, forgotten passwords and password changes all go through one locked-down function
      async door(o) {
        var s = (await sb.auth.getSession()).data.session;
        var r = await fetch(cfg.url + '/functions/v1/portal-login', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.key, Authorization: 'Bearer ' + (s ? s.access_token : cfg.key) }, body: JSON.stringify(o) });
        var j = await r.json(); if (!r.ok && j.error !== 'login') throw new Error(j.error || 'broken'); return j;
      },
      // Stripe is only ever read, by its own locked-down function
      async stripe(o) {
        var t = (await sb.auth.getSession()).data.session, r = await fetch(cfg.url + '/functions/v1/portal-stripe', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.key, Authorization: 'Bearer ' + (t ? t.access_token : cfg.key) }, body: JSON.stringify(o) });
        var j = await r.json(); if (!r.ok) throw new Error(j.error || 'broken'); return j;
      },
      async pair(id, cus, label) { ok(cus ? await sb.from('cp_stripe').upsert({ client_id: id, customer: cus, label: label }) : await sb.from('cp_stripe').delete().eq('client_id', id)); },
      async me(e) { return ok(await sb.from('cc_members').select('*').eq('email', e).maybeSingle()); },
      async all() {
        var r = await Promise.all([sb.from('cc_clients').select('*').order('name')].concat(T.map(function (t) { return sb.from(t).select('*'); }), [sb.from('cp_people').select('email,name,title,photo')]));
        return { clients: ok(r[0]).filter(function (c) { return c.slug !== 'funnal'; }), portals: ok(r[1]), projects: ok(r[2]), tasks: ok(r[3]), docs: ok(r[4]), payments: ok(r[5]), people: r[6].error ? [] : r[6].data, welcomed: await sb.from('cp_welcomed').select('email').then(function (x) { return x.error ? true : x.data.length > 0; }) };
      },
      async talk() {
        var t = admin(), r = await Promise.all([sb.from('cp_messages').select('*').order('created_at', { ascending: false }).limit(400), sb.from('cp_requests').select('*').order('created_at', { ascending: false }).limit(200), sb.from('cp_seen').select('*'), t ? sb.from('cp_events').select('*').order('id', { ascending: false }).limit(40) : { data: [] }, t ? sb.from('cp_alerts').select('email') : { data: [] }]).then(function (l) { return l.map(ok); });
        return { messages: r[0], requests: r[1], seen: r[2], events: r[3], alerts: r[4].map(function (x) { return x.email; }) };
      },
      async say(c, b, p) { return one(ok(await sb.rpc('cp_say', { c: c, p_body: b, p_photo: p }))); },
      async ask(c, a, b, p) { return one(ok(await sb.rpc('cp_ask', { c: c, p_about: a, p_body: b, p_photo: p }))); },
      async saw(c) { ok(await sb.rpc('cp_saw', { c: c })); }, async hello() { ok(await sb.rpc('cp_hello')); }, async unveil(id) { return one(ok(await sb.rpc('cp_unveil', { p: id }))); }, async alertMe(v) { ok(await sb.rpc('cp_alert_me', { p_on: v })); },
      async request(id, o) { return ok(await sb.from('cp_requests').update(o).eq('id', id).select().single()); }, async unrequest(id) { ok(await sb.from('cp_requests').delete().eq('id', id)); },
      async photo(c, b) { var n = c + '/' + crypto.randomUUID() + '.jpg'; ok(await sb.storage.from('portal').upload(n, b, { contentType: 'image/jpeg' })); return n; },
      async photos(l) { var o = {}, r = await sb.storage.from('portal').createSignedUrls(l, 43200); (r.data || []).forEach(function (x) { if (x.signedUrl) o[x.path] = x.signedUrl; }); return o; },
      listen(f) { try { var h = sb.channel('cp-talk'); ['cp_messages', 'cp_requests'].forEach(function (t) { h.on('postgres_changes', { event: '*', schema: 'public', table: t }, f); }); h.subscribe(); } catch (e) { console.warn(e); } },
      async profile(n, t, p) { var r = ok(await sb.rpc('cp_profile', { p_name: n, p_title: t, p_photo: p })); return Array.isArray(r) ? r[0] : r; },
      async review(id) { var r = await sb.from('cc_posts').select('id', { count: 'exact', head: true }).eq('client_id', id).eq('status', 'review'); return r.error ? 0 : r.count || 0; },
      async nextPost(id) { var r = await sb.from('cc_posts').select('title,post_date,post_type').eq('client_id', id).in('status', ['approved', 'scheduled']).gte('post_date', iso(new Date())).order('post_date').limit(1); return r.error ? null : r.data[0]; },
      async tick(id, v) { var r = ok(await sb.rpc('cp_tick', { p_id: id, p_done: v })); return Array.isArray(r) ? r[0] : r; },
      async save(t, o) { return ok(await (o.id ? sb.from(t).update(strip(o)).eq('id', o.id) : sb.from(t).insert(o)).select().single()); },
      async many(t, l) { return ok(await sb.from(t).insert(l).select()); },
      async portal(o) { return ok(await sb.from('cp_portals').upsert(strip(o)).select().single()); },
      async client(o) { return ok(await (o.id ? sb.from('cc_clients').update(strip(o)).eq('id', o.id) : sb.from('cc_clients').insert(o)).select().single()); },
      async del(t, id) { ok(await sb.from(t).delete().eq('id', id)); },
      async members() { return ok(await sb.from('cc_members').select('*').order('email')); },
      async member(o) { ok(await sb.from('cc_members').insert(o)); },
      async unmember(e) { ok(await sb.from('cc_members').delete().eq('email', e).eq('role', 'client')); }
    };
  }
  function one(r) { return Array.isArray(r) ? r[0] : r; }
  function strip(o) { var x = Object.assign({}, o); delete x.created_at; delete x.updated_at; return x; }

  /* ---- data: the demo. Everything below is made up and forgotten when the page closes. ---- */
  function demo() {
    var t = today(), id = 1, D = function (n) { return iso(add(t, n)); }, nid = function () { return 'n' + (id++); };
    function C(key, name, contact, accent, sp, open, extra) { return Object.assign({ id: key, slug: key, name: name, contact_name: contact, accent: accent, logo_url: null, platforms: ['instagram', 'facebook'], posts_per_block: 16, block_days: 28, billing_start: null, billing_amount: null, billing_every: '4weeks', _sp: sp, _open: open }, extra || {}); }
    var cl = [
      C('larkmoor', 'Larkmoor House', 'Beth', '#5E7F6C', ['start', 'calendar', 'website', 'crm', 'docs', 'payments', 'changes', 'chat'], true, { billing_start: D(-19), billing_amount: 649 }),
      C('tenon', 'Tenon', 'Tom', '#2F6B4F', ['start', 'crm', 'docs', 'payments', 'changes', 'chat'], true), C('orlestone', 'Orlestone', 'Imogen', '#7FA2D2', ['start', 'website', 'branding', 'docs', 'changes', 'chat'], false)
    ];
    var db = { clients: cl, portals: cl.map(function (c) { return { client_id: c.id, is_open: c._open, spaces: c._sp, note: null, note_at: null, contacts: [], drive_url: null, stripe_url: null }; }), projects: [], tasks: [], docs: [], payments: [] };
    var L = db.portals[0]; L.note = 'The barn photos are gorgeous. We\u2019ve put the sunset one right at the top of your new home page.'; L.note_at = new Date().toISOString(); L.drive_url = 'https://drive.google.com/'; L.stripe_url = 'https://stripe.com/';
    function P(c, k, s, x) { db.projects.push(Object.assign({ id: nid(), client_id: c, kind: k, name: '', stage: s, url: null, note: null, live_on: null, sort: 0 }, x || {})); }
    P('larkmoor', 'website', 2, { url: 'https://www.funnal.co.uk/website', note: 'Round one is ready. Look for the new viewings page.' }); P('larkmoor', 'branding', 3, { note: 'Your new logo files are nearly ready.' }); P('larkmoor', 'crm', 4, { url: 'https://www.funnal.co.uk/crm-systems-demo', live_on: D(-24) });
    P('tenon', 'crm', 1); P('orlestone', 'website', 0); P('orlestone', 'branding', 2);
    function Tk(c, l) { l.forEach(function (x, i) { db.tasks.push({ id: nid(), client_id: c, title: x[0], detail: x[1], owner: x[2] ? 'funnal' : 'client', optional: !!x[4], link: null, link_label: null, sort: i, done_at: x[3] ? D(-x[3]) : null }); }); }
    Tk('larkmoor', [['Sign your agreement', 'All signed. Thank you.', 0, 21], ['Upload your logo and brand files', 'Got them. Lovely green.', 0, 19], ['Give us access to Instagram and Facebook', 'We\u2019re in.', 0, 18], ['Design your home page', 'Ready to look at in your website space.', 1, 3], ['Check your new home page', 'Have a look round and tell us what to change.', 0, 0], ['Upload your summer photos', 'The original, full-size ones please. Not screenshots or WhatsApp copies.', 0, 0], ['Show us venues you love', 'And what you like about them.', 0, 0, 1], ['Move your bookings into the CRM', 'We\u2019re on it. Nothing for you to do.', 1, 0]]);
    Tk('tenon', READY.crm.l.map(function (x, i) { return [x[0], x[1], x[2], i < 3 ? 5 : 0]; })); Tk('orlestone', READY.website.l.map(function (x, i) { return [x[0], x[1], x[2], i < 1 ? 2 : 0]; }));
    function Dc(c, l) { l.forEach(function (x, i) { db.docs.push({ id: nid(), client_id: c, title: x[0], kind: x[1], url: 'https://drive.google.com/', note: x[2] || null, sort: i }); }); }
    Dc('larkmoor', [['Website agreement', 'agreement', 'Signed'], ['Social media agreement', 'agreement', 'Signed'], ['Getting us into Instagram', 'guide', 'Five minutes'], ['Sharing logins safely', 'guide', 'With LastPass'], ['Your brand board', 'brand', 'Colours, fonts and logos'], ['Upload your photos here', 'folder', 'Goes straight to us']]); Dc('tenon', [['CRM agreement', 'agreement', 'Signed']]);
    function Py(c, l) { l.forEach(function (x, i) { db.payments.push({ id: nid(), client_id: c, label: x[0], amount: x[1], every: x[2], starts_on: x[3], ends_on: null, paid_to: x[4] || 'Funnal', note: null, sort: i }); }); }
    Py('larkmoor', [['Website care plan', 99, 'month', D(-11)], ['Website hosting', null, 'month', D(-11), 'Webflow']]); Py('tenon', [['CRM care', 99, 'month', D(-3)]]);
    var mem = [{ email: 'beth@larkmoor.example', name: 'Beth', role: 'client', client_id: 'larkmoor' }, { email: 'tom@tenon.example', name: 'Tom', role: 'client', client_id: 'tenon' }];
    var Sp = function (n, a, l, st) { return { on: D(n), due: null, amount: a, cur: 'gbp', state: st || 'paid', back: 0, label: l, url: 'https://invoice.stripe.com/' }; }, Sn = function (n, a, e) { return { on: D(n), amount: a, cur: 'gbp', every: e }; };
    var str = { larkmoor: { label: 'Larkmoor House', list: [Sp(-11, 99, 'Website care plan'), Sp(-19, 649, 'Social media'), Sp(-41, 99, 'Website care plan'), Sp(-47, 649, 'Social media')], next: [Sn(9, 649, '4weeks')] }, tenon: { label: 'Tenon Joinery Ltd', list: [Sp(-3, 99, 'CRM care', 'failed'), Sp(-33, 99, 'CRM care')], next: [] } };
    var H = function (h) { return new Date(Date.now() - h * 36e5).toISOString(); }, M = function (c, us, b, h) { return { id: nid(), client_id: c, us: us, who_email: null, who: us ? 'Sam' : cl.find(function (x) { return x.id === c; }).contact_name, body: b, photo: null, created_at: H(h) }; }, Rq = function (c, a, b, s, h, rp) { return { id: nid(), client_id: c, about: a, body: b, photo: null, status: s, reply: rp || null, who: '', us: false, created_at: H(h), done_at: null }; };
    var tk = { messages: [M('larkmoor', false, 'We\u2019ve had two new viewings from the reel already!', 27), M('larkmoor', true, 'That\u2019s brilliant. The barn one?', 26.900), M('larkmoor', false, 'Yes, the one at sunset.', 26.800), M('larkmoor', true, 'Lovely. We\u2019ll make another for spring. Your new home page is ready to look at too.', 2), M('tenon', false, 'Can we add a box for the site address?', 5)],
      requests: [Rq('larkmoor', 'website', 'Could the viewings button be a bit bigger on phones?', 'doing', 6, 'Good shout. On it today.'), Rq('larkmoor', 'website', 'Please swap the ceremony photo for the new one.', 'done', 50), Rq('tenon', 'crm', 'A box for the site address on every job.', 'new', 5)], seen: [{ client_id: 'larkmoor', us: false, at: H(20) }, { client_id: 'larkmoor', us: true, at: H(1) }], alerts: [],
      events: [{ id: 3, client_id: 'tenon', kind: 'chat', who: 'Tom', line: 'Can we add a box for the site address?', created_at: H(5) }, { id: 2, client_id: 'larkmoor', kind: 'approve', who: 'Beth', line: 'Our year in 30 seconds', created_at: H(23) }, { id: 1, client_id: 'larkmoor', kind: 'step', who: 'Beth', line: 'Upload your logo and brand files', created_at: H(30) }] };
    function key(tb) { return tb.replace('cp_', ''); }
    function cp(x) { return JSON.parse(JSON.stringify(x)); }
    return {
      async user() { return { email: DEMO === 'team' ? 'sam@funnal.co.uk' : 'beth@larkmoor.example' }; }, async signIn() { return this.user(); }, async signOut() {}, async passed() { return !CODE; },
      async door(o) { await new Promise(function (r) { setTimeout(r, 500); }); return o.do === 'check' && o.code === '000000' ? { error: 'wrong' } : { ok: true, wait: 0 }; },
      async stripe(o) { await new Promise(function (r) { setTimeout(r, 350); }); if (o.do === 'one') return cp(Object.assign({ on: !!str[o.client] }, str[o.client])); if (o.do === 'all') return cp({ key: '', clients: str }); return { key: '', customers: [{ id: 'cus_larkmoor', name: 'Larkmoor House', email: 'beth@larkmoor.example' }, { id: 'cus_tenon1', name: 'Tenon Joinery Ltd', email: 'tom@tenon.example' }, { id: 'cus_orlestone', name: 'Orlestone', email: 'imogen@orlestone.example' }] }; },
      async talk() { var x = cp(tk); if (DEMO !== 'team') { ['messages', 'requests', 'seen'].forEach(function (k) { x[k] = x[k].filter(function (m) { return m.client_id === 'larkmoor'; }); }); x.events = []; } return x; }, listen() {}, async hello() {}, async alertMe() {}, async photo(c, b) { var n = nid(); S.ph[n] = URL.createObjectURL(b); return n; }, async photos() { return {}; },
      async say(c, b, p) { var u = DEMO === 'team', m = M(c, u, b, 0); m.photo = p; tk.messages.push(m); if (!u && tk.messages.filter(function (x) { return x.client_id === c && !x.us; }).length < 5) setTimeout(function () { tk.messages.push(M(c, true, 'Thanks, Beth. We\u2019ll take a look and come back to you here.', 0)); talk(); }, 2600); return cp(m); },
      async ask(c, a, b, p) { var q = Rq(c, a, b, 'new', 0); q.photo = p; q.us = DEMO === 'team'; tk.requests.push(q); return cp(q); }, async saw(c) { var u = DEMO === 'team', x = tk.seen.find(function (y) { return y.client_id === c && y.us === u; }); if (x) x.at = H(0); else tk.seen.push({ client_id: c, us: u, at: H(0) }); },
      async request(id, o) { return cp(Object.assign(tk.requests.find(function (x) { return x.id === id; }), o)); }, async unrequest(id) { tk.requests = tk.requests.filter(function (x) { return x.id !== id; }); }, async unveil(id) { var p = db.projects.find(function (x) { return x.id === id; }); p.revealed_at = H(0); return cp(p); },
      async pair(id, cus, label) { if (cus) str[id] = { label: label, list: [], next: [] }; else delete str[id]; },
      async me() { return DEMO === 'team' ? { email: 'sam@funnal.co.uk', name: 'Sam', role: 'admin' } : { email: 'beth@larkmoor.example', name: 'Beth', role: 'client', client_id: 'larkmoor' }; },
      async all() { var x = cp(db); if (DEMO !== 'team') Object.keys(x).forEach(function (k) { x[k] = x[k].filter(function (r) { return (r.client_id || r.id) === 'larkmoor'; }); }); return x; },
      async review(c) { return c === 'larkmoor' ? 3 : 0; }, async nextPost() { return { title: 'Our year in 30 seconds', post_date: D(1), post_type: 'reel' }; },
      async tick(i, v) { var r = db.tasks.find(function (x) { return x.id === i; }); r.done_at = v ? new Date().toISOString() : null; return cp(r); },
      async save(tb, o) { var a = db[key(tb)], r = o.id && a.find(function (x) { return x.id === o.id; }); if (r) Object.assign(r, o); else { r = Object.assign({ id: nid() }, o); a.push(r); } return cp(r); },
      async many(tb, l) { var s = this, o = []; for (var i = 0; i < l.length; i++) o.push(await s.save(tb, l[i])); return o; },
      async portal(o) { var r = db.portals.find(function (x) { return x.client_id === o.client_id; }); if (r) Object.assign(r, o); else { r = Object.assign({ is_open: false, spaces: ['start', 'docs', 'payments', 'changes', 'chat'], contacts: [] }, o); db.portals.push(r); } return cp(r); },
      async client(o) { var r = o.id && db.clients.find(function (x) { return x.id === o.id; }); if (r) Object.assign(r, o); else { r = Object.assign({ id: nid() }, o); db.clients.push(r); } return cp(r); },
      async del(tb, i) { db[key(tb)] = db[key(tb)].filter(function (x) { return x.id !== i; }); },
      async members() { return cp(mem); }, async member(o) { mem.push(o); }, async unmember(e) { mem = mem.filter(function (m) { return m.email !== e; }); }
    };
  }

  /* ---- state ---- */
  var api = null, S = { me: null, m: null, D: null, extra: {}, members: null, busy: {}, st: null, sta: 0, one: {}, T: null, Ts: '', ta: 0, tb: 0, ph: {}, pend: {}, draft: {}, known: {} };
  function admin() { return S.m && S.m.role === 'admin'; }
  function cl(slug) { return S.D.clients.find(function (c) { return c.slug === slug || c.id === slug; }); }
  function of(k, id) { return S.D[k].filter(function (x) { return x.client_id === id; }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0) || String(a.created_at || '').localeCompare(b.created_at || ''); }); }
  function portal(id) { return S.D.portals.find(function (p) { return p.client_id === id; }) || { client_id: id, is_open: false, spaces: [], contacts: [] }; }
  function put(k, r, key) { key = key || 'id'; var a = S.D[k], i = a.findIndex(function (x) { return x[key] === r[key]; }); if (i < 0) a.push(r); else a[i] = r; return r; }
  // The social payment lives on the calendar's own record, so the calendar and the portal can never disagree.
  function pays(c) {
    var o = of('payments', c.id);
    if (c.billing_start && c.billing_amount) o.unshift({ id: 'social', label: 'Social media', amount: c.billing_amount, every: c.billing_every === '4weeks' ? '4weeks' : 'month', starts_on: c.billing_start, paid_to: 'Funnal' });
    return o;
  }
  function steps(id) { var t = of('tasks', id), n = t.filter(function (x) { return x.done_at; }).length; return { all: t, done: n, pc: t.length ? n / t.length : 0, must: t.filter(function (x) { return !x.done_at && x.owner === 'client' && !x.optional; }).length, mine: t.filter(function (x) { return !x.done_at && x.owner === 'client'; }) }; }
  function theme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function setTheme(t, quiet) { document.documentElement.setAttribute('data-theme', t); if (!quiet) try { localStorage.setItem('fnl-theme', t); } catch (e) {} var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#101518' : '#ffffff'; var f = $('.cp-cal iframe'); if (f && f.contentDocument && f.contentDocument.documentElement) f.contentDocument.documentElement.setAttribute('data-theme', t); if (f && f.contentWindow) f.contentWindow.postMessage('cc:' + t, '*'); }

  /* ---- light and dark: the same sweep as the website. A ring of colour runs out from the button and the new look follows it. ---- */
  var sweeping = false;
  function flip(b) {
    if (sweeping) return; var next = theme() === 'dark' ? 'light' : 'dark', de = document.documentElement, q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, W = innerWidth, H = innerHeight, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.02, dur = 950, fx = null, vt;
    SND(next === 'dark' ? 'night' : 'day'); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    if (REDUCED || !document.startViewTransition) { de.classList.add('cp-fade'); setTheme(next); setTimeout(function () { de.classList.remove('cp-fade'); }, 520); return; }
    sweeping = true; var done = function () { sweeping = false; de.classList.remove('cp-sweep'); if (fx) fx.stop(); fx = null; };
    try { fx = flare(x, y, R, dur, next === 'dark'); } catch (e) {}
    de.classList.add('cp-sweep');
    try { vt = document.startViewTransition(function () { setTheme(next); }); } catch (e) { setTheme(next); done(); return; }
    vt.ready.then(function () { var t = performance.now(); de.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: dur, easing: 'cubic-bezier(.6,0,.18,1)', pseudoElement: '::view-transition-new(root)' }); if (fx) fx.go(t); }).catch(done);
    var me = vt.finished.then(done, done); moving = me; me.then(function () { if (moving === me) moving = null; });
  }
  function flare(x, y, R, dur, toDark) {
    const W = window.innerWidth, H = window.innerHeight;
    const cv = document.createElement('canvas'); cv.className = 'cp-flare';
    const sc = Math.min(1, 1000 / Math.max(W, H)) * Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.max(2, Math.round(W * sc)); cv.height = Math.max(2, Math.round(H * sc));
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:96;view-transition-name:th-fl';
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); return p; };
    const pal = 'vec3 pal(float h){h=fract(h)*4.0;vec3 g=vec3(.867,.663,.302),o=vec3(.878,.376,.204),r=vec3(.788,.118,.212),b=vec3(.282,.408,.565);return h<1.?mix(g,o,h):h<2.?mix(o,r,h-1.):h<3.?mix(r,b,h-2.):mix(b,g,h-3.);}';
    const ring = prog(
      'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
      'precision mediump float;uniform vec2 res,o;uniform float r,t,k,dk;' + pal +
      'void main(){vec2 f=gl_FragCoord.xy;f.y=res.y-f.y;vec2 d=f-o;float L=length(d),a=atan(d.y,d.x);' +
      'float wob=sin(a*6.+t*8.)*.006+sin(a*11.-t*12.)*.004;float fr=r*(1.+wob);float x=L-fr;float w=res.y*.012+3.;' +
      'float core=exp(-(x*x)/(w*w));float tail=exp(x/(w*9.))*step(x,0.)*.5+exp(-x/(w*2.))*step(0.,x)*.25;' +
      'vec3 c=pal(a/6.2832+t*.35+dk*.5);vec3 col=mix(c,vec3(1.),core*.55);float al=(core*.95+tail*.55)*k;' +
      'gl_FragColor=vec4(col*al,al);}');
    const pts = prog(
      'attribute vec4 a;uniform vec2 res,o;uniform float r,t,k,dpr;varying vec3 vc;varying float va;' + pal +
      'void main(){float ang=a.x+t*(a.y-.5)*1.4;float rad=r*(.94+a.z*.1)-a.y*res.y*.09*t;vec2 pos=o+vec2(cos(ang),sin(ang))*rad;' +
      'vec2 cs=pos/res*2.-1.;cs.y=-cs.y;gl_Position=vec4(cs,0.,1.);gl_PointSize=(2.+a.z*5.)*dpr*(1.-t*.4);' +
      'va=k*(.35+.65*a.y)*smoothstep(0.,.06,t);vc=pal(a.w);}',
      'precision mediump float;varying vec3 vc;varying float va;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float s=smoothstep(.5,.0,d);float al=s*s*va;gl_FragColor=vec4(vc*al,al);}');
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const N = 150, arr = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { arr[i * 4] = Math.random() * 6.2832; arr[i * 4 + 1] = Math.random(); arr[i * 4 + 2] = Math.random(); arr[i * 4 + 3] = Math.random(); }
    const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, cv.width, cv.height);
    document.body.appendChild(cv);
    const bez = (a, b, c, d) => { const cx = 3 * a, bx = 3 * (c - a) - cx, ax = 1 - cx - bx, cy = 3 * b, by = 3 * (d - b) - cy, ay = 1 - cy - by;
      return (p) => { let t = p; for (let i = 0; i < 6; i++) { const e = ((ax * t + bx) * t + cx) * t - p, dx = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(e) < 1e-4 || !dx) break; t -= e / dx; } return ((ay * t + by) * t + cy) * t; }; };
    const ease = bez(0.6, 0, 0.18, 1);
    let raf = 0, t0 = 0, dead = false;
    const draw = (now) => {
      if (dead) return;
      const p = Math.min(1, (now - t0) / dur), e = ease(p);
      const k = 1 - Math.min(1, Math.max(0, (p - 0.82) / 0.18));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const rr = R * sc * e, ox = x * sc, oy = y * sc;
      gl.useProgram(ring);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const lp = gl.getAttribLocation(ring, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(ring, 'res'), cv.width, cv.height); gl.uniform2f(gl.getUniformLocation(ring, 'o'), ox, oy);
      gl.uniform1f(gl.getUniformLocation(ring, 'r'), rr); gl.uniform1f(gl.getUniformLocation(ring, 't'), p); gl.uniform1f(gl.getUniformLocation(ring, 'k'), k); gl.uniform1f(gl.getUniformLocation(ring, 'dk'), toDark ? 0.5 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(pts);
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      const la = gl.getAttribLocation(pts, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(pts, 'res'), cv.width, cv.height); gl.uniform2f(gl.getUniformLocation(pts, 'o'), ox, oy);
      gl.uniform1f(gl.getUniformLocation(pts, 'r'), rr); gl.uniform1f(gl.getUniformLocation(pts, 't'), p); gl.uniform1f(gl.getUniformLocation(pts, 'k'), k); gl.uniform1f(gl.getUniformLocation(pts, 'dpr'), sc);
      gl.drawArrays(gl.POINTS, 0, N);
      if (p < 1) raf = requestAnimationFrame(draw);
    };
    return {
      go: (t) => { t0 = t; raf = requestAnimationFrame(draw); },
      stop: () => {
        dead = true; cancelAnimationFrame(raf);
        try { const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) {}
        setTimeout(() => { try { if (cv.parentNode) cv.parentNode.removeChild(cv); } catch (e) {} }, 40);
      }
    };
  }

  /* ---- movement: everything arrives as it scrolls into view, headings come up word by word, numbers count ---- */
  function say(t) { return String(t).split(' ').map(function (w, i) { return '<u class="w" style="--w:' + i + '"><i>' + esc(w) + '</i></u>'; }).join(' '); }
  function num(n, m) { return '<b class="nm" data-n="' + (+n) + '"' + (m ? ' data-m' : '') + '>' + (m ? money(n) : n) + '</b>'; }
  function aura(c) { return '<span class="cp-aura" style="--a:' + hex(c && c.accent) + '" aria-hidden="true"><i></i><i></i><i></i></span>'; }
  function count(el) {
    var n = +el.dataset.n, m = 'm' in el.dataset, end = el.textContent, t0; if (!n) return;
    (function f(t) { if (!el.isConnected) return; if (!t0 && t) t0 = t; var k = t ? Math.min(1, (t - t0) / 950) : 0; k = 1 - Math.pow(1 - k, 4); el.textContent = k >= 1 ? end : (m ? '\u00A3' : '') + Math.round(n * k).toLocaleString('en-GB'); if (k < 1) requestAnimationFrame(f); })();
  }
  var eyes = null;
  function arrive(m, soft) {
    if (eyes) eyes.disconnect(); eyes = null; var l = $$('.cp-rise', m), go = function (n, i) { n.style.setProperty('--i', Math.min(i, 9)); n.classList.add('sh'); if (!soft && !REDUCED) (n.matches('[data-n]') ? [n] : $$('[data-n]', n)).forEach(count); };
    $$('.ban-s', m).forEach(function (v) { if (REDUCED && v.pauseAnimations) { v.setCurrentTime(2.6); v.pauseAnimations(); } });
    if (soft || REDUCED || !window.IntersectionObserver) { l.forEach(go); return; }
    $$('.cp-tile .ic path,.cp-tile .ic rect,.cp-tile .ic circle,.cp-hi path,.cp-hi rect,.cp-hi circle', m).forEach(function (x) { x.setAttribute('pathLength', 1); });
    eyes = new IntersectionObserver(function (es) { var i = 0; es.forEach(function (e) { if (e.isIntersecting) { eyes.unobserve(e.target); go(e.target, i++); } }); }, { rootMargin: '0px 0px -4% 0px' }); l.forEach(function (n) { eyes.observe(n); });
  }
  // Moving between pages: what you tapped grows into the heading of where you land
  var tapped = null, moving = null;
  function calm(f) { if (moving) moving.then(f, f); else f(); } // anything that would redraw the page waits until it has landed
  function travel() {
    var a = tapped, h = a && a.isConnected && $('.ic,.cp-mark', a); tapped = null; var old = $$('.cp-sheet'); if (REDUCED || EMBED || !document.startViewTransition || old.length || document.hidden) return render();
    if (h) h.style.viewTransitionName = 'cp-it';
    var t, go = document.startViewTransition(function () { render(); t = h && $('.cp-hi,.cp-eh .cp-mark'); if (t) t.style.viewTransitionName = 'cp-it'; }), me = go.finished.catch(function () {}); go.ready.catch(function () {}); moving = me; me.then(function () { if (moving === me) moving = null; if (t) t.style.viewTransitionName = ''; });
  }

  /* ---- small pieces ---- */
  function face(e) { return (S.D && S.D.people || []).find(function (p) { return e && p.email === String(e).toLowerCase(); }) || {}; }
  function pic(src, name) { return /^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(src || '') ? '<img src="' + src + '" alt="">' : esc(String(name || '?').charAt(0).toUpperCase()); }
  function mark(c, k) { var u = S.D && portal(c.id).mark_url || c.logo_url || ''; return '<span class="cp-mark ' + (k || '') + (safe(u) ? /#tile$/.test(u) ? ' img tl' : ' img' : '') + '" style="--a:' + hex(c.accent) + '">' + (safe(u) ? '<img src="' + safe(u) + '" alt="' + esc(c.name) + '">' : DEMO && c.id === 'larkmoor' ? TIPI : esc(c.name.replace(/^the\s+/i, '').charAt(0).toUpperCase())) + '</span>'; }
  function ring(pc, txt) { var r = 25, l = 2 * Math.PI * r; return '<span class="cp-ring"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="' + r + '"/><circle class="v" cx="30" cy="30" r="' + r + '" stroke-dasharray="' + l.toFixed(1) + '" style="--l:' + l.toFixed(1) + ';stroke-dashoffset:' + (l * (1 - pc)).toFixed(1) + '"/></svg><b>' + txt + '</b></span>'; }
  function btn(t, u, k, i) { return '<a class="cp-btn ' + (k || '') + '" href="' + u + '" target="_blank" rel="noopener">' + t + (i === 0 ? '' : I.out) + '</a>'; }
  function toast(t, bad) { var n = document.createElement('div'); n.className = 'cp-toast' + (bad ? ' bad' : ''); n.setAttribute('role', 'status'); n.textContent = t; $$('.cp-toast', document).forEach(function (x) { x.remove(); }); document.body.appendChild(n); setTimeout(function () { n.classList.add('out'); setTimeout(function () { n.remove(); }, 300); }, bad ? 4200 : 2400); }
  function fail(e) { console.warn(e); SND('err'); toast(/fetch|network/i.test(e && e.message || '') ? 'No connection. Please try again.' : 'That didn\u2019t work. Please try again.', 1); }
  function empty(i, h, p) { return '<div class="cp-empty">' + I[i] + '<b>' + h + '</b><p>' + p + '</p></div>'; }
  function step(t, ro) {
    var f = t.owner === 'funnal', d = !!t.done_at;
    return '<li class="cp-step' + (d ? ' on' : '') + (f ? ' us' : '') + '" data-step="' + esc(t.id) + '">' + (f && !admin() ? '<span class="cp-ck us" aria-hidden="true">' + (d ? I.tick : LOGO) + '</span>' : '<button class="cp-ck" role="checkbox" aria-checked="' + d + '" aria-label="' + esc(t.title) + '"' + (ro ? ' disabled' : '') + '>' + I.tick + '</button>') +
      '<div><b>' + esc(t.title) + '</b>' + (t.optional ? '<em>If you like</em>' : '') + (f && !d ? '<em class="u">We\u2019re on it</em>' : '') + (t.detail ? '<p>' + esc(t.detail) + '</p>' : '') + (safe(t.link) && !d ? '<a class="cp-lk" href="' + safe(t.link) + '" target="_blank" rel="noopener">' + esc(t.link_label || 'Open') + I.out + '</a>' : '') + '</div></li>';
  }

  /* ---- the website's own nav bar: on the login screen and the demo, gone once a client is in ---- */
  var HDR = document.querySelector('.fn-hdr');
  function site(on) { document.documentElement.classList.toggle('cp-site', !!(on && HDR)); }
  if (HDR) (function () {
    var q = function (s) { return HDR.querySelector(s); }, bd = document.querySelector('[data-backdrop]'), wrap = q('[data-svc-wrap]'), svc = q('[data-svc-btn]'), dd = q('[data-dd]'), burger = q('[data-burger]'), sheet = q('[data-msheet]'), mob = q('[data-mob-svc]'), list = q('[data-mob-list]'), box = q('[data-pillbox]'), pill = q('.fn-pill'), snd = q('[data-sound-toggle]'), hov = false;
    var open = function (b, p, v) { if (!b || !p) return; b.setAttribute('aria-expanded', v); if (v) p.setAttribute('data-open', '1'); else p.removeAttribute('data-open'); var c = b.querySelector('.fn-nav-chev'); if (c) { c.style.transition = 'transform .35s'; c.style.transform = v ? 'rotate(180deg)' : ''; } };
    var isOpen = function (p) { return !!p && p.hasAttribute('data-open'); };
    var drop = function (v) { open(svc, dd, v); if (bd) { if (v) bd.setAttribute('data-open', '1'); else bd.removeAttribute('data-open'); } if (!v) hov = false; };
    var menu = function (v) { open(burger, sheet, v); open(mob, list, false); if (!burger) return; burger.setAttribute('aria-label', v ? 'Close menu' : 'Open menu'); var b = burger.querySelectorAll('.fn-bar'); if (b[1]) { b[0].style.transform = v ? 'translateY(3.5px) rotate(45deg)' : ''; b[1].style.transform = v ? 'translateY(-3.5px) rotate(-45deg)' : ''; } };
    var paint = function () { if (!snd) return; var v = SND.on(), p = snd.querySelectorAll('path'); if (p[1]) p[1].setAttribute('d', v ? 'M15.5 8.5a5 5 0 0 1 0 7' : 'm16 9 5 6'); if (p[2]) p[2].setAttribute('d', v ? 'M18.5 5.5a9 9 0 0 1 0 13' : 'm21 9-5 6'); snd.setAttribute('aria-pressed', v); snd.setAttribute('aria-label', v ? 'Turn sound off' : 'Turn sound on'); };
    var lg = q('.fn-logo svg'); if (lg && !lg.querySelector('path')) lg.innerHTML = LOGO.replace(/^<svg[^>]*>|<\/svg>$/g, '');
    HDR.querySelectorAll('[data-fn-btn]').forEach(function (b) { if (b.tagName !== 'BUTTON') { b.setAttribute('role', 'button'); b.tabIndex = 0; } });
    HDR.querySelectorAll('a[href="/portal"]').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
    HDR.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fn-btn],a'); if (!b) return;
      if (b === svc) { if (hov) { hov = false; return; } SND('open'); drop(!isOpen(dd)); }
      else if (b === burger) { SND('open'); menu(!isOpen(sheet)); }
      else if (b === mob) { SND('open'); open(mob, list, !isOpen(list)); }
      else if (b === snd) { SND.set(!SND.on()); paint(); }
      else if (b.hasAttribute('data-theme-toggle')) flip(b);
      else { SND('tap'); drop(false); menu(false); }
    });
    HDR.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (isOpen(dd)) { drop(false); svc.focus(); } if (isOpen(sheet)) { menu(false); burger.focus(); } }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON' && e.target.hasAttribute('data-fn-btn')) { e.preventDefault(); e.target.click(); }
    });
    if (wrap && matchMedia('(hover:hover)').matches) { svc.addEventListener('mouseenter', function () { if (!isOpen(dd)) { hov = true; drop(true); } }); wrap.addEventListener('mouseleave', function () { drop(false); }); }
    if (bd) bd.addEventListener('click', function () { drop(false); });
    if (box && pill) {
      pill.style.opacity = 0; var lit = false, to = function (e) { var a = e.target.closest && e.target.closest('.fn-nav-link'); if (!a) return; var r = a.getBoundingClientRect(), o = box.getBoundingClientRect(); if (!lit) pill.style.transition = 'opacity .25s'; pill.style.width = Math.round(r.width) + 'px'; pill.style.transform = 'translateX(' + Math.round(r.left - o.left) + 'px)'; pill.style.opacity = 1; if (!lit) { lit = true; requestAnimationFrame(function () { requestAnimationFrame(function () { pill.style.transition = ''; }); }); } };
      box.addEventListener('mouseover', to); box.addEventListener('mouseleave', function () { pill.style.opacity = 0; lit = false; });
    }
    addEventListener('resize', function () { if (innerWidth > 820 && isOpen(sheet)) menu(false); });
    paint();
  })();

  /* ---- the frame around everything ---- */
  function parse() {
    var h = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (admin()) { if (h[0] === 'as' && cl(h[1])) return { v: 'as', c: cl(h[1]), s: h[2] || 'home' }; if (h[0] === 'client' && cl(h[1])) return { v: 'edit', c: cl(h[1]) }; if (h[0] === 'chat' && cl(h[1])) return { v: 'chat', c: cl(h[1]) }; if (h[0] === 'inbox') return { v: 'inbox' }; return { v: 'clients' }; }
    return { v: 'me', c: S.D.clients.find(function (c) { return c.id === S.m.client_id; }) || S.D.clients[0], s: h[0] || 'home' };
  }
  function href(r, s) { return '#/' + (r.v === 'as' ? 'as/' + encodeURIComponent(r.c.slug || r.c.id) + '/' : '') + s; }
  function spaces(c) { var s = portal(c.id).spaces || []; return ORDER.filter(function (k) { return s.indexOf(k) >= 0; }); }
  function team(r) { return r.v !== 'me' && r.v !== 'as'; }
  // Five fit along the bottom of a phone. Chat always gets one of them.
  function split(nav) { if (nav.length <= 5) return { bar: nav, rest: [] }; var ch = nav.filter(function (n) { return n.k === 'chat'; }), bar = nav.filter(function (n) { return n.k !== 'chat'; }).slice(0, 4 - ch.length).concat(ch); return { bar: bar, rest: nav.filter(function (n) { return bar.indexOf(n) < 0; }) }; }
  function navOf(r) {
    if (team(r)) { var n = 0; S.D.clients.forEach(function (c) { n += unread(c.id); }); n += T().requests.filter(function (q) { return q.status === 'new' && !q.us && cl(q.client_id); }).length; return [{ k: 'clients', n: 'Clients', i: 'clients', h: '#/clients', on: r.v === 'clients' || r.v === 'edit' }, { k: 'inbox', n: 'Inbox', i: 'inbox', h: '#/inbox', on: r.v === 'inbox' || r.v === 'chat', c: n }]; }
    var st = steps(r.c.id);
    return ['home'].concat(spaces(r.c)).map(function (k) { return { k: k, n: SP[k].n, sn: SP[k].s, i: SP[k].i, h: href(r, k), on: k === r.s, c: k === 'start' ? st.mine.filter(function (t) { return !t.optional; }).length : k === 'calendar' ? S.extra[r.c.id] && S.extra[r.c.id].review || 0 : k === 'chat' && r.v === 'me' ? unread(r.c.id) : 0 }; });
  }
  function link(n) { return '<a href="' + n.h + '" class="' + (n.on ? 'on' : '') + '"' + (n.on ? ' aria-current="page"' : '') + ' data-k="' + n.k + '">' + I[n.i] + '<span' + (n.sn ? ' data-s="' + n.sn + '"' : '') + '>' + n.n + '</span>' + (n.c ? '<i aria-label="' + n.c + ' waiting">' + n.c + '</i>' : '') + '</a>'; }
  function frame(r) {
    site(DEMO && !EMBED);
    var nav = navOf(r), two = split(nav), phone = two.bar, rest = two.rest;
    var ini = pic(face(S.m.email).photo, S.m.name || S.m.email);
    root.className = (EMBED ? 'emb ' : '') + (team(r) ? 'adm ' : '') + (r.v === 'as' ? 'as ' : '') + (DEMO ? 'dem' : '');
    root.innerHTML = '<a class="cp-skip" href="#cp-main">Skip to content</a>' +
      (r.v === 'as' ? '<div class="cp-strip">This is what ' + esc(r.c.contact_name || r.c.name) + ' sees.<a href="#/client/' + encodeURIComponent(r.c.slug || r.c.id) + '">Back to editing</a></div>' : DEMO ? '<div class="cp-strip">A made-up business. Nothing is saved.<a href="https://www.funnal.co.uk/contact">Say hello</a></div>' : '') +
      '<header class="cp-top"><a class="cp-logo" href="' + nav[0].h + '" aria-label="Funnal, home">' + LOGO + '</a><button class="cp-ib" data-theme-tgl aria-label="Light or dark">' + I.moon + I.sun + '</button><div class="cp-me"><button class="cp-av" data-menu aria-haspopup="true" aria-expanded="false" aria-label="Your account">' + ini + '</button></div></header>' +
      '<nav class="cp-side" aria-label="Your portal"><div class="cp-nav"><span class="cp-ind"></span>' + nav.map(link).join('') + '</div></nav>' +
      '<main id="cp-main" tabindex="-1"></main>' +
      (nav.length > 1 ? '<nav class="cp-tabs" aria-label="Your portal"><span class="cp-tin"></span>' + phone.map(link).join('') + (rest.length ? '<button data-more class="' + (rest.some(function (n) { return n.on; }) ? 'on' : '') + '">' + I.more + '<span>More</span></button>' : '') + '</nav>' : '');
    S.rest = rest.map(link).join('');
    slide(1);
  }
  function slide(now) { var q = $('.cp-tabs .on'), z = $('.cp-tin'); if (q && z) { if (now) z.style.transition = 'none'; z.style.transform = 'translateX(' + (q.offsetLeft + q.offsetWidth / 2 - 28) + 'px)'; if (now) { void z.offsetWidth; z.style.transition = ''; } } var a = $('.cp-nav a.on'), d = $('.cp-ind'); if (!a || !d) return; if (now) d.style.transition = 'none'; d.style.transform = 'translateY(' + a.offsetTop + 'px)'; d.style.height = a.offsetHeight + 'px'; if (now) { void d.offsetWidth; d.style.transition = ''; } }
  function badges() { var r = S.r; var nav = navOf(r); $$('.cp-side a,.cp-tabs a').forEach(function (a) { var n = nav.find(function (x) { return x.k === a.dataset.k; }), b = $('i', a); if (!n) return; a.classList.toggle('on', n.on); if (n.on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); if (b && !n.c) b.remove(); else if (b) b.textContent = n.c; else if (n.c) a.insertAdjacentHTML('beforeend', '<i>' + n.c + '</i>'); }); var mo = $('[data-more]'); if (mo) mo.classList.toggle('on', split(nav).rest.some(function (n) { return n.on; })); S.rest = split(nav).rest.map(link).join(''); }
  var last = '';
  function render(soft) {
    var r = parse(), key = r.v + '|' + (r.c ? r.c.id : ''), fresh = last !== key; S.r = r;
    if (r.v === 'me' && !r.c) { renderNone(); return; }
    if ((r.v === 'me' || r.v === 'as') && r.s !== 'home' && spaces(r.c).indexOf(r.s) < 0) r.s = 'home';
    if (fresh || soft === 'frame') frame(r); else { badges(); slide(); }
    last = key;
    var m = $('#cp-main'), v = r.v === 'clients' ? viewClients() : r.v === 'inbox' ? viewInbox() : r.v === 'chat' ? room(r.c) : r.v === 'edit' ? viewEdit(r.c) : VIEW[r.s](r.c, r);
    m.className = 'v-' + (r.s || r.v) + (soft ? '' : ' in'); m.innerHTML = v;
    arrive(m, soft);
    if (!soft) scrollTo(0, 0);
    document.title = (r.v === 'clients' ? 'Clients' : r.v === 'inbox' ? 'Inbox' : r.v === 'edit' || r.v === 'chat' ? r.c.name : r.s === 'home' ? r.c.name : SP[r.s].n) + ' | Funnal';
    if (r.s === 'calendar') mountCal(r.c); document.documentElement.classList.remove('cp-kb'); if ($('.cp-chat', m)) mountRoom(r.c);
    if (r.c && !team(r) && !S.extra[r.c.id] && spaces(r.c).indexOf('calendar') >= 0) Promise.all([api.review(r.c.id), api.nextPost(r.c.id)]).then(function (x) { S.extra[r.c.id] = { review: x[0], next: x[1] }; calm(function () { if (S.r && S.r.c === r.c && !team(S.r) && S.r.s !== 'calendar' && S.r.s !== 'chat') render(1); else if (S.r && S.r.c) badges(); }); }).catch(function () { S.extra[r.c.id] = { review: 0 }; });
    if (r.v === 'clients' || r.v === 'edit') stripe();
    else if (r.c && (r.s === 'home' || r.s === 'payments') && spaces(r.c).indexOf('payments') >= 0 && !S.one[r.c.id]) { S.one[r.c.id] = { on: false }; api.stripe({ do: 'one', client: r.c.id }).then(function (x) { S.one[r.c.id] = x; if (x.on) calm(function () { if (S.r && S.r.c === r.c && (S.r.s === 'home' || S.r.s === 'payments') && S.r.v !== 'edit') render(1); }); }).catch(function (e) { console.warn(e); }); }
    if (r.v === 'edit' && !S.members) api.members().then(function (x) { S.members = x; calm(function () { if (S.r && S.r.v === 'edit') render(1); }); }).catch(fail);
  }

  /* ---- who has paid, straight from Stripe ---- */
  function cash(n, cur) { return !cur || cur === 'gbp' ? money(n) : new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur.toUpperCase() }).format(n); }
  function owed(x) { return (x && x.list || []).filter(function (p) { return p.state === 'failed' || p.state === 'late'; }); }
  function short(d) { return fmt(d, { day: 'numeric', month: 'short' }); }
  var PAID = { paid: 'Paid', clearing: 'On its way', failed: 'Didn\u2019t go through', late: 'Late', open: 'Not paid yet', refunded: 'Refunded' };
  function stripe(now) {
    if (S.stb || !now && Date.now() - S.sta < 120000) return; S.stb = 1;
    return api.stripe({ do: 'all' }).catch(function (e) { console.warn(e); return S.st && !S.st.key ? S.st : { key: 'down', clients: {} }; }).then(function (x) {
      S.st = x; S.stb = 0; S.sta = Date.now(); calm(function () { var b = $('[data-stripe]'); if (!S.r) return; if (S.r.v === 'clients') render(1); else if (S.r.v === 'edit' && b) { b.outerHTML = stripeBox(S.r.c); $('[data-stripe]').classList.add('sh'); } });
    });
  }
  function stripeWhy() {
    var k = S.st && S.st.key; return !k ? '' : { missing: 'Add a read-only key and you\u2019ll see who\u2019s paid.', full: 'That key can move money, so it\u2019s been ignored. Please use a read-only one.', public: 'That\u2019s the publishable key. It needs the read-only one, starting rk_live_.', shape: 'That doesn\u2019t look like a Stripe key. It should start rk_live_.', dead: 'Stripe says that key no longer works. Please make a new one.', permission: 'The key also needs to read ' + (S.st.need || []).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.', down: 'Stripe isn\u2019t answering. Try again in a minute.' }[k] || '';
  }
  function stripeSet() { var w = stripeWhy(), u = (window.CC_CONFIG || {}).url || ''; return w && S.st.key !== 'down' ? '<div class="cp-ask cp-rise"><span><b>Connect Stripe</b>' + w + '</span>' + btn('Open', 'https://supabase.com/dashboard/project/' + encodeURIComponent(u.replace(/^https:\/\/|\..*$/g, '')) + '/functions/secrets', 'ghost') + '</div>' : ''; }
  function payRow(p) { return '<li class="' + p.state + '"><div><b>' + esc(p.label) + '</b><p>' + PAID[p.state] + (p.state === 'late' && p.due ? ', due ' + short(p.due) : p.state === 'open' && p.due ? ', due ' + short(p.due) : ' ' + short(p.on)) + (p.back ? ', ' + cash(p.back, p.cur) + ' refunded' : '') + '</p></div><strong>' + cash(p.amount, p.cur) + '</strong>' + (safe(p.url) ? '<a class="cp-ib" href="' + safe(p.url) + '" target="_blank" rel="noopener" aria-label="' + (p.state === 'paid' || p.state === 'refunded' ? 'Receipt' : 'Open the invoice') + ', ' + esc(p.label) + ', ' + short(p.on) + '">' + I.out + '</a>' : '') + '</li>'; }
  // Does what Stripe is going to take match what the portal tells the client?
  function clash(c, x) {
    var ours = pays(c).filter(function (p) { return /^funnal$/i.test(p.paid_to) && p.amount; }), n = (x.next || [])[0]; if (!n || n.amount == null) return '';
    var m = ours.find(function (p) { return Math.abs(p.amount - n.amount) < .01; }), d = m && dues(m, 1)[0];
    return !m ? 'The portal doesn\u2019t list a ' + cash(n.amount, n.cur) + ' payment.' : !d ? 'The portal has no date for it yet.' : iso(dt(d)) !== n.on ? 'The portal says ' + short(d) + '.' : '';
  }
  function stripeBox(c) {
    var s = S.st, x = s && s.clients && s.clients[c.id], h, add = '';
    if (!s) h = '<p class="cp-mu">Checking\u2026</p>'; else if (s.key) h = '<p class="cp-mu">' + stripeWhy() + '</p>';
    else if (!x) h = '<p class="cp-mu">Tell us which Stripe customer they are, and their payments show up here.</p><button class="cp-btn ghost" data-edit="stripe:">Match them</button>';
    else {
      var n = (x.next || [])[0], w = clash(c, x); add = '<button class="cp-lk" data-edit="stripe:">Change</button>';
      h = '<p class="cp-mu">' + (x.gone ? 'Stripe can\u2019t find this customer any more.' : 'Matched to ' + esc(x.label || 'a customer') + (s.test ? ', in test mode' : '') + '.' + (n ? ' Next, ' + (n.amount == null ? '' : cash(n.amount, n.cur) + ' on ') + short(n.on) + '.' : x.paused ? ' Their payments are paused.' : x.ending ? ' Their payments are ending.' : ' Nothing set to repeat.')) + '</p>' + (w ? '<p class="cp-warn">' + w + '</p>' : '') +
        (x.list.length ? '<ul class="cp-pays rc">' + x.list.slice(0, 6).map(payRow).join('') + '</ul>' : x.gone ? '' : '<p class="cp-mu">No payments yet.</p>');
    }
    return '<section class="cp-card cp-ed cp-rise" data-stripe><div class="cp-ch"><h2>Stripe</h2>' + add + '</div>' + h + '</section>';
  }
  function paidChip(c) {
    var s = S.st; if (!s || s.key) return ''; var x = s.clients[c.id], o = owed(x), l = x && x.list[0];
    return !x ? (pays(c).some(function (p) { return /^funnal$/i.test(p.paid_to) && p.amount; }) ? '<em>Not matched</em>' : '') : x.gone ? '<em class="no">Check match</em>' : o.length ? '<em class="no">' + (o[0].state === 'failed' ? 'Failed' : 'Late') + '</em>' : l && l.state === 'paid' ? '<em class="ok">Paid ' + short(l.on) + '</em>' : l ? '<em>' + PAID[l.state] + '</em>' : '<em>Not paid yet</em>';
  }

  /* ---- chat and change requests. Clients are never emailed: they see what's new when they come back. ---- */
  var ABOUT = { website: 'Website', social: 'Social posts', crm: 'CRM', branding: 'Branding', other: 'Something else' }, RQ = { 'new': 'Asked', doing: 'Doing', done: 'Done' }, RN = { 'new': 0, doing: 1, done: 2 };
  function T() { return S.T || { messages: [], requests: [], seen: [], events: [], alerts: [] }; }
  function ours() { return admin() && !(S.r && S.r.v === 'as'); }
  function has(c, k) { return spaces(c).indexOf(k) >= 0; }
  function ms(s) { return s ? Date.parse(s) : 0; }
  function seenAt(id, us) { return ms((T().seen.find(function (x) { return x.client_id === id && x.us === us; }) || {}).at); }
  function chats(id) { return T().messages.filter(function (m) { return m.client_id === id; }).sort(function (a, b) { return ms(a.created_at) - ms(b.created_at); }); }
  function unread(id) { var me = ours(), at = seenAt(id, me); return chats(id).filter(function (m) { return m.us !== me && ms(m.created_at) > at; }).length; }
  function asks(id) { return T().requests.filter(function (q) { return q.client_id === id; }).sort(function (a, b) { return RN[a.status] - RN[b.status] || ms(b.created_at) - ms(a.created_at); }); }
  function links(t) { return esc(t).replace(/https:\/\/[^\s<]+[^\s<.,!?)]/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace(/^https:\/\/(www\.)?/, '').slice(0, 44) + '</a>'; }); }
  function ago(s) { var d = new Date(s), n = Math.round((today() - dt(iso(d))) / 864e5); return n <= 0 ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : n === 1 ? 'Yesterday' : n < 7 ? d.toLocaleDateString('en-GB', { weekday: 'long' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function snap(p, k) { var u = S.ph[p]; return p ? '<button type="button" class="cp-snap ' + (k || '') + '" data-snap="' + esc(p) + '" aria-label="Open the photo">' + (safe(u) || /^blob:|^data:image/.test(u || '') ? '<img src="' + esc(u) + '" alt="">' : '') + '</button>' : ''; }
  async function talk() {
    if (!S.D || !S.m || S.tb) return; S.tb = 1; S.ta = Date.now();
    try {
      var x = await api.talk(), need = x.messages.concat(x.requests).map(function (m) { return m.photo; }).filter(function (p) { return p && !S.ph[p]; });
      if (need.length) Object.assign(S.ph, await api.photos(need.slice(0, 100)));
      var sig = JSON.stringify(x), old = S.T, me = ours(), fresh = old && x.messages.some(function (m) { return m.us !== me && !old.messages.some(function (o) { return o.id === m.id; }); });
      if (sig !== S.Ts) { S.T = x; S.Ts = sig; if (fresh) SND('ping'); calm(retalk); }
    } catch (e) { console.warn(e); } S.tb = 0;
  }
  // Something new arrived: refresh what's on screen without ever pulling the rug from under someone who is typing
  function retalk() {
    if (!S.r || !$('#cp-main')) return; badges(); var a = document.activeElement, busy = $('.cp-sheet') || $('.cp-full') || a && a !== document.body && /INPUT|TEXTAREA/.test(a.tagName) && $('#cp-main').contains(a);
    if ($('.cp-msgs')) { paint(); return; } if (!busy && (S.r.v === 'clients' || S.r.v === 'inbox' || S.r.v === 'edit' || S.r.s === 'home' || S.r.s === 'changes')) render(1);
  }
  function who(m) { var f = face(m.who_email); return '<span class="cp-av">' + pic(f.photo, f.name || m.who) + '</span>'; }
  function bubbles(c) {
    var me = ours(), l = chats(c.id).concat((S.pend[c.id] || [])), day = '', o = '', at = seenAt(c.id, !me), lastMine = null; l.forEach(function (m) { if (m.us === me && !m.pend) lastMine = m; });
    if (!l.length) return '<div class="cp-hey"><span class="fs">' + faces(c) + '</span><b>' + (me ? 'Say hello to ' + esc(c.contact_name || c.name) + '.' : 'Say hello.') + '</b><p>' + (me ? 'They\u2019ll see it next time they open their portal.' : 'Ask us anything. Big or small.') + '</p>' + (me || S.r.v === 'as' ? '' : '<div class="cp-chips">' + ['Quick question', 'I\u2019ve had an idea', 'Something\u2019s not right'].map(function (t) { return '<button type="button" class="cp-chip" data-start="' + t + '">' + t + '</button>'; }).join('') + '</div>') + '</div>';
    l.forEach(function (m, i) {
      var d = iso(new Date(m.created_at)), n = l[i + 1], p = l[i - 1], mine = m.us === me, near = function (z) { return z && z.us === m.us && z.who === m.who && Math.abs(ms(z.created_at) - ms(m.created_at)) < 3e5 && iso(new Date(z.created_at)) === d; };
      if (d !== day) { day = d; o += '<p class="cp-dayl">' + (d === iso(today()) ? 'Today' : d === iso(add(today(), -1)) ? 'Yesterday' : fmt(d)) + '</p>'; }
      o += '<div class="cp-msg ' + (mine ? 'me' : 'them') + (near(p) ? ' j' : '') + (near(n) ? '' : ' z') + (S.known[m.id] ? '' : ' new') + (m.pend ? ' ' + m.pend : '') + '" data-id="' + esc(m.id) + '">' + (mine ? '' : near(n) ? '<span class="cp-av sp"></span>' : who(m)) + '<div>' + (!mine && !near(p) ? '<small class="nm">' + esc(face(m.who_email).name || m.who || (m.us ? 'Funnal' : c.name)) + '</small>' : '') + (m.photo ? snap(m.photo, 'big') : '') + (m.body ? '<p>' + links(m.body) + '</p>' : '') +
        (m.pend === 'bad' ? '<button type="button" class="cp-lk" data-again="' + esc(m.id) + '">Not sent. Try again</button>' : near(n) ? '' : '<small class="tm">' + (m.pend ? 'Sending\u2026' : new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + (m === lastMine && at >= ms(m.created_at) ? ', seen' : '')) + '</small>') + '</div></div>'; S.known[m.id] = 1;
    }); return o;
  }
  function faces(c) { return people(c).slice(0, 3).map(function (p) { var q = face(p.email); return '<span class="cp-av">' + pic(q.photo, q.name || p.name) + '</span>'; }).join(''); }
  function room(c) {
    var me = ours(), names = people(c).map(function (p) { return face(p.email).name || p.name; }), ro = S.r.v === 'as';
    return '<section class="cp-chat"><header class="cp-chh cp-rise">' + (me ? '<a class="cp-ib" href="#/inbox" aria-label="Back to the inbox">' + I.back + '</a>' + mark(c) : '<span class="fs">' + faces(c) + '</span>') + '<div><h1>' + (me ? esc(c.name) : 'Chat') + '</h1><p class="cp-mu">' + (me ? '<a href="#/client/' + encodeURIComponent(c.slug || c.id) + '">Open their page</a>' : 'With ' + esc(names.join(' and ')) + '. Replies land here.') + '</p></div></header>' +
      (me && !portal(c.id).is_open ? '<p class="cp-warn">Their portal is closed, so they can\u2019t see this yet.</p>' : me && !has(c, 'chat') ? '<p class="cp-warn">Chat is switched off for them.</p>' : '') + '<div class="cp-msgs" role="log" aria-live="polite">' + bubbles(c) + '</div>' +
      (ro ? '<p class="cp-comp ro">They write here. You answer from your inbox.</p>' : '<form class="cp-comp"><span class="pv" hidden></span><label class="cp-ib" title="Add a photo"><span class="cp-sr">Add a photo</span>' + I.cam + '<input type="file" accept="image/*"></label><textarea name="t" rows="1" maxlength="2000" placeholder="Write a message" aria-label="Write a message">' + esc(S.draft[c.id] || '') + '</textarea><button class="cp-ib go" type="submit" aria-label="Send">' + I.send + '</button></form>') + '</section>';
  }
  function paint() { var b = $('.cp-msgs'); if (!b || !S.r.c) return; var low = innerHeight + scrollY > document.documentElement.scrollHeight - 160; b.innerHTML = bubbles(S.r.c); if (low) bottom(1); saw(); }
  function bottom(soft) { scrollTo({ top: document.documentElement.scrollHeight, behavior: soft && !REDUCED ? 'smooth' : 'auto' }); }
  function saw() { var c = S.r && S.r.c; if (!c || S.r.v === 'as' || document.hidden || !$('.cp-msgs') || !unread(c.id)) return; var me = ours(), s = T().seen, x = s.find(function (y) { return y.client_id === c.id && y.us === me; }); if (x) x.at = new Date().toISOString(); else s.push({ client_id: c.id, us: me, at: new Date().toISOString() }); badges(); api.saw(c.id).catch(function (e) { console.warn(e); }); }
  async function send(c, m) {
    var id = c.id;
    try { if (m.file && !m.up) { m.up = await api.photo(id, m.file); S.ph[m.up] = S.ph[m.photo]; } var r = await api.say(id, m.body, m.up || null); S.known[r.id] = 1; S.pend[id] = S.pend[id].filter(function (x) { return x !== m; }); S.T = S.T || T(); if (!S.T.messages.some(function (x) { return x.id === r.id; })) S.T.messages.push(r); }
    catch (e) { console.warn(e); m.pend = 'bad'; SND('err'); } if ($('.cp-msgs') && S.r.c === c) paint();
  }
  function mountRoom(c) {
    setTimeout(function () { bottom(); }, 0); saw(); var f = $('form.cp-comp'); if (!f) return; var t = f.t, pick = null, pv = $('.pv', f), inp = $('[type=file]', f);
    var grow = function () { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 140) + 'px'; f.classList.toggle('ok', !!(t.value.trim() || pick)); }, off = function () { pick = null; pv.hidden = true; pv.innerHTML = ''; grow(); }; t.oninput = function () { S.draft[c.id] = t.value; grow(); }; grow();
    // The bar tucks away while typing. It comes back a beat later, so a tap on something else always lands.
    var kb; t.onfocus = function () { clearTimeout(kb); document.documentElement.classList.add('cp-kb'); }; t.onblur = function () { clearTimeout(kb); kb = setTimeout(function () { if (document.activeElement !== t) document.documentElement.classList.remove('cp-kb'); }, 350); };
    t.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); f.requestSubmit(); } };
    inp.onchange = async function () { var x = inp.files[0]; inp.value = ''; if (!x) return; try { pick = await smaller(x); pv.hidden = false; pv.innerHTML = '<img src="' + pick.url + '" alt=""><button type="button" aria-label="Take the photo off">' + I.x + '</button>'; $('button', pv).onclick = off; SND('tap'); grow(); } catch (e) { toast('We couldn\u2019t open that picture. Please try a JPG or PNG.', 1); } };
    $('.go', f).addEventListener('pointerdown', function (e) { e.preventDefault(); });
    f.onsubmit = function (e) {
      e.preventDefault(); var b = t.value.trim(); if (!b && !pick) return; var id = 'p' + Date.now() + Math.random(), m = { id: id, client_id: c.id, us: ours(), who_email: S.m.email, who: S.m.name, body: b, photo: pick ? id : null, file: pick && pick.blob, created_at: new Date().toISOString(), pend: 'wait' };
      if (pick) S.ph[id] = pick.url; (S.pend[c.id] = S.pend[c.id] || []).push(m); t.value = ''; S.draft[c.id] = ''; off(); SND('send'); $('.cp-msgs').innerHTML = bubbles(c); bottom(1); send(c, m);
    };
  }
  // Any size of photo in, a tidy one out
  function smaller(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), i = new Image(); i.onerror = function () { URL.revokeObjectURL(u); no(new Error('picture')); };
      i.onload = function () { var k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { if (b) ok({ blob: b, url: URL.createObjectURL(b) }); else no(new Error('picture')); }, 'image/jpeg', .84); }; i.src = u;
    });
  }
  function reqCard(q, team) {
    var n = RN[q.status], b = snap(q.photo) + '<div><small>' + ABOUT[q.about] + ', ' + ago(q.created_at).replace('Yesterday', 'yesterday') + (team && q.us ? ', added by us' : '') + '</small><p class="bd">' + links(q.body) + '</p>' + (q.reply ? '<p class="rp">' + LOGO + '<span>' + links(q.reply) + '</span></p>' : '') + '<ol class="cp-mini s' + n + '" aria-label="' + RQ[q.status] + '">' + ['Asked', 'Doing', 'Done'].map(function (t, i) { return '<li class="' + (i < n || n === 2 ? 'on' : i === n ? 'now' : '') + '"><i>' + (i < n || n === 2 ? I.tick : '') + '</i>' + t + '</li>'; }).join('') + '</ol></div>';
    return '<li class="cp-rq cp-rise ' + q.status + (q.photo ? ' ph' : '') + '">' + b + (team ? '<button class="cp-btn ghost" data-req="' + esc(q.id) + '">Update</button>' : '') + '</li>';
  }
  function askChange(c, about) {
    var sp = spaces(c), o = [['website', 'website'], ['calendar', 'social'], ['crm', 'crm'], ['branding', 'branding']].filter(function (x) { return sp.indexOf(x[0]) >= 0; }).map(function (x) { return [x[1], ABOUT[x[1]]]; }).concat([['other', ABOUT.other]]);
    sheet(ours() ? 'Add a change' : 'Ask for a change', [['about', 'What\u2019s it about?', 'pick', o], ['body', ours() ? 'What did they ask for?' : 'What would you like changed?', 'area'], ['photo', 'Add a photo or screenshot', 'snap']], { about: o.some(function (x) { return x[0] === about; }) ? about : o[0][0] }, async function (v) {
      if (!v.body) return 'Tell us what to change.'; if (v.body.length > 2000) return 'That\u2019s a long one. Could you split it in two?'; var p = v.photo ? await api.photo(c.id, v.photo.blob) : null; if (p) S.ph[p] = v.photo.url; var r = await api.ask(c.id, v.about || 'other', v.body, p); S.T = S.T || T(); S.T.requests.unshift(r); if (S.r.v === 'me' && S.r.s !== 'changes') setTimeout(function () { location.hash = '#/changes'; }, 0);
    }, null, { save: ours() ? 'Add' : 'Send it over', saved: ours() ? 'Added' : 'Got it. We\u2019ll take a look.' });
  }
  function editReq(id) {
    var q = T().requests.find(function (x) { return x.id === id; }); if (!q) return;
    sheet('Update this change', [['h', esc(q.body), 'hint'], ['status', 'Where it\u2019s up to', 'pick', [['new', 'Asked'], ['doing', 'Doing'], ['done', 'Done']]], ['reply', 'A reply, if you want one', 'area']], q, async function (o) { if ((o.reply || '').length > 600) return 'A little shorter, please.'; Object.assign(q, await api.request(q.id, { status: o.status, reply: o.reply, done_at: o.status === 'done' ? q.done_at || new Date().toISOString() : null })); }, async function () { await api.unrequest(q.id); S.T.requests = S.T.requests.filter(function (x) { return x.id !== q.id; }); }, { saved: 'Saved. They\u2019ll see it in their portal.' });
  }
  var EV = { chat: ['sent a message', 'chat'], change: ['asked for a change', 'changes'], step: ['ticked off a step', 'tick'], comment: ['left a comment', 'chat'], post: ['added a post', 'calendar'], approve: ['approved a post', 'tick'], welcome: ['logged in for the first time', 'home'], unveil: ['unveiled their new website', 'website'] };
  function viewInbox() {
    var l = S.D.clients.map(function (c) { var m = chats(c.id); return { c: c, m: m[m.length - 1], n: unread(c.id) }; }).sort(function (a, b) { return ms(b.m && b.m.created_at) - ms(a.m && a.m.created_at) || a.c.name.localeCompare(b.c.name); }), q = T().requests.filter(function (x) { return x.status !== 'done' && cl(x.client_id); }).sort(function (a, b) { return RN[a.status] - RN[b.status] || ms(a.created_at) - ms(b.created_at); });
    var ev = T().events.filter(function (e) { return cl(e.client_id); }).slice(0, 12);
    return head('Inbox', 0, 0, 'inbox') + '<section class="cp-card cp-rise"><ul class="cp-inb">' + l.map(function (x) { return '<li><a href="#/chat/' + encodeURIComponent(x.c.slug || x.c.id) + '"' + (x.n ? ' class="un"' : '') + '>' + mark(x.c) + '<span><b>' + esc(x.c.name) + '</b><small>' + (x.m ? (x.m.us ? 'You: ' : '') + esc(x.m.body || 'Sent a photo') : 'No messages yet') + '</small></span><em>' + (x.m ? ago(x.m.created_at) : '') + (x.n ? '<i>' + x.n + '</i>' : '') + '</em></a></li>'; }).join('') + '</ul></section>' +
      '<h2 class="cp-sh cp-rise">Changes to make</h2>' + (q.length ? '<ul class="cp-rqs">' + q.map(function (x) { return '<li class="cp-rqh cp-rise">' + mark(cl(x.client_id), 'xs') + esc(cl(x.client_id).name) + '</li>' + reqCard(x, 1); }).join('') + '</ul>' : '<section class="cp-card cp-rise"><div class="cp-clear">' + ring(1, I.tick) + '<p><b>All done.</b>Nobody\u2019s waiting on a change.</p></div></section>') +
      (ev.length ? '<h2 class="cp-sh cp-rise">Lately</h2><section class="cp-card cp-rise"><ul class="cp-ev">' + ev.map(function (e) { var v = EV[e.kind] || ['did something', 'home'], c = cl(e.client_id); return '<li><span class="ic">' + I[v[1]] + '</span><p><b>' + esc(e.who || c.name) + '</b> ' + (e.kind === 'unveil' && e.line !== 'website' ? 'unveiled their new ' + (e.line === 'crm' ? 'CRM' : 'brand') : v[0]) + (e.line && e.kind !== 'unveil' ? '<small>' + esc(e.line) + '</small>' : '') + '</p><em>' + ago(e.created_at) + '</em></li>'; }).join('') + '</ul></section>' : '');
  }

  /* ---- the two big moments: the first hello, and unveiling something finished ---- */
  // Their logo drawn line by line. Only the shapes and colours are taken from the file, nothing else in it.
  async function drawn(c) {
    var u = portal(c.id).mark_url || c.logo_url || ''; if (!/\.svg(#tile)?$/.test(u) || !safe(u)) return mark(c, 'xl');
    try {
      var d = new DOMParser().parseFromString(await (await fetch(u.replace(/#.*$/, ''))).text(), 'image/svg+xml'), v = (d.documentElement.getAttribute('viewBox') || '').trim(), p = [].slice.call(d.querySelectorAll('path')); if (!/^[-\d.\s]+$/.test(v) || p.length < 2 || p.length > 12) return mark(c, 'xl'); var w = v.split(/\s+/)[2] / 130;
      return '<span class="cp-mark xl tl dr"><svg viewBox="' + v + '" aria-hidden="true">' + p.map(function (x, i) { var a = x.getAttribute('d') || '', f = hex(x.getAttribute('fill')); return /^[-MmLlHhVvCcSsQqTtAaZz\d.,\s]+$/.test(a) ? '<path d="' + a + '" fill="' + f + '" fill-rule="evenodd"' + (i ? ' class="ln" pathLength="1" stroke="' + f + '" stroke-width="' + w.toFixed(1) + '"' : '') + '/>' : ''; }).join('') + '</svg></span>';
    } catch (e) { return mark(c, 'xl'); }
  }
  function full(k, c, h, ready) {
    var prev = document.activeElement, w = document.createElement('div'); w.className = 'cp-full ' + k; w.style.setProperty('--a', hex(c.accent)); w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.innerHTML = aura(c) + '<button class="cp-ib cp-fx" data-shut aria-label="Close">' + I.x + '</button><div class="in">' + h + '</div>';
    function shut() { if (w.dataset.off) return; w.dataset.off = 1; w.classList.add('out'); document.documentElement.classList.remove('cp-lock'); document.removeEventListener('keydown', kd); setTimeout(function () { w.remove(); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); if (S.r) render(1); }, REDUCED ? 0 : 450); }
    function kd(e) { if (e.key === 'Escape') shut(); if (e.key === 'Tab') { var q = $$('button,a[href]', w), a = q[0], z = q[q.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && (document.activeElement === z || !w.contains(document.activeElement))) { e.preventDefault(); a.focus(); } } }
    document.addEventListener('keydown', kd); w.addEventListener('click', function (e) { var b = e.target.closest('[data-shut]'); if (b) { SND('tap'); shut(); } }); document.documentElement.classList.add('cp-lock'); root.appendChild(w); var go = $('.cp-btn', w); if (go) go.focus({ preventScroll: true }); if (ready) ready(w, shut); return w;
  }
  async function welcome(c, real) {
    var r = S.r.v === 'edit' ? { v: 'as', c: c } : S.r, st = steps(c.id), first = has(c, 'start') && st.mine.filter(function (t) { return !t.optional; })[0], nm = real && S.m.name ? S.m.name.split(' ')[0] : c.contact_name, l = spaces(c).filter(function (k) { return k !== 'start'; }), names = people(c).map(function (p) { return face(p.email).name || p.name; }), k = await drawn(c);
    full('wel', c, k + '<h1>' + say('Hello' + (nm ? ', ' + nm : '') + '.') + ' <span>' + say('Welcome in.') + '</span></h1><p class="ld">Everything we\u2019re making together, all in one place.</p><ul class="cp-in6">' + l.map(function (x, i) { return '<li style="--n:' + i + '"><span class="ic">' + I[SP[x].i] + '</span>' + SP[x].n + '</li>'; }).join('') + '</ul>' +
      (first ? '<div class="cp-1st"><small>First thing</small><b>' + esc(first.title) + '</b>' + (first.detail ? '<p>' + esc(first.detail) + '</p>' : '') + '</div><a class="cp-btn" data-shut href="' + href(r, 'start') + '">Let\u2019s go' + I.arrow + '</a>' : '<button class="cp-btn" data-shut>Have a look round' + I.arrow + '</button>') + '<p class="sg"><span class="fs">' + faces(c) + '</span>' + esc(names.join(' and ')) + ', Funnal</p>');
    if (real && !DEMO) api.hello().then(function () { S.D.welcomed = true; }).catch(function (e) { console.warn(e); });
  }
  function wrapped(p) { return !!(p.reveal_at && !p.revealed_at); }
  var NEW = { website: 'website', crm: 'system', branding: 'brand' };
  function present(c, p) { return '<section class="cp-gift cp-rise" style="--a:' + hex(c.accent) + '">' + aura(c) + '<span class="bx">' + mark(c, 'xl') + '</span><div><h2>Your new ' + NEW[p.kind] + ' is ready.</h2><p>Turn your sound up. It\u2019s a good one.</p></div><button class="cp-btn" data-unveil="' + esc(p.id) + '">Unveil it</button></section>'; }
  async function reveal(c, p) {
    SND('build'); var mine = S.r.v === 'me', k = await drawn(c), nm = mine && S.m.name && !DEMO ? S.m.name.split(' ')[0] : c.contact_name, v = '<div class="cp-stage"><div class="fr">' + (p.kind === 'branding' ? '' : '<span class="t"><i></i><i></i><i></i></span>') + '<span class="im">' + (safe(p.image_url) ? '<img src="' + safe(p.image_url) + '" alt="A picture of it">' : '<span class="bl">' + mark(c, 'lg') + '<b>' + esc(c.name) + '</b></span>') + '</span><span class="cu l"></span><span class="cu r"></span><span class="gl"></span></div></div>';
    full('rev', c, '<div class="op">' + k + '</div><h1>' + say((nm ? nm + ', m' : 'M') + 'eet your new ' + NEW[p.kind] + '.') + '</h1>' + v + '<div class="bt">' + (safe(p.url) ? btn('Have a look round', safe(p.url)) : '') + (has(c, 'changes') && mine ? '<button class="cp-btn ghost" data-shut data-then>Ask for a change</button>' : '<button class="cp-btn ghost" data-shut>Close</button>') + '</div>', function (w) {
      var im = $('.im img', w); if (im) im.onerror = function () { im.remove(); }; setTimeout(function () { if (w.isConnected) { SND('ta'); confetti($('.fr', w)); } }, REDUCED ? 0 : 4000); var t = $('[data-then]', w); if (t) t.addEventListener('click', function () { setTimeout(function () { askChange(c, p.kind); }, 480); });
    });
    if (mine && wrapped(p)) try { put('projects', await api.unveil(p.id)); } catch (e) { console.warn(e); }
  }

  /* ---- on their phone like an app ---- */
  var ALONE = navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode:standalone)').matches), IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1, TOUCH = !!(window.matchMedia && matchMedia('(hover:none)').matches), offer = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); offer = e; });
  function appy(c) {
    var u = c && portal(c.id).mark_url || '', m = u.match(/^(https:\/\/cdn\.jsdelivr\.net\/gh\/FunnalCode\/[\w@/.-]+\/img\/[a-z0-9-]+)\.svg#tile$/), b = m ? m[1] : B + 'img/funnal', H = document.head, tag = function (n, a) { var x = document.createElement(n); Object.keys(a).forEach(function (k) { x.setAttribute(k, a[k]); }); x.setAttribute('data-cp', ''); H.appendChild(x); };
    H.querySelectorAll('link[rel~="apple-touch-icon"],link[rel=manifest],meta[name=apple-mobile-web-app-title],[data-cp]').forEach(function (x) { x.remove(); });
    tag('link', { rel: 'apple-touch-icon', href: b + '-app.png' }); tag('link', { rel: 'manifest', href: b + '.webmanifest', crossorigin: 'anonymous' }); tag('meta', { name: 'apple-mobile-web-app-title', content: m && c ? c.name.replace(/^the\s+/i, '').split(' ').slice(0, 2).join(' ') : 'Funnal' }); tag('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); tag('meta', { name: 'mobile-web-app-capable', content: 'yes' }); tag('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'default' });
    if (ALONE) { var v = document.querySelector('meta[name=viewport]'); if (v && !/viewport-fit/.test(v.content)) v.content += ',viewport-fit=cover'; document.documentElement.classList.add('cp-alone'); }
  }
  async function addApp() {
    if (offer) { offer.prompt(); try { await offer.userChoice; } catch (e) {} offer = null; return; }
    sheet('On your home screen', [['h', IOS ? '<ol class="cp-how"><li>' + I.share + '<span>Tap <b>Share</b> in Safari. It may be behind the three dots.</span></li><li>' + I.plus + '<span>Choose <b>Add to Home Screen</b>.</span></li><li>' + I.tick + '<span>Tap <b>Add</b>. You\u2019ll log in once more, then you\u2019re set.</span></li></ol>' : '<ol class="cp-how"><li>' + I.more + '<span>Open your browser\u2019s menu.</span></li><li>' + I.plus + '<span>Choose <b>Add to Home screen</b> or <b>Install</b>.</span></li></ol>', 'hint']], {}, async function () { try { localStorage.setItem('cp-app', '1'); } catch (e) {} }, null, { save: 'Got it', saved: '' });
  }
  function appCard() { var d; try { d = localStorage.getItem('cp-app'); } catch (e) {} return DEMO || ALONE || !TOUCH || d || S.r.v !== 'me' ? '' : '<div class="cp-ask app cp-rise"><span><b>Keep this on your phone</b>One tap from your home screen, like an app.</span><button class="cp-btn ghost" data-app>Show me</button><button class="cp-ib" data-noapp aria-label="Not now">' + I.x + '</button></div>'; }

  /* ---- what a client sees ---- */
  function project(id, k) { return of('projects', id).filter(function (p) { return p.kind === k; }); }
  function track(p) { var s = STAGE[p.kind]; return '<ol class="cp-track" style="--p:' + p.stage / 4 + '"><li class="pl" aria-hidden="true">' + LOGO + '</li>' + s.map(function (x, i) { return '<li style="--k:' + i + '" class="' + (i < p.stage || p.stage === 4 ? 'on' : i === p.stage ? 'now' : '') + '"' + (i === p.stage ? ' aria-current="step"' : '') + '><i>' + (i < p.stage || p.stage === 4 ? I.tick : '') + '</i><span>' + x[0] + '</span></li>'; }).join('') + '</ol>'; }
  function visual(p, c) {
    if (safe(p.image_url)) return '<div class="cp-shot pic ' + p.kind + '" aria-hidden="true">' + (p.kind === 'branding' ? '' : '<span class="t"><i></i><i></i><i></i></span>') + '<span class="im"><img src="' + safe(p.image_url) + '" alt=""></span></div>';
    if (p.kind === 'crm') return '<div class="cp-shot crm" aria-hidden="true"><span class="s">' + mark(c, 'sm') + '<i></i><i></i><i></i></span><span class="b"><i></i><u><i></i><i></i><i></i></u><em></em><em></em><em></em></span></div>';
    if (p.kind === 'branding') return '<div class="cp-shot brd" aria-hidden="true">' + mark(c, 'lg') + '<span><i style="background:' + hex(c.accent) + '"></i><i></i><i></i></span></div>';
    return '<div class="cp-shot web" aria-hidden="true"><span class="t"><i></i><i></i><i></i></span><span class="w">' + mark(c, 'lg') + '<b>' + esc(c.name) + '</b></span><span class="r"><i></i><i></i><i></i></span></div>';
  }
  function projects(k) {
    return function (c) {
      var l = project(c.id, k);
      return head(SP[k].n, 0, 0, SP[k].i) + (l.length ? l.map(function (p) {
        if (wrapped(p)) return present(c, p);
        var s = STAGE[k][p.stage], up = p.stage === 4;
        return '<section class="cp-card cp-proj cp-rise">' + visual(p, c) + '<div class="cp-pj">' + (p.name ? '<small>' + esc(p.name) + '</small>' : '') + '<h2>' + s[0] + (up ? '<i class="cp-live"></i>' : '') + '</h2><p>' + (k === 'website' && !p.stage && !steps(c.id).all.length ? 'We\u2019re gathering what we need, then we start designing.' : s[1]) + '</p>' + (up && p.live_on ? '<p class="cp-mu">Live since ' + fmt(p.live_on, { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' : '') +
          (p.revealed_at ? '<button class="cp-lk cp-ag" data-unveil="' + esc(p.id) + '">Watch the reveal again</button>' : '') + (safe(p.url) ? btn(up ? k === 'crm' ? 'Open your CRM' : k === 'branding' ? 'Open your files' : 'Visit your website' : 'Have a look', safe(p.url)) : '') + '</div>' + track(p) + (p.note ? '<div class="cp-note">' + LOGO + '<p>' + esc(p.note) + '</p></div>' : '') + '</section>';
      }).join('') : empty(SP[k].i, 'Nothing here yet', 'We\u2019ll fill this in when we start.')) + ask(c, 'Want something changed?', SP[k].n + ' change', k);
    };
  }
  function people(c) { var p = portal(c.id).contacts; return Array.isArray(p) && p.length ? p : TEAM; }
  function reach(p, subj) { return (safe(p.whatsapp) ? '<a class="cp-ib" href="' + safe(p.whatsapp) + '" target="_blank" rel="noopener" aria-label="WhatsApp ' + esc(p.name) + '">' + I.chat + '</a>' : '') + (/^\S+@\S+\.\S+$/.test(p.email || '') ? '<a class="cp-ib" href="mailto:' + esc(p.email) + (subj ? '?subject=' + encodeURIComponent(subj) : '') + '" aria-label="Email ' + esc(p.name) + '">' + I.mail + '</a>' : ''); }
  function ask(c, t, subj, k) { if (k && has(c, 'changes')) return '<div class="cp-ask cp-rise"><span><b>' + t + '</b>Tell us what, and watch it get done.</span><button class="cp-btn" data-askfor="' + k + '">Ask for a change</button></div>'; if (!k && has(c, 'chat')) return '<div class="cp-ask cp-rise"><span><b>' + t + '</b>Ask us in the chat.</span><a class="cp-btn" href="' + href(S.r, 'chat') + '">Open chat</a></div>'; var p = people(c)[0]; return '<div class="cp-ask cp-rise"><span><b>' + t + '</b>Tell ' + esc(p.name) + ' and we\u2019ll sort it.</span>' + reach(p, subj + ' for ' + c.name) + '</div>'; }
  function head(t, s, x, i) { return '<div class="cp-h cp-rise">' + (i ? '<span class="cp-hi">' + I[i] + '</span>' : '') + '<h1>' + say(t) + (s ? ' <span>' + s + '</span>' : '') + '</h1>' + (x || '') + '</div>'; }
  var VIEW = {
    home: function (c, r) {
      var st = steps(c.id), P = portal(c.id), sp = spaces(c), up = upcoming(pays(c), 1)[0], ex = S.extra[c.id] || {}, has = function (k) { return sp.indexOf(k) >= 0; };
      var wait = [];
      if (has('calendar') && ex.review) wait.push('<li class="cp-step"><a class="cp-ck go" href="' + href(r, 'calendar') + '" aria-hidden="true" tabindex="-1">' + I.calendar + '</a><div><b>' + plural(ex.review, 'post') + ' to check</b><p>Have a read, then approve or ask for a change.</p><a class="cp-lk" href="' + href(r, 'calendar') + '">Open the calendar' + I.arrow + '</a></div></li>');
      if (has('payments')) owed(S.one[c.id]).forEach(function (p) { if (safe(p.url)) wait.push('<li class="cp-step"><a class="cp-ck go" href="' + href(r, 'payments') + '" aria-hidden="true" tabindex="-1">' + I.payments + '</a><div><b>' + cash(p.amount, p.cur) + ' to pay</b><p>' + (p.state === 'failed' ? 'The last try didn\u2019t go through.' : 'It was due' + (p.due ? ' on ' + fmt(p.due, { day: 'numeric', month: 'long' }) : ' a little while ago') + '.') + '</p><a class="cp-lk" href="' + safe(p.url) + '" target="_blank" rel="noopener">Pay it securely' + I.out + '</a></div></li>'); });
      var un = has('chat') && S.r.v === 'me' ? unread(c.id) : 0; if (un) { var lm = chats(c.id).filter(function (m) { return m.us; }).pop(); wait.unshift('<li class="cp-step"><a class="cp-ck go" href="' + href(r, 'chat') + '" aria-hidden="true" tabindex="-1">' + I.chat + '</a><div><b>' + esc(face(lm.who_email).name || lm.who || 'Funnal') + ' sent you ' + (un === 1 ? 'a message' : un + ' messages') + '</b><p class="cut">' + esc(lm.body || 'A photo') + '</p><a class="cp-lk" href="' + href(r, 'chat') + '">Open the chat' + I.arrow + '</a></div></li>'); }
      var must = st.mine.filter(function (t) { return !t.optional; }), list = has('start') ? must.concat(st.mine.filter(function (t) { return t.optional; })) : [], n = must.length * (has('start') ? 1 : 0) + wait.length;
      var W = ['Nothing', 'One thing', 'Two things', 'Three things', 'Four things', 'Five things'][n] || n + ' things';
      var tile = function (k, a, b, v) { return '<a class="cp-tile cp-rise" href="' + href(r, k) + '"><span class="ic">' + I[SP[k].i] + '</span>' + (v || '') + '<b>' + SP[k].n + '</b><small>' + a + '</small>' + (b ? '<em>' + b + '</em>' : '') + '</a>'; };
      var dots = function (n, on) { var o = ''; for (var i = 0; i < n; i++) o += '<i class="' + (i < on ? 'on' : i === on ? 'now' : '') + '"></i>'; return '<span class="cp-dots">' + o + '</span>'; };
      var tiles = sp.filter(function (k) { return k !== 'start' || st.all.length; }).map(function (k) {
        if (k === 'start') return tile(k, st.pc === 1 ? 'All done' : st.done + ' of ' + st.all.length + ' done', '', '<span class="cp-bar"><i style="--w:' + st.pc + '"></i></span>');
        if (k === 'calendar') return tile(k, ex.next ? 'Next up, ' + fmt(ex.next.post_date, { weekday: 'long' }) : 'Your posts, planned', ex.next && ex.next.title ? esc(ex.next.title) : '', week(ex));
        if (STAGE[k]) { var p = project(c.id, k)[0]; return tile(k, p ? STAGE[k][p.stage][0] : 'Coming soon', '', p ? dots(5, p.stage === 4 ? 5 : p.stage) : ''); }
        if (k === 'chat') { var cm = chats(c.id).pop(); return tile(k, un ? plural(un, 'new message') : cm ? 'Last one ' + ago(cm.created_at).replace('Yesterday', 'yesterday').replace(/^(\d\d:)/, 'at $1') : 'Ask us anything', '', '<span class="cp-typ" aria-hidden="true"><i></i><i></i><i></i></span>'); }
        if (k === 'changes') { var rq = asks(c.id), op = rq.filter(function (q) { return q.status !== 'done'; }).length; return tile(k, op ? plural(op, 'change') + ' on the go' : rq.length ? 'All done' : 'Ask for anything', ''); }
        if (k === 'docs') return tile(k, plural(of('docs', c.id).length, 'file'), '', '<span class="cp-fan" aria-hidden="true"><i></i><i></i><i></i></span>');
        return tile(k, up ? money0(up.p) + until(up.d).replace(/^In/, 'in').replace('Today', 'today').replace('Tomorrow', 'tomorrow') : pays(c).length ? 'What you pay, and who to' : 'Nothing due', '', up ? '<span class="cp-day" aria-hidden="true"><small>' + fmt(up.d, { month: 'short' }) + '</small><b>' + dt(up.d).getDate() + '</b></span>' : '');
      }).join('');
      var who = S.r && S.r.v === 'me' && !DEMO && S.m.name ? S.m.name.split(' ')[0] : c.contact_name;
      return '<section class="cp-hero cp-rise">' + aura(c) + '<span class="cp-fly" aria-hidden="true">' + LOGO + '</span>' + mark(c, 'xl') + '<div><p>' + fmt(new Date()) + '</p><h1>' + say(hello() + (who ? ', ' + who : '') + '.') + ' <span>' + say(n ? W + ' waiting on you.' : 'You\u2019re all caught up.') + '</span></h1></div></section>' +
        of('projects', c.id).filter(function (p) { return wrapped(p) && has(p.kind); }).map(function (p) { return present(c, p); }).join('') + (P.note ? '<div class="cp-note cp-rise">' + LOGO + '<p>' + esc(P.note) + '</p></div>' : '') +
        '<div class="cp-two' + (up && has('payments') ? '' : ' one') + '"><section class="cp-card cp-rise"><div class="cp-ch"><h2>Waiting on you</h2>' + (has('start') && st.all.length ? '<a class="cp-lk" href="' + href(r, 'start') + '">See all' + I.arrow + '</a>' : '') + '</div>' +
        (wait.length || list.length ? '<ul class="cp-steps">' + wait.join('') + list.slice(0, 4 - wait.length).map(function (t) { return step(t); }).join('') + '</ul>' : '<div class="cp-clear">' + ring(1, I.tick) + '<p><b>Nothing at all.</b>Go and have a brew. We\u2019ve got it from here.</p></div>') + '</section>' +
        (up && has('payments') ? '<a class="cp-card cp-next cp-rise" href="' + href(r, 'payments') + '"><h2>Next payment</h2><span class="cp-leaf"><small>' + fmt(up.d, { month: 'short' }) + '</small><b>' + dt(up.d).getDate() + '</b></span><p>' + (up.p.amount ? num(up.p.amount, 1) : '<b>' + esc(up.p.paid_to) + '</b>') + esc(up.p.label) + '</p><em>' + until(up.d) + '</em></a>' : '') + '</div>' +
        '<h2 class="cp-sh cp-rise">Your spaces</h2><div class="cp-tiles">' + tiles + '</div>' +
        '<h2 class="cp-sh cp-rise">Your team</h2><div class="cp-team">' + people(c).map(function (p) { var q = face(p.email), nm = q.name || p.name; return '<div class="cp-pp cp-rise"><span class="cp-av">' + pic(q.photo, nm) + '</span><p><b>' + esc(nm) + '</b>' + esc(q.title || p.role || 'Funnal') + '</p>' + reach(p) + '</div>'; }).join('') + '</div>' + appCard();
    },
    chat: function (c) { return room(c); },
    changes: function (c) { var l = asks(c.id), o = l.filter(function (q) { return q.status !== 'done'; }), d = l.filter(function (q) { return q.status === 'done'; }), b = '<button class="cp-btn" data-askfor="">' + I.plus + 'Ask for a change</button>'; return head('Changes', 0, l.length ? b : '', 'changes') + (l.length ? (o.length ? '<ul class="cp-rqs">' + o.map(function (q) { return reqCard(q); }).join('') + '</ul>' : '<section class="cp-card cp-rise"><div class="cp-clear">' + ring(1, I.tick) + '<p><b>All done.</b>Everything you asked for is finished.</p></div></section>') + (d.length ? '<h2 class="cp-sh cp-rise">Done</h2><ul class="cp-rqs dn">' + d.map(function (q) { return reqCard(q); }).join('') + '</ul>' : '') : '<div class="cp-empty cp-rise">' + I.changes + '<b>Want something changed?</b><p>Tell us what, add a photo if it helps, and watch it get done.</p>' + b + '</div>'); },
    start: function (c) {
      var st = steps(c.id), open = st.all.filter(function (t) { return !t.done_at; }), done = st.all.filter(function (t) { return t.done_at; }), d = safe(portal(c.id).drive_url);
      if (!st.all.length) return head('Getting started') + empty('start', 'Nothing to do yet', 'Your first steps will show up here.');
      return '<section class="cp-prog cp-rise">' + ring(st.pc, '<b class="nm" data-n="' + Math.round(st.pc * 100) + '">' + Math.round(st.pc * 100) + '</b>%') + '<div><h1>' + (st.pc === 1 ? say('All done.') + ' <span>Thank you.</span>' : say('Getting started') + ' <span>' + st.done + ' of ' + st.all.length + '</span>') + '</h1><p>' + (st.pc === 1 ? 'That\u2019s everything we need from you.' : st.mine.length ? 'Tick things off as you go. Any order, any time.' : 'Nothing for you to do. The rest is on us.') + '</p></div></section>' +
        (open.length ? '<section class="cp-card cp-rise"><ul class="cp-steps">' + open.map(function (t) { return step(t); }).join('') + '</ul></section>' : '') +
        (d ? '<a class="cp-drop cp-rise" href="' + d + '" target="_blank" rel="noopener">' + I.folder + '<span><b>Your shared folder</b>Photos, logos, anything big. Drop it in here.</span>' + I.out + '</a>' : '') +
        '<div class="cp-safe cp-rise">' + I.lock + '<p>Please never send passwords by email, WhatsApp or text. We\u2019ll never ask for your bank or card details.</p></div>' +
        (done.length ? '<h2 class="cp-sh cp-rise">Done</h2><section class="cp-card dn cp-rise"><ul class="cp-steps">' + done.map(function (t) { return step(t); }).join('') + '</ul></section>' : '');
    },
    calendar: function () { return '<h1 class="cp-sr">Calendar</h1><div class="cp-cal"><div class="cp-load"><i></i></div><iframe title="Your content calendar"></iframe></div>'; },
    website: projects('website'), crm: projects('crm'), branding: projects('branding'),
    docs: function (c) {
      var l = of('docs', c.id).filter(function (x) { return safe(x.url); }), d = safe(portal(c.id).drive_url);
      return head('Documents', 0, 0, 'docs') + (d ? '<a class="cp-drop cp-rise" href="' + d + '" target="_blank" rel="noopener">' + I.folder + '<span><b>Your shared folder</b>Got something for us? Drop it in here.</span>' + I.out + '</a>' : '') +
        (l.length ? '<div class="cp-docs">' + Object.keys(KIND).map(function (k) { return l.filter(function (y) { return y.kind === k; }).map(function (y) { return '<a class="cp-doc k-' + k + ' cp-rise" href="' + safe(y.url) + '" target="_blank" rel="noopener"><span class="pg">' + I[KIND[k][1]] + '</span><b>' + esc(y.title) + '</b><small>' + esc(y.note || KIND[k][0]) + '</small></a>'; }).join(''); }).join('') + '</div>' : empty('docs', 'No documents yet', 'Agreements and guides will be kept here.'));
    },
    payments: function (c) {
      var l = pays(c), up = upcoming(l, 5), a = up[0], st = safe(portal(c.id).stripe_url);
      var group = function (t, x) { return x.length ? '<h2 class="cp-sh cp-rise">' + t + '</h2><section class="cp-card cp-rise"><ul class="cp-pays">' + x.map(function (p) { var n = dues(p, 1)[0]; return '<li><div><b>' + esc(p.label) + '</b><p>' + cap(EVERY[p.every]) + (n ? ', next on ' + fmt(n, { day: 'numeric', month: 'long' }) : '') + (p.note ? '. ' + esc(p.note) : '') + '</p></div><strong>' + (p.amount ? money(p.amount) : 'To ' + esc(p.paid_to)) + '</strong></li>'; }).join('') + '</ul></section>' : ''; };
      var one = S.one[c.id] || {}, due = owed(one).filter(function (p) { return safe(p.url); }), past = (one.list || []).filter(function (p) { return due.indexOf(p) < 0; });
      var late = due.map(function (p) { return '<div class="cp-ask late cp-rise"><span><b>' + cash(p.amount, p.cur) + ' to pay</b>' + (p.state === 'failed' ? 'The last try didn\u2019t go through.' : p.due ? 'It was due on ' + fmt(p.due, { day: 'numeric', month: 'long' }) + '.' : 'It\u2019s a little late.') + '</span>' + btn('Pay it securely', safe(p.url)) + '</div>'; }).join('');
      var paid = past.length ? '<h2 class="cp-sh cp-rise">So far</h2><section class="cp-card cp-rise"><ul class="cp-pays rc">' + past.slice(0, 12).map(payRow).join('') + '</ul></section>' : '';
      if (!l.length) return late || paid ? head('Payments', 0, 0, 'payments') + late + paid + ask(c, 'Question about a payment?', 'Payment question') : head('Payments', 0, 0, 'payments') + empty('payments', 'Nothing due', 'When there\u2019s a payment coming up, you\u2019ll see it here first.');
      return late + (a ? '<section class="cp-pay cp-rise">' + aura(c) + '<div><p>Next payment</p><h1>' + (a.p.amount ? num(a.p.amount, 1) : esc(a.p.paid_to)) + ' <span>' + until(a.d).toLowerCase() + '</span></h1><p>' + esc(a.p.label) + ', ' + fmt(a.d) + '</p></div>' + (st ? btn('Manage payments', st) : '') + '</section>' +
        (up.length > 1 ? '<ol class="cp-line cp-rise">' + up.map(function (u, i) { return '<li style="--k:' + i + '" class="' + (i ? '' : 'on') + '"><i></i><b>' + fmt(u.d, { day: 'numeric', month: 'short' }) + '</b><small>' + esc(u.p.label) + '</small></li>'; }).join('') + '</ol>' : '') : head('Payments', 0, 0, 'payments')) +
        group('Paid to Funnal', l.filter(function (p) { return /^funnal$/i.test(p.paid_to); })) + group('Paid to others', l.filter(function (p) { return !/^funnal$/i.test(p.paid_to); })) + paid + ask(c, 'Question about a payment?', 'Payment question');
    }
  };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function money0(p) { return p.amount ? money(p.amount) + ' ' : ''; }
  function week() { var d = new Date(), k = (d.getDay() + 6) % 7, o = ''; 'MTWTFSS'.split('').forEach(function (x, i) { o += '<i class="' + (i === k ? 'now' : '') + '">' + x + '</i>'; }); return '<span class="cp-wk" aria-hidden="true">' + o + '</span>'; }

  // The calendar is the same app as before, sitting inside the portal with its own header tucked away.
  function mountCal(c) {
    var f = $('.cp-cal iframe'), cfg = window.CC_CONFIG || {}, js = function (o) { return JSON.stringify(o).replace(/</g, '\\u003c'); }, S1 = '<scr' + 'ipt', S2 = '</scr' + 'ipt>', K = DEMO ? B + 'demo/cal.min' : B.replace(/portal\/$/, 'calendar/');
    var css = '#cc-root{padding-top:clamp(12px,2vw,22px)!important}.cc-top,.cc-title,.cc-others{display:none!important}' + (DEMO ? '' : '@media(max-width:760px){#cc-root{padding-bottom:24px!important}}');
    if (DEMO) f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
    f.onload = function () { setTimeout(function () { var b = $('.cp-cal'); if (b) b.classList.add('ok'); }, 250); };
    f.srcdoc = '<!doctype html><html lang="en-GB" class="cc-page" data-theme="' + theme() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>@font-face{font-family:Inter;src:url(' + B + 'fonts/inter-latin-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap}</style><link rel="stylesheet" href="' + (DEMO ? K + '.css' : K + 'cc.css') + '"><style>' + css + '</style></head><body><div id="cc-root"></div>' +
      (DEMO ? S1 + ' src="' + K + '.js">' + S2 : S1 + '>window.CC_CONFIG=' + js({ url: cfg.url, key: cfg.key }) + ';window.CC_CLIENT=' + js(c.slug || '') + ';' + S2 + S1 + ' src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.3/dist/umd/supabase.js">' + S2 + S1 + ' src="' + K + 'cc-app.js">' + S2) + '</body></html>';
  }

  /* ---- the two moving headers for Funnal's own tools: a ship for the crew, deals flowing in for the pipeline ---- */
  function wave(y, a) { var d = 'M-200 ' + y; for (var i = 0; i < 6; i++) d += 'q50 ' + -a + ' 100 0t100 0'; return d + 'V270H-200z'; }
  function banner(k, t, p, u) {
    var o = '<svg class="ban-s" viewBox="0 0 640 260" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">';
    if (k === 'crew') o += '<defs><radialGradient id="cp-sg"><stop offset="0.35" stop-color="#FFF3E2" stop-opacity=".75"/><stop offset="1" stop-color="#FFF3E2" stop-opacity="0"/></radialGradient></defs><circle class="hz" cx="400" cy="152" r="118" fill="url(#cp-sg)"/><circle class="su" cx="400" cy="152" r="52"/>' +
      '<g class="cd a"><rect x="352" y="50" width="86" height="15" rx="7.5"/><rect x="376" y="39" width="42" height="15" rx="7.5"/></g><g class="cd b"><rect x="560" y="38" width="74" height="13" rx="6.5"/></g>' +
      '<g class="gl a"><path d="M362 98q8-9 16 0q8-9 16 0"/></g><g class="gl b"><path d="M404 78q6-7 12 0q6-7 12 0"/></g>' +
      '<path class="wv a" d="' + wave(190, 13) + '"/><g transform="translate(500 188)"><g class="bl"><circle class="bx" cx="-66" cy="4" r="5"/></g><g class="pf"><circle cx="-74" cy="2" r="9"/><circle cx="-86" cy="-4" r="7"/><circle cx="-82" cy="8" r="6"/></g><g class="sp">' +
      '<path class="ms" d="M0 4V-122M-38 4V-96M38 4V-84"/><path class="fg" d="M0-122q12-7 22 0t20-1v13q-10 6-20 1t-22 0z"/><g class="sl"><path d="M-31-106C6-98 34-98 36-104C44-78 44-50 34-26C10-20-10-20-34-28C-26-54-24-80-31-106z"/><svg x="-17" y="-83" width="38" height="38" viewBox="0 0 295 295" class="lg">' + LOGO.replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg></g><g class="sl s"><path d="M-62-82C-54-78-46-78-40-82C-34-62-36-44-42-26C-52-22-60-24-68-28C-60-46-58-62-62-82z"/><path d="M44-70C54-66 60-66 66-70C72-54 70-38 64-24C54-20 48-22 40-26C46-40 48-54 44-70z"/></g>' +
      '<path class="hl" d="M-84-16C-60 2 48 4 86-26L74 22C66 42 40 48 0 48C-44 48-68 36-76 14z"/><path class="hb" d="M-79 2C-54 16 44 18 80-4"/><g class="ph"><circle cx="-42" cy="24" r="4.500"/><circle cx="-16" cy="27" r="4.500"/><circle cx="10" cy="27" r="4.500"/><circle cx="36" cy="24" r="4.500"/></g></g></g>' +
      '<path class="wv b" d="' + wave(212, 12) + '"/><path class="wv c" d="' + wave(236, 10) + '"/>';
    else {
      var L = ['M322 40C430 40 450 126 566 130', 'M334 130H566', 'M322 220C430 220 450 134 566 130'], C = ['#F7A8B8', '#FFC078', '#7FA2D2'];
      o += L.map(function (d) { return '<path class="ln" d="' + d + '"/><path class="fl" d="' + d + '"/>'; }).join('') + '<circle class="pu" cx="574" cy="130" r="34"/>';
      [0, 1, 2, 1, 0, 2].forEach(function (n, i) {
        var T = 'dur="7.200s" begin="' + -(i * 1.200).toFixed(1) + 's" repeatCount="indefinite"';
        o += '<g opacity="0"><animateMotion path="' + L[n] + '" calcMode="spline" keyTimes="0;1" keySplines=".45 .05 .55 .95" ' + T + '/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.14;.9;1" ' + T + '/><g><animateTransform attributeName="transform" type="scale" values="1;1;.2" keyTimes="0;.82;1" ' + T + '/><rect class="cc" x="-37" y="-23" width="74" height="46" rx="13"/><circle cx="-19" cy="-5" r="8" fill="' + C[i % 3] + '"/><rect class="ct" x="-5" y="-11" width="30" height="5" rx="2.500"/><rect class="ct" x="-5" y="-2" width="20" height="5" rx="2.500"/><rect x="-27" y="10" width="' + (22 + i * 5) + '" height="5" rx="2.500" fill="' + C[i % 3] + '"/></g></g>';
      });
      o += '<circle class="nd" cx="574" cy="130" r="33"/><path class="nt" d="m561 131 9 9 18-19"/>';
    }
    return '<a class="cp-ban ' + k + ' cp-rise" href="' + u + '">' + o + '</svg><span class="tx"><b>' + t + '</b><small>' + p + '</small></span><span class="go">' + I.arrow + '</span></a>';
  }

  /* ---- what Sam and James see ---- */
  function viewClients() {
    var l = S.D.clients.slice().sort(function (a, b) { return portal(b.id).is_open - portal(a.id).is_open || a.name.localeCompare(b.name); });
    var pay = []; l.forEach(function (c) { upcoming(pays(c).filter(function (p) { return /^funnal$/i.test(p.paid_to) && p.amount; }), 3).forEach(function (u) { pay.push({ c: c, d: u.d, p: u.p }); }); }); pay.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var soon = iso(add(today(), 30)), due = 0, wait = 0; l.forEach(function (c) { upcoming(pays(c).filter(function (p) { return /^funnal$/i.test(p.paid_to) && p.amount; }), 6).forEach(function (u) { if (iso(u.d instanceof Date ? u.d : dt(u.d)) <= soon) due += +u.p.amount; }); wait += steps(c.id).must; });
    var fig = function (n, t, m) { return '<div class="cp-rise">' + num(n, m) + '<small>' + t + '</small></div>'; };
    var got = [], bad = []; l.forEach(function (c) { var x = S.st && S.st.clients && S.st.clients[c.id]; if (!x) return; owed(x).forEach(function (p) { bad.push({ c: c, p: p }); }); x.list.forEach(function (p) { if (p.state === 'paid' && p.on >= iso(add(today(), -45))) got.push({ c: c, p: p }); }); }); got.sort(function (a, b) { return a.p.on < b.p.on ? 1 : -1; });
    var chase = bad.map(function (u) { return '<a class="cp-ask late cp-rise" href="#/client/' + encodeURIComponent(u.c.slug || u.c.id) + '"><span><b>' + esc(u.c.name) + ', ' + cash(u.p.amount, u.p.cur) + '</b>' + (u.p.state === 'failed' ? 'Their payment didn\u2019t go through.' : 'Late' + (u.p.due ? ', due ' + short(u.p.due) : '') + '.') + '</span>' + I.arrow + '</a>'; }).join('');
    return '<div class="cp-h cp-rise"><div><p class="cp-mu">' + fmt(new Date()) + '</p><h1>' + say(hello() + (S.m.name ? ', ' + S.m.name.split(' ')[0] : '') + '.') + '</h1></div><button class="cp-btn" data-new>' + I.plus + 'New client</button></div>' +
      (DEMO ? '' : '<div class="cp-bans">' + banner('crew', 'Crew', 'Your DMs, the game and today', 'https://www.funnal.co.uk/crew') + banner('pipe', 'Pipeline', 'Prospects, quotes and your diary', 'https://www.funnal.co.uk/crew#pipeline') + '</div>') +
      '<div class="cp-figs">' + fig(l.length, l.length === 1 ? 'client' : 'clients') + fig(wait, wait === 1 ? 'thing to chase' : 'things to chase') + fig(Math.round(due), 'due in 30 days', 1) + '</div>' + knock() + chase + stripeSet() +
      (l.length ? '<div class="cp-cls">' + l.map(function (c) {
        var P = portal(c.id), s = steps(c.id), k = encodeURIComponent(c.slug || c.id), n = upcoming(pays(c), 1)[0];
        return '<a class="cp-cl cp-rise" style="--a:' + hex(c.accent) + '" href="#/client/' + k + '">' + mark(c) + '<span class="n"><b>' + esc(c.name) + '</b><small class="' + (P.is_open ? 'open' : '') + '">' + (P.is_open ? 'Open' : 'Not open yet') + '</small></span><span class="sp">' + spaces(c).filter(function (x) { return x !== 'start' && x !== 'docs' && x !== 'payments'; }).map(function (x) { return '<i title="' + SP[x].n + '">' + I[SP[x].i] + '</i>'; }).join('') + '</span>' +
          '<span class="st">' + (s.all.length ? '<span class="cp-bar"><i style="--w:' + s.pc + '"></i></span><small>' + (s.pc === 1 ? 'Onboarded' : s.must ? s.must + ' waiting on them' : s.all.some(function (t) { return !t.done_at && t.owner === 'funnal'; }) ? 'Waiting on us' : 'Nothing needed') + '</small>' : '<small>' + (spaces(c).indexOf('start') < 0 && spaces(c).length ? 'Nothing needed' : 'No checklist') + '</small>') + '</span><span class="py">' + (n ? '<b>' + (n.p.amount ? money(n.p.amount) : '') + '</b><small>' + fmt(n.d, { day: 'numeric', month: 'short' }) + '</small>' : '') + paidChip(c) + '</span></a>';
      }).join('') + '</div>' : empty('clients', 'No clients yet', 'Add your first one and their portal is ready in a minute.')) +
      (pay.length ? '<h2 class="cp-sh cp-rise">Coming in</h2><ol class="cp-line cp-rise">' + pay.slice(0, 5).map(function (u, i) { return '<li style="--k:' + i + '" class="' + (i ? '' : 'on') + '"><i></i><b>' + fmt(u.d, { day: 'numeric', month: 'short' }) + '</b><small>' + esc(u.c.name) + ', ' + money(u.p.amount) + '</small></li>'; }).join('') + '</ol>' : '') +
      (got.length ? '<h2 class="cp-sh cp-rise">Paid lately</h2><section class="cp-card cp-rise"><ul class="cp-pays rc">' + got.slice(0, 6).map(function (u) { return payRow(Object.assign({}, u.p, { label: u.c.name })); }).join('') + '</ul></section>' : '');
  }
  function knock() {
    var l = []; S.D.clients.forEach(function (c) {
      var n = unread(c.id), q = T().requests.filter(function (x) { return x.client_id === c.id && x.status === 'new' && !x.us; }).length, k = encodeURIComponent(c.slug || c.id), m = chats(c.id).filter(function (x) { return !x.us; }).pop(), nm = esc(c.contact_name || c.name);
      if (n) l.push('<a class="cp-ask new cp-rise" href="#/chat/' + k + '">' + mark(c) + '<span><b>' + nm + ' sent ' + (n === 1 ? 'a message' : n + ' messages') + '</b><small class="cut">' + esc(m.body || 'A photo') + '</small></span>' + I.arrow + '</a>');
      if (q) l.push('<a class="cp-ask new cp-rise" href="#/inbox">' + mark(c) + '<span><b>' + nm + ' asked for ' + (q === 1 ? 'a change' : q + ' changes') + '</b>Have a look and move it along.</span>' + I.arrow + '</a>');
    }); return l.join('');
  }
  function row(k, id, t, s, x) { return '<li><button class="r" data-edit="' + k + ':' + esc(id) + '"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</button>' + (x || '') + '</li>'; }
  function box(h, b, add, hint) { return '<section class="cp-card cp-ed cp-rise"><div class="cp-ch"><h2>' + h + '</h2>' + (add ? '<button class="cp-lk" data-edit="' + add + ':">' + I.plus + 'Add</button>' : '') + '</div>' + (hint ? '<p class="cp-mu">' + hint + '</p>' : '') + b + '</section>'; }
  function viewEdit(c) {
    var P = portal(c.id), t = of('tasks', c.id), pj = of('projects', c.id), d = of('docs', c.id), py = of('payments', c.id), ms = (S.members || []).filter(function (m) { return m.client_id === c.id && m.role === 'client'; }), k = encodeURIComponent(c.slug || c.id);
    var ul = function (x) { return x ? '<ul class="cp-rows">' + x + '</ul>' : ''; };
    return '<a class="cp-back cp-rise" href="#/clients">' + I.back + 'Clients</a><div class="cp-eh cp-rise">' + mark(c, 'lg') + '<div><h1>' + say(c.name) + '</h1><button class="cp-lk" data-edit="client:' + esc(c.id) + '">Name, logo and social payment</button></div><a class="cp-btn ghost" href="#/chat/' + k + '">Chat' + (unread(c.id) ? ' <i class="cp-n">' + unread(c.id) + '</i>' : '') + '</a><a class="cp-btn ghost" href="#/as/' + k + '/home">See what they see</a></div>' +
      '<label class="cp-open cp-rise"><span><b>' + (P.is_open ? 'Their portal is open' : 'Their portal is closed') + '</b>' + (P.is_open ? 'They can log in and see everything below.' : 'Get it ready first. They can\u2019t see any of this yet.') + '</span><input type="checkbox" role="switch" data-open' + (P.is_open ? ' checked' : '') + '><i></i></label>' +
      '<div class="cp-eg"><div>' +
      box('Their spaces', '<div class="cp-chips">' + ORDER.map(function (x) { var on = (P.spaces || []).indexOf(x) >= 0; return '<button class="cp-chip' + (on ? ' on' : '') + '" data-space="' + x + '" aria-pressed="' + on + '">' + I[SP[x].i] + SP[x].n + '</button>'; }).join('') + '</div>') +
      box('Getting started', ul(t.map(function (x, i) { return row('tasks', x.id, esc(x.title), (x.done_at ? 'Done ' + fmt(x.done_at, { day: 'numeric', month: 'short' }) : x.owner === 'funnal' ? 'Ours to do' : 'Theirs to do') + (x.optional ? ', optional' : ''), '<span class="mv"><button data-mv="' + esc(x.id) + ':-1" aria-label="Move up"' + (i ? '' : ' disabled') + '>' + I.up + '</button><button data-mv="' + esc(x.id) + ':1" aria-label="Move down"' + (i < t.length - 1 ? '' : ' disabled') + '>' + I.down + '</button></span>'); }).join('')) + '<div class="cp-chips rd"><small>Ready-made</small>' + Object.keys(READY).map(function (x) { return '<button class="cp-chip" data-ready="' + x + '">' + I.plus + READY[x].n + '</button>'; }).join('') + '</div>', 'tasks') +
      box('Their first hello', '<div class="cp-chips"><button class="cp-chip" data-welcome>' + I.home + 'See their welcome</button></div>', 0, 'Plays once, the first time they log in.') +
      box('Projects', ul(pj.map(function (x) { return row('projects', x.id, SP[x.kind].n + (x.name ? ', ' + esc(x.name) : ''), STAGE[x.kind][x.stage][0] + (wrapped(x) ? ', waiting to be unveiled' : x.revealed_at ? ', unveiled ' + fmt(iso(new Date(x.revealed_at)), { day: 'numeric', month: 'short' }) : ''), x.reveal_at ? '<button class="cp-lk" data-unveil="' + esc(x.id) + '">Watch</button>' : ''); }).join('')), 'projects', pj.length ? '' : 'A website, CRM or brand, and the stage it\u2019s at.') + '</div><div>' +
      box('Changes', (function (l) { return l.length ? '<ul class="cp-rqs in">' + l.slice(0, 4).map(function (q) { return reqCard(q, 1); }).join('') + '</ul>' : ''; })(asks(c.id).filter(function (q) { return q.status !== 'done'; })) + '<div class="cp-chips"><button class="cp-chip" data-askfor="">' + I.plus + 'Add one for them</button></div>', 0, asks(c.id).some(function (q) { return q.status !== 'done'; }) ? '' : 'Nothing waiting. What they ask for lands here.') +
      box('A note from us', '<textarea class="cp-in" data-note rows="3" maxlength="400" aria-label="Note" placeholder="Shows at the top of their home. Keep it friendly.">' + esc(P.note || '') + '</textarea>') +
      box('Documents', ul(d.map(function (x) { return row('docs', x.id, esc(x.title), KIND[x.kind][0]); }).join('')), 'docs', d.length ? '' : 'Links to files in Google Drive.') +
      box('Payments', ul((c.billing_start && c.billing_amount ? row('client', c.id, 'Social media', money(c.billing_amount) + ' ' + EVERY[c.billing_every === '4weeks' ? '4weeks' : 'month'] + ', shared with the calendar') : '') + py.map(function (x) { return row('payments', x.id, esc(x.label), (x.amount ? money(x.amount) + ' ' + EVERY[x.every] : cap(EVERY[x.every])) + (/^funnal$/i.test(x.paid_to) ? '' : ', to ' + esc(x.paid_to))); }).join('')), 'payments') + stripeBox(c) +
      box('Links and contacts', ul(row('links', c.id, 'Shared folder', safe(P.drive_url) ? 'Added' : 'Not added') + row('links', c.id, 'Stripe payments page', safe(P.stripe_url) ? 'Added' : 'Not added') + row('links', c.id, 'Their contacts', people(c).map(function (p) { return esc(p.name); }).join(' and ')))) +
      box('Who can log in', ul(ms.map(function (m) { return '<li><span class="r"><b>' + esc(m.name || m.email) + '</b><small>' + esc(m.email) + '</small></span><button class="cp-lk" data-unm="' + esc(m.email) + '">Remove</button></li>'; }).join('')), 'members', S.members ? 'The same login works for their calendar.' : 'Loading\u2026') + '</div></div>';
  }

  /* ---- the pop-up form used for everything Sam edits. fields: [name, label, type, options] ---- */
  function sheet(title, fields, v, save, del, say) {
    say = Object.assign({ save: 'Save', del: 'Delete', deleted: 'Deleted', saved: 'Saved' }, say || {});
    var w = document.createElement('div'), prev = document.activeElement; w.className = 'cp-sheet';
    w.innerHTML = '<form role="dialog" aria-modal="true" aria-label="' + esc(title) + '" novalidate><div class="cp-ch"><h2>' + esc(title) + '</h2><button type="button" class="cp-ib" data-x aria-label="Close">' + I.x + '</button></div>' + fields.map(function (f) {
      var n = f[0], val = v[n] == null ? '' : v[n];
      if (f[2] === 'pick') return '<fieldset><legend>' + f[1] + '</legend><div class="cp-chips">' + f[3].map(function (o) { return '<label class="cp-chip"><input type="radio" name="' + n + '" value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div></fieldset>';
      if (f[2] === 'hint') return '<p class="cp-mu cp-hint">' + f[1] + '</p>';
      if (f[2] === 'photo') return '<div class="cp-ph"><span class="cp-av">' + pic(val, S.m.name) + '</span><span><label class="cp-lk">' + f[1] + '<input type="file" accept="image/jpeg,image/png"></label><button type="button" class="cp-lk" data-rm' + (val ? '' : ' hidden') + '>Remove</button></span></div>';
      if (f[2] === 'snap') return '<div class="cp-sn" data-sn="' + n + '"><label class="cp-chip">' + I.cam + '<span>' + f[1] + '</span><input type="file" accept="image/*"></label><span class="pv" hidden></span></div>';
      if (f[2] === 'list') return '<fieldset class="cp-list"><legend>' + f[1] + '</legend><input class="cp-in" type="search" data-lq placeholder="Search" aria-label="Search"><div>' + f[3].map(function (o) { return '<label data-t="' + esc((o[1] + ' ' + o[2]).toLowerCase()) + '"><input type="radio" name="' + n + '" value="' + esc(o[0]) + '"' + (val === o[0] ? ' checked' : '') + '><i></i><span><b>' + esc(o[1]) + '</b>' + esc(o[2]) + '</span>' + (o[3] ? '<em>Looks right</em>' : '') + '</label>'; }).join('') + '<p class="cp-mu" hidden>Nobody by that name.</p></div></fieldset>';
      if (f[2] === 'tick') return '<label class="cp-open sm"><span><b>' + f[1] + '</b></span><input type="checkbox" role="switch" name="' + n + '"' + (val ? ' checked' : '') + '><i></i></label>';
      return '<label class="cp-f"><span>' + f[1] + '</span>' + (f[2] === 'area' ? '<textarea class="cp-in" name="' + n + '" rows="3">' + esc(val) + '</textarea>' : '<input class="cp-in" name="' + n + '" type="' + (f[2] === 'current' ? 'password' : f[2] || 'text') + '" value="' + esc(val) + '"' + (f[2] === 'number' ? ' step="0.01" min="0" inputmode="decimal"' : '') + (f[3] ? ' placeholder="' + esc(f[3]) + '"' : '') + (f[2] === 'password' ? ' autocomplete="new-password"' : f[2] === 'current' ? ' autocomplete="current-password"' : f[2] === 'tel' ? ' autocomplete="tel"' : '') + '>') + '</label>';
    }).join('') + '<div class="cp-err" role="alert"></div><div class="cp-sf">' + (del ? '<button type="button" class="cp-btn ghost bad" data-del>' + say.del + '</button>' : '') + '<button class="cp-btn" type="submit">' + say.save + '</button></div></form>';
    root.appendChild(w); document.documentElement.classList.add('cp-lock'); SND('open');
    var lq = $('[data-lq]', w); if (lq) lq.oninput = function () { var q = lq.value.trim().toLowerCase(), n = 0; $$('.cp-list label', w).forEach(function (l) { l.hidden = l.dataset.t.indexOf(q) < 0; if (!l.hidden) n++; }); $('.cp-list p', w).hidden = !!n; };
    var snaps = {}; $$('[data-sn]', w).forEach(function (z) { var p = $('[type=file]', z), v = $('.pv', z), n = z.dataset.sn; p.onchange = async function () { var q = p.files[0]; p.value = ''; if (!q) return; try { snaps[n] = await smaller(q); v.hidden = false; v.innerHTML = '<img src="' + snaps[n].url + '" alt=""><button type="button" aria-label="Take the photo off">' + I.x + '</button>'; $('button', v).onclick = function () { delete snaps[n]; v.hidden = true; }; SND('tap'); } catch (e) { $('.cp-err', w).textContent = 'We couldn\u2019t open that picture. Please try a JPG or PNG.'; SND('err'); } }; });
    var f = $('form', w); function shut() { w.classList.add('out'); document.documentElement.classList.remove('cp-lock'); document.removeEventListener('keydown', kd); setTimeout(function () { w.remove(); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); }, REDUCED ? 0 : 240); }
    function kd(e) { if (e.key === 'Escape') { SND('close'); shut(); } if (e.key === 'Tab') { var q = $$('button,input,textarea', f).filter(function (x) { return x.offsetParent; }), a = q[0], z = q[q.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
    document.addEventListener('keydown', kd);
    w.addEventListener('mousedown', function (e) { if (e.target === w) shut(); }); $('[data-x]', w).onclick = function () { SND('close'); shut(); };
    var D = $('[data-del]', w); if (D) D.onclick = async function () { if (!D.dataset.sure) { D.dataset.sure = 1; D.textContent = 'Sure? Tap again'; setTimeout(function () { if (D.isConnected) { delete D.dataset.sure; D.textContent = say.del; } }, 3000); return; } try { await del(); shut(); SND('off'); render(1); toast(say.deleted); } catch (e) { fail(e); } };
    f.onsubmit = async function (e) {
      e.preventDefault(); var o = {}, er = $('.cp-err', f), b = $('[type=submit]', f); er.textContent = '';
      fields.forEach(function (x) { if (x[2] === 'hint' || x[2] === 'photo') return; if (x[2] === 'snap') { o[x[0]] = snaps[x[0]] || null; return; } var i = f.elements[x[0]]; o[x[0]] = x[2] === 'list' ? ($('[name=' + x[0] + ']:checked', f) || {}).value || null : x[2] === 'tick' ? i.checked : x[2] === 'number' ? (i.value === '' ? null : +i.value) : x[2] === 'password' || x[2] === 'current' ? i.value : (i.value || '').trim() || null; });
      for (var i = 0; i < fields.length; i++) { var x = fields[i]; if (x[2] === 'url' && o[x[0]] && !safe(o[x[0]])) { er.textContent = x[1] + ' needs to be a link starting https://'; SND('err'); f.elements[x[0]].focus(); return; } }
      b.disabled = true; try { var bad = await save(o); if (bad) { er.textContent = bad; SND('err'); b.disabled = false; return; } shut(); SND('save'); if (S.r) render(1); if (say.saved) toast(say.saved); } catch (x) { b.disabled = false; er.textContent = /duplicate/i.test(x.message || '') ? 'That\u2019s already in use.' : 'That didn\u2019t save. Please try again.'; console.warn(x); SND('err'); }
    };
    setTimeout(function () { var a = $('input:not([type=radio]):not([type=checkbox]),textarea', f); if (a && innerWidth > 760) a.focus(); }, 60);
  }
  function nextSort(k, id) { return of(k, id).reduce(function (m, x) { return Math.max(m, (x.sort || 0) + 1); }, 0); }
  function slugify(s) { return String(s || '').toLowerCase().replace(/^the\s+/, '').replace(/\b(company|co|ltd|limited)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  var ED = {
    tasks: ['step', [['title', 'What needs doing'], ['detail', 'A little more detail', 'area'], ['owner', 'Who does it', 'pick', [['client', 'Them'], ['funnal', 'Us']]], ['link', 'Link', 'url', 'https://'], ['link_label', 'Words on the link', 'text', 'Open the guide'], ['optional', 'Optional', 'tick']], { owner: 'client' }, 'title'],
    projects: ['project', [['kind', 'What is it', 'pick', [['website', 'Website'], ['crm', 'CRM'], ['branding', 'Branding']]], ['stage', 'Stage', 'pick', [0, 1, 2, 3, 4].map(function (n) { return [n, n + 1]; })], ['name', 'Name, if they have more than one'], ['url', 'Link for them to open', 'url', 'https://'], ['image_url', 'Picture of it', 'url', 'https://'], ['note', 'A note about this', 'area'], ['live_on', 'Live since', 'date'], ['reveal', 'Unveil it. Hidden until they tap, then the big reveal', 'tick']], { kind: 'website', stage: 0 }],
    docs: ['document', [['title', 'Name'], ['url', 'Google Drive link', 'url', 'https://drive.google.com/\u2026'], ['kind', 'Type', 'pick', [['agreement', 'Agreement'], ['guide', 'Guide'], ['brand', 'Brand'], ['folder', 'Folder'], ['other', 'Other']]], ['note', 'Small print under the name', 'text', 'Signed']], { kind: 'agreement' }, 'title', 'url'],
    payments: ['payment', [['label', 'What it\u2019s for', 'text', 'Website care plan'], ['amount', 'Amount (\u00A3)', 'number'], ['every', 'How often', 'pick', [['month', 'Monthly'], ['4weeks', 'Four weeks'], ['year', 'Yearly'], ['once', 'One-off']]], ['starts_on', 'First payment', 'date'], ['ends_on', 'Last payment, if there is one', 'date'], ['paid_to', 'Paid to'], ['note', 'Note']], { every: 'month', paid_to: 'Funnal' }, 'label']
  };
  function edit(k, id) {
    var c = S.r.c;
    if (k === 'client' || k === 'new') {
      var v = k === 'new' ? { accent: '#C7B1B1', billing_every: '4weeks' } : c;
      return sheet(k === 'new' ? 'New client' : 'Edit client', [['name', 'Business name'], ['contact_name', 'Their first name'], ['logo_url', 'Logo link', 'url', 'https://'], ['accent', 'Colour', 'color'], ['billing_amount', 'Social media payment (\u00A3), if they have one', 'number'], ['billing_every', 'Social payment repeats', 'pick', [['4weeks', 'Every four weeks'], ['month', 'Every month']]], ['billing_start', 'First social payment', 'date']], v, async function (o) {
        if (!o.name) return 'Please add their business name.'; if (k !== 'new') o.id = c.id; else { o.slug = slugify(o.name); if (!o.slug || cl(o.slug)) return 'There\u2019s already a client with that name.'; o.platforms = ['instagram', 'facebook']; o.has_calendar = false; }
        var r = put('clients', await api.client(o)); if (k === 'new') { put('portals', await api.portal({ client_id: r.id }), 'client_id'); location.hash = '#/client/' + encodeURIComponent(r.slug); }
      });
    }
    if (k === 'links') { var P = portal(c.id), T = people(c), a = T[0] || {}, b = T[1] || {}; return sheet('Links and contacts', [['drive_url', 'Shared Google Drive folder', 'url', 'https://drive.google.com/\u2026'], ['stripe_url', 'Stripe payments page', 'url', 'https://billing.stripe.com/\u2026'], ['mark_url', 'Square logo, just for their portal', 'url', 'https://'], ['n1', 'Main contact'], ['e1', 'Email', 'email'], ['w1', 'WhatsApp link', 'url', 'https://wa.me/44\u2026'], ['n2', 'Second contact'], ['e2', 'Email', 'email']], { drive_url: P.drive_url, stripe_url: P.stripe_url, mark_url: P.mark_url, n1: a.name, e1: a.email, w1: a.whatsapp, n2: b.name, e2: b.email }, async function (o) {
      var l = []; if (o.n1) l.push({ name: o.n1, role: a.role || 'Your main contact', email: o.e1, whatsapp: o.w1 }); if (o.n2) l.push({ name: o.n2, role: b.role || 'Also on your team', email: o.e2 });
      put('portals', await api.portal(Object.assign({}, P, { drive_url: o.drive_url, stripe_url: o.stripe_url, mark_url: o.mark_url, contacts: l })), 'client_id');
    }); }
    if (k === 'stripe') return match(c);
    if (k === 'members') return sheet('Add a login', [['name', 'Their name'], ['email', 'Their email', 'email']], {}, async function (o) { if (!/^\S+@\S+\.\S+$/.test(o.email || '')) return 'Please add their email.'; await api.member({ email: o.email.toLowerCase(), name: o.name, role: 'client', client_id: c.id }); S.members = await api.members(); setTimeout(function () { toast('Added. Now create their login in Supabase.'); }, 50); });
    var E = ED[k], cur = id && S.D[k].find(function (x) { return x.id === id; });
    var F = E[1]; if (k === 'projects' && cur) F = F.filter(function (f) { return f[0] !== 'kind'; }).map(function (f) { return f[0] === 'stage' ? ['stage', 'Stage', 'pick', STAGE[cur.kind].map(function (s, i) { return [i, s[0]]; })] : f; });
    sheet((cur ? 'Edit ' : 'New ') + E[0], F, k === 'projects' ? Object.assign({}, cur || E[2], { reveal: !!(cur && wrapped(cur)) }) : cur || E[2], async function (o) {
      if (k === 'projects') { if (o.reveal && !o.url && !o.image_url) return 'To unveil it, please add the link or a picture first.'; if (o.reveal && !(cur && wrapped(cur))) { o.reveal_at = new Date().toISOString(); o.revealed_at = null; } if (!o.reveal && cur && wrapped(cur)) o.reveal_at = null; delete o.reveal; }
      for (var i = 3; i < 5; i++) if (E[i] && !o[E[i]]) return i === 3 ? 'Please add a name.' : 'Please add the link.';
      if ('stage' in o) o.stage = +o.stage; if (k === 'projects' && !o.name) o.name = ''; if (k === 'payments' && !o.paid_to) o.paid_to = 'Funnal';
      if (cur) o.id = cur.id; else { o.client_id = c.id; o.sort = nextSort(k, c.id); } put(k, await api.save('cp_' + k, o));
      if (k === 'projects' && !cur) await space(c, o.kind, true);
    }, cur && async function () { await api.del('cp_' + k, cur.id); S.D[k] = S.D[k].filter(function (x) { return x.id !== cur.id; }); });
  }
  // Pick which Stripe customer a client is. Likely ones come first, but a person always chooses.
  async function match(c) {
    var r; try { r = await api.stripe({ do: 'customers' }); } catch (e) { return fail(e); } if (r.key) { S.st = { key: r.key, need: r.need, clients: {} }; render(1); return; }
    var now = S.st && S.st.clients[c.id], mail = people(c).map(function (p) { return p.email; }).concat((S.members || []).filter(function (m) { return m.client_id === c.id; }).map(function (m) { return m.email; })).filter(function (e) { return e && !/@funnal\.co\.uk$/i.test(e); }).map(function (e) { return e.toLowerCase(); });
    var key = c.name.toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ''), first = key.length > 3 ? c.name.toLowerCase().replace(/^the\s+/, '').split(/\s+/).filter(function (w) { return w.length > 3; })[0] || key : key;
    var l = r.customers.map(function (u) { var t = (u.name + ' ' + u.email).toLowerCase(), z = mail.indexOf(u.email.toLowerCase()) >= 0 ? 3 : t.replace(/[^a-z0-9]+/g, '').indexOf(key) >= 0 ? 2 : t.indexOf(first) >= 0 ? 1 : 0; return [u.id, u.name || u.email || 'No name', u.name ? u.email : '', z]; }).sort(function (a, b) { return b[3] - a[3] || a[1].localeCompare(b[1]); });
    if (!l.length) { toast('There are no customers in Stripe yet.', 1); return; }
    sheet('Match ' + c.name, [['cus', 'Which Stripe customer are they?', 'list', l]], {}, async function (o) {
      if (!o.cus) return 'Please pick one.'; var u = l.find(function (x) { return x[0] === o.cus; }); try { await api.pair(c.id, o.cus, u[1].slice(0, 200)); } catch (e) { if (/duplicate|unique/i.test(e.message || '')) return 'Another client is already matched to them.'; throw e; }
      delete S.one[c.id]; stripe(1);
    }, now && async function () { await api.pair(c.id, null); delete S.st.clients[c.id]; delete S.one[c.id]; }, { save: 'Match', saved: 'Matched', del: 'Unmatch', deleted: 'Unmatched' });
  }
  async function space(c, x, on) { var P = portal(c.id), s = (P.spaces || []).filter(function (y) { return y !== x; }); if (on) s.push(x); put('portals', await api.portal(Object.assign({}, P, { spaces: ORDER.filter(function (y) { return s.indexOf(y) >= 0; }) })), 'client_id'); if (x === 'calendar' && !DEMO) put('clients', await api.client({ id: c.id, has_calendar: on })); }

  /* ---- clicks ---- */
  async function tick(li) {
    var id = li.dataset.step; if (S.busy[id]) return; S.busy[id] = 1;
    var t = S.D.tasks.find(function (x) { return x.id === id; }), v = !t.done_at, b = $('.cp-ck', li), c = S.r.c, was = t.done_at;
    t.done_at = v ? new Date().toISOString() : null; li.classList.toggle('on', v); b.setAttribute('aria-checked', v); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    var st = steps(c.id), all = v && !st.mine.length; SND(v ? all ? 'all' : 'save' : 'off'); if (all) confetti(b);
    try { var r = await api.tick(id, v); if (r) put('tasks', r); setTimeout(function () { if (li.isConnected) li.classList.add('go'); setTimeout(function () { delete S.busy[id]; if (S.r.c === c && li.isConnected) render(1); }, REDUCED ? 0 : 320); }, REDUCED ? 0 : v ? 620 : 80); }
    catch (e) { t.done_at = was; delete S.busy[id]; render(1); fail(e); }
  }
  root.addEventListener('click', async function (e) {
    var b = e.target.closest('button,a'); if (!b) return; var d = b.dataset;
    if (DEMO && b.tagName === 'A' && (/^mailto:/.test(b.href) || b.target === '_blank' && !/funnal\.co\.uk/.test(b.href))) { e.preventDefault(); toast('In your portal, this opens the real thing.'); return; }
    if (b.tagName === 'A' && b.getAttribute('href').charAt(0) === '#') { if (b.className === 'cp-skip') { e.preventDefault(); $('#cp-main').focus(); return; } SND('tap'); tapped = b; var m = b.closest('.cp-moreb'); if (m) m.remove(); if (EMBED) { e.preventDefault(); location.replace(b.getAttribute('href')); } return; }
    if ('themeTgl' in d) { flip(b); return; }
    if ('menu' in d) { menu(b); return; }
    if ('more' in d) { var o = $('.cp-moreb'); if (o) { o.remove(); return; } SND('open'); var n = document.createElement('div'); n.className = 'cp-moreb'; n.innerHTML = '<nav aria-label="More">' + S.rest + '</nav>'; n.onclick = function (x) { if (x.target === n) n.remove(); }; root.appendChild(n); $$('a', n).forEach(function (a) { a.classList.toggle('on', a.dataset.k === S.r.s); }); return; }
    if (d.snap) { var su = S.ph[d.snap]; if (!su) return; SND('open'); var lb = document.createElement('div'); lb.className = 'cp-lb'; lb.innerHTML = '<img src="' + esc(su) + '" alt="The photo"><button class="cp-ib" aria-label="Close">' + I.x + '</button>'; var off = function () { lb.remove(); document.removeEventListener('keydown', ky); b.focus({ preventScroll: true }); }, ky = function (x) { if (x.key === 'Escape') off(); }; lb.onclick = function (x) { x.stopPropagation(); off(); }; document.addEventListener('keydown', ky); root.appendChild(lb); $('button', lb).focus(); return; }
    if (d.start) { var ta = $('.cp-comp textarea'); if (ta) { ta.value = d.start + ': '; ta.focus(); ta.dispatchEvent(new Event('input')); } return; }
    if (d.again) { var pm = (S.pend[S.r.c.id] || []).find(function (x) { return x.id === d.again; }); if (pm) { pm.pend = 'wait'; paint(); send(S.r.c, pm); } return; }
    if ('askfor' in d) { if (S.r.v === 'as') { toast('They tap this to ask for a change.'); return; } askChange(S.r.c, d.askfor); return; }
    if (d.unveil) { var up = S.D.projects.find(function (x) { return x.id === d.unveil; }); if (up) reveal(S.r.c, up); return; }
    if ('welcome' in d) { welcome(S.r.c); return; }
    if ('app' in d) { addApp(); return; } if ('noapp' in d) { try { localStorage.setItem('cp-app', '1'); } catch (x) {} SND('tap'); b.closest('.cp-ask').remove(); return; }
    if (b.closest('.cp-full')) return;
    if (b.classList.contains('cp-ck') && b.tagName === 'BUTTON') { tick(b.closest('.cp-step')); return; }
    if (!admin()) return; var c = S.r.c;
    try {
      if (d.req) editReq(d.req);
      if ('new' in d) edit('new');
      if (d.edit) { var q = d.edit.split(':'); edit(q[0], q[1]); }
      if (d.space) { SND('tap'); await space(c, d.space, !b.classList.contains('on')); render(1); }
      if (d.mv) { var z = d.mv.split(':'), l = of('tasks', c.id), i = l.findIndex(function (x) { return x.id === z[0]; }), j = i + +z[1]; if (!l[j]) return; SND('tap'); l.splice(j, 0, l.splice(i, 1)[0]); var ch = []; l.forEach(function (x, n) { if (x.sort !== n) { x.sort = n; ch.push(x); } }); render(1); for (var y = 0; y < ch.length; y++) await api.save('cp_tasks', { id: ch[y].id, sort: ch[y].sort }); }
      if (d.ready) { var have = of('tasks', c.id).map(function (x) { return x.title; }), so = nextSort('tasks', c.id), add = READY[d.ready].l.filter(function (x) { return have.indexOf(x[0]) < 0; }); if (!add.length) { toast('They already have all of those.'); return; } b.disabled = true; (await api.many('cp_tasks', add.map(function (x, n) { return { client_id: c.id, title: x[0], detail: x[1], owner: x[2] ? 'funnal' : 'client', optional: !!x[3], sort: so + n }; }))).forEach(function (r) { put('tasks', r); }); SND('save'); render(1); toast(plural(add.length, 'step') + ' added'); }
      if (d.unm) { if (!d.sure) { d.sure = 1; b.textContent = 'Sure?'; setTimeout(function () { if (b.isConnected) { delete d.sure; b.textContent = 'Remove'; } }, 3000); return; } await api.unmember(d.unm); S.members = await api.members(); SND('off'); render(1); }
    } catch (x) { fail(x); render(1); }
  });
  root.addEventListener('change', async function (e) {
    if (!admin() || !S.r || S.r.v !== 'edit') return; var t = e.target, c = S.r.c, P = portal(c.id);
    try {
      if ('open' in t.dataset) { put('portals', await api.portal(Object.assign({}, P, { is_open: t.checked })), 'client_id'); SND(t.checked ? 'save' : 'off'); render(1); }
      if ('note' in t.dataset) { var v = t.value.trim() || null; put('portals', await api.portal(Object.assign({}, P, { note: v, note_at: v ? new Date().toISOString() : null })), 'client_id'); SND('save'); toast('Saved'); }
    } catch (x) { fail(x); render(1); }
  });
  root.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.parentNode.classList.contains('im')) t.closest('.cp-shot').classList.add('no'); else if (t && t.tagName === 'IMG' && t.parentNode.classList.contains('cp-mark')) { t.parentNode.classList.remove('img', 'tl'); t.parentNode.textContent = (t.alt || '?').replace(/^the\s+/i, '').charAt(0).toUpperCase(); } }, true);
  function menu(b) {
    var h = b.parentNode, m = $('.cp-menu', h); if (m) { m.remove(); b.setAttribute('aria-expanded', 'false'); return; } SND('tap'); b.setAttribute('aria-expanded', 'true');
    m = document.createElement('div'); m.className = 'cp-menu'; m.innerHTML = '<p><b>' + esc(S.m.name || 'Hello') + '</b>' + esc(S.m.email) + '</p>' + (DEMO ? '' : '<button data-m="me">Your profile</button>') + '<button data-m="snd">Sounds<small>' + (SND.on() ? 'On' : 'Off') + '</small></button>' + (DEMO ? '' : (S.tx && (S.tx.can || S.tx.no && S.tx.no.length) ? '<button data-m="tx">Codes by text<small>' + (!S.tx.can ? 'Not set up' : S.tx.phone ? 'On' : 'Off') + '</small></button>' : '') + (admin() ? '<button data-m="al">Email alerts<small>' + (T().alerts.indexOf(S.m.email) >= 0 ? 'On' : 'Off') + '</small></button>' : '') + (TOUCH && !ALONE ? '<button data-m="app">Add to your phone</button>' : '') + '<button data-m="pw">Change password</button><button data-m="out">Log out</button>'); h.appendChild(m);
    m.onclick = async function (e) { var k = (e.target.closest('button') || { dataset: {} }).dataset.m; if (!k) return; e.stopPropagation(); if (k === 'snd') { SND.set(!SND.on()); $('small', m).textContent = SND.on() ? 'On' : 'Off'; return; } m.remove(); if (k === 'out') { try { await api.signOut(); } catch (x) {} S.me = S.m = S.D = S.members = S.st = S.T = null; S.Ts = ''; S.ph = {}; S.pend = {}; S.draft = {}; S.known = {}; S.sta = 0; S.one = {}; S.extra = {}; last = ''; login(); }
      if (k === 'al') { var av = T().alerts.indexOf(S.m.email) < 0; try { await api.alertMe(av); S.T = Object.assign({}, T(), { alerts: T().alerts.filter(function (x) { return x !== S.m.email; }).concat(av ? [S.m.email] : []) }); SND(av ? 'save' : 'off'); toast(av ? 'We\u2019ll email you when clients do something' : 'Email alerts are off'); } catch (x) { fail(x); } return; }
      if (k === 'app') addApp();
      if (k === 'me') profile();
      if (k === 'tx') texting();
      if (k === 'pw') sheet('Change password', [['c', 'Current password', 'current'], ['a', 'New password', 'password'], ['b', 'And again', 'password']], {}, async function (o) {
        if (!o.c) return 'Please add your current password.'; if (!o.a || o.a.length < 10) return 'Please use at least 10 characters.'; if (o.a.length > 72) return 'That\u2019s a bit long. 72 characters is the most.'; if (o.a !== o.b) return 'Those two don\u2019t match.';
        var r = await api.door({ do: 'change', current: o.c, password: o.a }); if (r.error) return r.error === 'current' ? 'That\u2019s not your current password.' : r.error === 'login' ? 'Please log out and back in, then try again.' : 'Too many tries. Give it a few minutes.'; trust(S.me.email, null);
      }, null, { saved: 'Password changed' }); };
    setTimeout(function () { document.addEventListener('click', function off(e) { if (!e.target.closest('.cp-menu')) { m.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', off); } }); }, 0);
  }

  /* ---- getting in ---- */
  function door(b) { site(!EMBED); last = ''; S.r = null; root.className = 'lg'; root.innerHTML = '<button class="cp-ib cp-lt" data-theme-tgl aria-label="Light or dark">' + I.moon + I.sun + '</button><div class="cp-door"><span class="cp-dl">' + LOGO + '</span>' + b + '</div>'; document.title = 'Client portal | Funnal'; }
  function login(msg) {
    door('<h1>Hello. <span>Come on in.</span></h1><form novalidate><label class="cp-f"><span>Email</span><input class="cp-in" name="e" type="email" autocomplete="username"></label><label class="cp-f"><span>Password</span><span class="cp-pw"><input class="cp-in" name="p" type="password" autocomplete="current-password"><button type="button" data-eye>Show</button></span></label><div class="cp-err" role="alert">' + esc(msg || '') + '</div><button class="cp-btn" type="submit">Log in</button><button class="cp-lk cp-fg" type="button" data-forgot>Forgotten your password?</button></form><a class="cp-lk" href="?demo">Not a client yet? See a demo' + I.arrow + '</a>');
    var f = $('form'); eye(f);
    $('[data-forgot]').onclick = function () { SND('tap'); forgot(f.e.value.trim()); };
    f.onsubmit = async function (e) {
      e.preventDefault(); var er = $('.cp-err'), b = $('[type=submit]', f); if (!f.e.value.trim() || !f.p.value) { er.textContent = 'Please add your email and password.'; return; }
      b.disabled = true; er.textContent = ''; try { S.me = await api.signIn(f.e.value.trim(), f.p.value); await enter(); } catch (x) { b.disabled = false; er.textContent = /invalid/i.test(x.message || '') ? 'That email and password don\u2019t match.' : 'We couldn\u2019t log you in. Please try again.'; SND('err'); }
    };
  }
  // Trusted devices skip the code for 30 days. The number kept here is useless without the password.
  function trust(e, v) { var k = 'cp-device', o = {}; try { o = JSON.parse(localStorage.getItem(k) || '{}'); } catch (x) {} e = e.toLowerCase(); if (v === undefined) return o[e] || ''; if (v) o[e] = v; else delete o[e]; try { localStorage.setItem(k, JSON.stringify(o)); } catch (x) {} }
  function mask(e) { var i = e.indexOf('@'); return e.charAt(0) + '\u2022\u2022\u2022' + e.slice(i); }
  // Password done. Straight in if this device is trusted or has had its code already, otherwise ask for one.
  async function enter() {
    if (await api.passed()) return start();
    var bad = 'That login isn\u2019t linked to a portal yet. Please message Sam.', r;
    if (!CODE && !await api.me(S.me.email.toLowerCase())) { await api.signOut(); login(bad); return; }
    try { r = await api.door({ do: 'send', device: trust(S.me.email) }); } catch (x) { console.warn(x); r = { error: 'broken' }; }
    if (r.error === 'login') { await api.signOut(); login('Please log in again.'); return; } if (r.done) return start();
    var mailed = 'We\u2019ve sent six numbers to <b>' + esc(mask(S.me.email)) + '</b>';
    codeStep({
      other: r.text && async function () { var x = await api.door({ do: 'send', email: true }); if (!x.error && !x.wait) { $('.cp-door h1').innerHTML = 'Check your <span>email.</span>'; $('.cp-door h1+p').innerHTML = mailed; } return x; },
      h: r.text ? 'Check your <span>phone.</span>' : 'Check your <span>email.</span>', p: r.text ? 'We\u2019ve texted six numbers to <b class="cp-nw">' + esc(r.text) + '</b>' : mailed, wait: r.wait, text: r.text, err: r.error ? 'We couldn\u2019t send your code. Please try again.' : '', keep: 1,
      send: function () { return api.door({ do: 'send' }); }, back: async function () { try { await api.signOut(); } catch (x) {} S.me = null; login(); },
      check: async function (c, k) { var x = await api.door({ do: 'check', code: c, remember: k }); if (x.device) trust(S.me.email, x.device); return x; }, done: start
    });
  }
  // A square cut from the middle, small enough to live beside their name
  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), i = new Image(); i.onerror = function () { URL.revokeObjectURL(u); no(new Error('picture')); };
      i.onload = function () { var n = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'), x = c.getContext('2d'), q = .86, d; c.width = c.height = 256; x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.imageSmoothingQuality = 'high'; x.drawImage(i, (i.naturalWidth - n) / 2, (i.naturalHeight - n) / 2, n, n, 0, 0, 256, 256); URL.revokeObjectURL(u); do { d = c.toDataURL('image/jpeg', q); q -= .15; } while (d.length > 88000 && q > .2); ok(d); };
      i.src = u;
    });
  }
  function profile() {
    var p = face(S.m.email), pick = null;
    sheet('Your profile', [['photo', 'Choose a picture', 'photo'], ['n', 'Your name']].concat(admin() ? [['t', 'What you do. Clients see this.', 'text', 'Your main contact']] : []), { photo: p.photo, n: S.m.name, t: p.title }, async function (o) {
      if (!o.n) return 'Please add your name.'; if (o.n.length > 40 || (o.t || '').length > 40) return 'A little shorter, please. 40 letters at most.';
      put('people', await api.profile(o.n, o.t || null, pick), 'email'); S.m.name = o.n; S.members = null; var a = $('.cp-top .cp-av'); if (a) a.innerHTML = pic(face(S.m.email).photo, o.n);
    });
    var f = $('.cp-sheet:last-child form'), av = $('.cp-ph .cp-av', f), rm = $('[data-rm]', f), inp = $('[type=file]', f);
    inp.onchange = async function () { if (!inp.files[0]) return; try { pick = await shrink(inp.files[0]); av.innerHTML = pic(pick); rm.hidden = false; $('.cp-err', f).textContent = ''; SND('tap'); } catch (e) { $('.cp-err', f).textContent = 'We couldn\u2019t open that picture. Please try a JPG or PNG.'; SND('err'); } inp.value = ''; };
    rm.onclick = function () { pick = ''; av.innerHTML = pic('', S.m.name); rm.hidden = true; SND('off'); };
  }
  // Their own mobile, proved with a code before it's used
  function why(w) {
    var c = w.split(' ')[1] || '';
    return { 20003: 'The keys don\u2019t match. Please check all three.', 70051: 'The secret doesn\u2019t match the key, or the key isn\u2019t allowed to send messages.', 21267: 'Your Twilio account is still on trial. Please upgrade it.', 21608: 'Your Twilio account is still on trial. Please upgrade it.', 21408: 'That country is switched off in Twilio, under Messaging, Settings, Geo permissions.', 60410: 'That country is switched off in Twilio, under Verify, Settings, Geo permissions.', 60220: 'That country is switched off in Twilio, under Verify, Settings, Geo permissions.', 21211: 'It says that isn\u2019t a real number.', 60200: 'It says that isn\u2019t a real number.', 60203: 'Too many tries on that number. Give it ten minutes.', 20404: 'It can\u2019t find the account or the Verify service. Please check the SIDs.' }[c] || 'The error code is ' + (c || w) + '.';
  }
  function texting() {
    var on = S.tx.phone, no = S.tx.no || [];
    if (!S.tx.can) return sheet('Codes by text', [['h', 'Still needed in Supabase, under Edge Functions, Secrets:<br><b>' + no.filter(function (x) { return !/^TWILIO_VERIFY_SERVICE$/.test(x); }).map(esc).join('<br>') + '</b>', 'hint']], {}, async function () { S.tx = await api.door({ do: 'texts' }); if (!S.tx.can) return 'Not there yet: ' + S.tx.no.filter(function (x) { return x !== 'TWILIO_VERIFY_SERVICE'; }).join(', '); setTimeout(texting, 300); }, null, { save: 'Check again', saved: '' });
    var tip = no.length ? 'Only you see this. ' + (no[0] === 'TWILIO_VERIFY_SERVICE' && no.length === 1 ? 'To text other countries, add <b>TWILIO_VERIFY_SERVICE</b> in Supabase.' : 'Please check in Supabase: <b>' + no.map(esc).join(', ') + '</b>') : S.tx.world ? 'Outside the UK? Start with + and your country code.' : '';
    sheet('Codes by text', [['n', on ? 'A different mobile' : 'Your mobile', 'tel', on || '07700 900123']].concat(tip ? [['h', tip, 'hint']] : []), {}, async function (o) {
      var n = (o.n || '').trim(), r = n ? await api.door({ do: 'phone', phone: n }) : { error: 'number' };
      if (r.error) return r.error === 'number' ? 'Please check that number.' + (S.tx.world ? ' Outside the UK, start with + and your country code.' : '') : r.error === 'uk' ? 'We can only text UK mobiles for now. Your codes will keep coming by email.' : r.error === 'text' && r.why ? 'Twilio said no. ' + why(r.why) : r.error === 'login' ? 'Please log out and back in, then try again.' : 'We can\u2019t send texts just now.';
      setTimeout(function () { codeStep({ h: 'Check your <span>phone.</span>', p: 'We\u2019ve texted six numbers to <b class="cp-nw">' + esc(r.text) + '</b>', wait: r.wait, text: 1, bk: 'Leave it as it was', send: function () { return api.door({ do: 'phone', phone: n }); }, back: start, check: function (c) { return api.door({ do: 'phone-check', code: c }); }, done: async function () { await start(); toast('Done. Your codes will come by text.'); } }); }, 60);
    }, on ? async function () { var r = await api.door({ do: 'phone-off' }); if (r.error) throw r; S.tx.phone = ''; } : null, { save: 'Text me a code', del: 'Turn off', deleted: 'Your codes will come by email', saved: '' });
  }
  function forgot(e) {
    door('<h1>Forgotten it? <span>Easily done.</span></h1><p>Pop in your email and we\u2019ll send you a code.</p><form novalidate><label class="cp-f"><span>Email</span><input class="cp-in" name="e" type="email" autocomplete="username" value="' + esc(e || '') + '"></label><div class="cp-err" role="alert"></div><button class="cp-btn" type="submit">Send me a code</button></form><button class="cp-lk" data-back>Back to log in</button>');
    var f = $('form'); $('[data-back]').onclick = function () { login(); }; if (!e) f.e.focus();
    f.onsubmit = async function (v) {
      v.preventDefault(); var m = f.e.value.trim(), er = $('.cp-err'), b = $('[type=submit]', f); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { er.textContent = 'Please check that email address.'; return; }
      b.disabled = true; try { await api.door({ do: 'forgot', email: m }); } catch (x) { b.disabled = false; er.textContent = 'That didn\u2019t work. Please try again.'; SND('err'); return; }
      var t; codeStep({ h: 'Check your <span>email.</span>', p: 'If <b>' + esc(m) + '</b> has a login, six numbers are on their way.', send: function () { return api.door({ do: 'forgot', email: m }); }, back: function () { login(); },
        check: async function (c) { var x = await api.door({ do: 'forgot-check', email: m, code: c }); t = x.ticket; return x; }, done: function () { fresh(m, t); } });
    };
  }
  function fresh(m, t) {
    door('<h1>That\u2019s you. <span>Pick a new password.</span></h1><form novalidate><input type="email" autocomplete="username" value="' + esc(m) + '" hidden><label class="cp-f"><span>New password</span><span class="cp-pw"><input class="cp-in" name="p" type="password" autocomplete="new-password"><button type="button" data-eye>Show</button></span></label><p class="cp-mu cp-len"><i></i>At least 10 characters</p><div class="cp-err" role="alert"></div><button class="cp-btn" type="submit">Save and log in</button></form>');
    var f = $('form'), len = $('.cp-len'); f.p.focus(); eye(f); f.p.oninput = function () { len.classList.toggle('on', f.p.value.length >= 10); };
    f.onsubmit = async function (e) {
      e.preventDefault(); var er = $('.cp-err'), b = $('[type=submit]', f), p = f.p.value; if (p.length < 10) { er.textContent = 'Please use at least 10 characters.'; return; } if (p.length > 72) { er.textContent = 'That\u2019s a bit long. 72 characters is the most.'; return; } b.disabled = true; er.textContent = '';
      try { var r = await api.door({ do: 'forgot-set', email: m, ticket: t, password: p }); if (r.error) { forgot(m); $('.cp-err').textContent = 'That code has run out. Please get a new one.'; return; } trust(m, r.device); S.me = await api.signIn(m, p); trust(m, r.device); SND('save'); await enter(); trust(m, null); }
      catch (x) { console.warn(x); b.disabled = false; er.textContent = 'That didn\u2019t work. Please try again.'; SND('err'); }
    };
  }
  function eye(f) { $('[data-eye]').onclick = function () { var s = f.p.type === 'password'; f.p.type = s ? 'text' : 'password'; this.textContent = s ? 'Hide' : 'Show'; }; }

  // Six boxes. When they're full they lift into a ring and circle while the code is checked, then fold into the Funnal plane, which takes off.
  function codeStep(o) {
    door('<h1>' + o.h + '</h1><p>' + o.p + '</p><div class="cp-code"><input inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" aria-label="Your six-number code" autocapitalize="off" spellcheck="false"><div class="bx" aria-hidden="true"><u></u>' + '<i></i>'.repeat(6) + '<b>' + LOGO + '</b></div></div><div class="cp-err" role="alert">' + esc(o.err || '') + '</div>' +
      (navigator.clipboard && navigator.clipboard.readText ? '<button type="button" class="cp-paste" data-paste>' + I.paste + 'Paste code</button>' : '') + (o.keep ? '<label class="cp-keep"><input type="checkbox"><i></i><span>Trust this device for 30 days</span></label>' : '') + '<p class="cp-mu cp-again"><button type="button" data-again></button>' + (o.other ? '<button type="button" data-other hidden>Email it instead</button>' : '') + '</p><button class="cp-lk" data-back>' + (o.bk || (o.keep ? 'Use a different login' : 'Back to log in')) + '</button>' + (CODE ? '<p class="cp-mu">This is a demo, so any six numbers will do. Try six zeros to see it say no.</p>' : ''));
    var box = $('.cp-code'), inp = $('input', box), bs = $$('.bx i', box), ring = $('.bx u', box), plane = $('.bx b', box), er = $('.cp-err'), ag = $('[data-again]'), ot = $('[data-other]'), ty = o.text ? 'text' : 'email', busy = false, was = '', left = 0, tm;
    var st = { mix: 0, r: 1, spin: 0, on: false }, step = function () { return (box.clientWidth - bs[0].offsetWidth) / 5; };
    function place() {
      var w = step(), R = Math.min(92, box.clientWidth / 2 - 26) * st.r, m = st.mix, k = 1 - Math.pow(1 - m, 3);
      bs.forEach(function (b, i) { var a = (i * 60 - 150) * Math.PI / 180 + st.spin, x0 = (i - 2.5) * w, x = x0 + (Math.cos(a) * R - x0) * k, y = Math.sin(a) * R * k - Math.sin(m * Math.PI) * (i % 2 ? 14 : -14); b.style.transform = 'translate(-50%,-50%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (Math.sin(st.spin * 2 + i) * 9 * k).toFixed(1) + 'deg) scale(' + (1 - .12 * k) * (.35 + .65 * st.r) + ')'; });
      ring.style.transform = 'translate(-50%,-50%) scale(' + (st.r * k).toFixed(3) + ')'; ring.style.opacity = k * st.r;
    }
    function tween(k, to, ms) { return new Promise(function (ok) { var from = st[k], t0; if (REDUCED || document.hidden) { st[k] = to; place(); return ok(); } (function f(t) { t0 = t0 || t || 0; var p = t ? Math.min(1, (t - t0) / ms) : 0; st[k] = from + (to - from) * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); place(); if (!box.isConnected) return; if (p < 1) requestAnimationFrame(f); else ok(); })(); setTimeout(function () { if (document.hidden) { st[k] = to; ok(); } }, ms + 200); }); }
    function whirl() { var l = 0, v = 0; (function f(t) { if (!st.on || !box.isConnected) return; if (l) { v = Math.min(3.200, v + (t - l) / 260); st.spin += v * Math.min(50, t - l) / 1000; place(); } l = t; requestAnimationFrame(f); })(0); }
    function show() { bs.forEach(function (b, i) { var c = was.charAt(i); if (b.textContent !== c) { b.textContent = c; if (c && !REDUCED) b.animate([{ scale: .82 }, { scale: 1.080, offset: .6 }, { scale: 1 }], { duration: 260, easing: 'ease-out' }); } b.className = (c ? 'v' : '') + (i === Math.min(was.length, 5) && document.activeElement === inp && !busy ? ' at' : ''); }); }
    async function go() {
      busy = true; inp.readOnly = true; er.textContent = ''; box.classList.add('up'); show(); st.on = !REDUCED; var c = was, r, t0 = Date.now(), k = o.keep && $('.cp-keep input').checked; whirl(); SND('open');
      var job = o.check(c, k).catch(function (x) { console.warn(x); return { error: 'broken' }; }); await tween('mix', 1, 620); r = await job; if (!REDUCED) await new Promise(function (y) { setTimeout(y, Math.max(0, 1500 - (Date.now() - t0))); });
      if (!box.isConnected) return;
      if (!r.error) {
        box.classList.add('yes'); $$('button,input', $('.cp-door')).forEach(function (n) { n.disabled = true; }); await tween('r', 0, 420); st.on = false; SND('all'); confetti(plane);
        if (!REDUCED) { plane.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.2) rotate(-40deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.150)', offset: .3 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .5 }, { opacity: 1, transform: 'translate(-62%,-38%) scale(.94) rotate(-4deg)', offset: .66 }, { opacity: 0, transform: 'translate(220%,-330%) scale(.7) rotate(6deg)' }], { duration: 1350, easing: 'ease-in-out', fill: 'both' }); await new Promise(function (y) { setTimeout(y, 1200); }); }
        else plane.style.opacity = 1;
        clearInterval(tm); try { await o.done(); } catch (x) { console.warn(x); login('We couldn\u2019t load your portal. Please try again.'); } return;
      }
      SND('err'); box.classList.add('no'); st.on = false; await tween('mix', 0, 420); st.spin = 0; box.classList.remove('up', 'no');
      er.textContent = r.error === 'locked' ? 'That\u2019s five tries. Please get a new code.' : r.error === 'expired' ? 'That code has run out. Please get a new one.' : r.error === 'wrong' ? 'That\u2019s not quite it. Have another look.' : 'We couldn\u2019t check that. Please try again.';
      if (!REDUCED) box.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 340 });
      busy = false; inp.readOnly = false; inp.value = was = ''; inp.focus(); show();
    }
    inp.oninput = function () { if (busy) return; var v = inp.value.replace(/\D/g, '').slice(0, 6); if (v.length > was.length) SND('tap'); was = v; if (inp.value !== v) inp.value = v; if (v) er.textContent = ''; show(); if (v.length === 6) go(); };
    // Paste: from Safari's own menu, a keyboard, or the button. The whole message is fine, we find the six numbers in it
    function dig(t) { var m = /(?:^|\D)(\d{3})[\s-]?(\d{3})(?!\d)/.exec(t || ''); return m ? m[1] + m[2] : ''; }
    function drop(t) { var c = dig(t); if (busy) return; if (!c) { er.textContent = 'There\u2019s no six-number code in what you copied.'; return inp.focus(); } inp.value = c; was = ''; inp.oninput(); }
    inp.onpaste = function (e) { var t = e.clipboardData && e.clipboardData.getData('text'); if (!t) return; e.preventDefault(); drop(t); };
    var pb = $('[data-paste]'); if (pb) pb.onclick = async function () { var t; try { t = await navigator.clipboard.readText(); } catch (x) { return inp.focus(); } drop(t); };
    inp.onfocus = inp.onblur = show; inp.onkeydown = function () { requestAnimationFrame(function () { try { inp.setSelectionRange(9, 9); } catch (x) {} }); };
    function count(n) { left = n; clearInterval(tm); var t = function () { ag.disabled = left > 0; ag.textContent = left > 90 ? 'You can get another code in ' + Math.ceil(left / 60) + ' minutes' : left > 0 ? 'No ' + ty + '? Send another in ' + left + 's' : 'No ' + ty + '? Send another'; if (ot) ot.hidden = left > 0; if (left-- <= 0 || !ag.isConnected) clearInterval(tm); }; t(); tm = setInterval(t, 1000); }
    ag.onclick = async function () { ag.disabled = true; SND('tap'); try { var r = await o.send(); if (r.error) throw r; count(r.wait || 30); if (!r.wait) { toast('Another one\u2019s on its way'); er.textContent = ''; } } catch (x) { count(0); er.textContent = 'We couldn\u2019t send that. Please try again.'; } };
    if (ot) ot.onclick = async function () { ot.disabled = true; SND('tap'); try { var r = await o.other(); if (r.error) throw r; if (!r.wait) { ot.remove(); ot = null; ty = 'email'; o.send = o.other; er.textContent = ''; } else ot.disabled = false; count(r.wait || 30); inp.focus(); } catch (x) { ot.disabled = false; er.textContent = 'We couldn\u2019t send that. Please try again.'; } };
    $('[data-back]').onclick = function () { clearInterval(tm); SND('tap'); o.back(); };
    addEventListener('resize', function rs() { if (box.isConnected) place(); else removeEventListener('resize', rs); });
    count(o.err ? 0 : o.wait || 30); place(); inp.focus({ preventScroll: true }); show();
  }
  function renderNone() { door('<h1>Nearly <span>ready.</span></h1><p>We\u2019re just getting your portal set up. We\u2019ll let you know the minute it\u2019s open.</p><button class="cp-btn ghost" data-bye>Log out</button>'); $('[data-bye]').onclick = async function () { try { await api.signOut(); } catch (e) {} S.me = S.m = S.D = null; login(); }; }
  async function start() {
    if (!$('.cp-door')) root.innerHTML = '<div class="cp-load"><i></i></div>';
    S.m = await api.me(S.me.email.toLowerCase()); if (!S.m) { await api.signOut(); login('That login isn\u2019t linked to a portal yet. Please message Sam.'); return; }
    S.D = await api.all(); S.at = Date.now();
    if (!admin() && !S.D.portals.length) { renderNone(); return; }
    if (!DEMO) api.door({ do: 'texts' }).then(function (x) { S.tx = x; }).catch(function () {});
    appy(admin() ? null : S.D.clients.find(function (c) { return c.id === S.m.client_id; })); last = ''; render(); talk(); if (!S.lis) { S.lis = 1; api.listen(function () { S.tb = 0; talk(); }); setInterval(function () { if (!document.hidden && S.D && S.r && !EMBED && Date.now() - S.ta > ($('.cp-msgs') ? 5e3 : 4e4)) talk(); }, 2500); }
    if (HI || !DEMO && !admin() && S.D.welcomed === false) welcome(S.r.c, 1);
    if (EMBED) { try { window.parent.postMessage({ cp: 'ready' }, location.origin); } catch (e) {} if (WITH) show(WITH); }
  }
  // The Packages page says what has been picked, and the demo shows a portal to match
  var FULL = null;
  function show(list) {
    WITH = list; if (!S.D) return; if (!FULL) FULL = JSON.parse(JSON.stringify(S.D)); S.D = JSON.parse(JSON.stringify(FULL));
    var has = function (k) { return !list.length || list.indexOf(k) >= 0; }, P = S.D.portals[0], c = S.D.clients[0];
    P.spaces = ORDER.filter(function (k) { return k === 'calendar' ? has('social') : k === 'website' ? has('web') : k === 'crm' ? has('crm') : k === 'branding' ? list.indexOf('brand') >= 0 : true; });
    if (!has('social')) { c.billing_amount = null; } if (!has('web')) { S.D.payments = []; P.note = 'Lovely to have you on board. We\u2019ve made a start.'; }
    S.D.tasks = S.D.tasks.filter(function (t) { return /home page/.test(t.title) ? has('web') : /CRM/.test(t.title) ? has('crm') : /Instagram/.test(t.title) ? has('social') : /photos/.test(t.title) ? has('web') || has('social') : true; });
    last = ''; render(1);
  }
  if (EMBED) document.documentElement.classList.add('cp-emb');
  if (EMBED) addEventListener('message', function (e) { if (e.origin !== location.origin || !e.data || e.data.cp !== 1) return; if (e.data.theme) setTheme(e.data.theme === 'dark' ? 'dark' : 'light', 1); if (Array.isArray(e.data.pick)) { var k = e.data.pick.join(); if (!WITH || WITH.join() !== k) show(e.data.pick); } });
  addEventListener('hashchange', function () { if (S.D && S.m) travel(); });
  addEventListener('resize', function () { slide(1); });
  if (matchMedia('(hover:hover)').matches) root.addEventListener('pointermove', function (e) { var c = e.target.closest && e.target.closest('.cp-tile,.cp-cl,.cp-next,.cp-doc,.cp-ban'); if (!c) return; var b = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - b.left).toFixed(0) + 'px'); c.style.setProperty('--my', (e.clientY - b.top).toFixed(0) + 'px'); }, { passive: true });
  // Coming back to the tab after a while quietly fetches anything new
  document.addEventListener('visibilitychange', async function () { if (document.visibilityState === 'visible' && S.D && S.r) { saw(); talk(); } if (document.visibilityState !== 'visible' || !S.D || !S.r || DEMO || Date.now() - S.at < 6e4 || $('.cp-sheet') || $('.cp-full') || $('.cp-msgs') || S.r.s === 'calendar' || S.r.v === 'edit') return; try { S.D = await api.all(); S.extra = {}; S.at = Date.now(); render(1); } catch (e) {} });
  (async function () {
    try { api = DEMO ? demo() : live(window.CC_CONFIG); } catch (e) { door('<h1>Something <span>got stuck.</span></h1><p>Please refresh the page.</p>'); return; }
    try { S.me = await api.user(); if (S.me) await enter(); else login(); } catch (e) { console.warn(e); login('We couldn\u2019t load your portal. Please try again.'); }
  })();
})();
