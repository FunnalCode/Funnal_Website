/* Funnal Content Calendar
   Mounts into #cc-root. Needs window.CC_CONFIG = { url, key } and supabase-js v2 (window.supabase),
   or window.CC_MOCK = true for a local in-memory demo. */
(function () {
  'use strict';
  var root = document.getElementById('cc-root') || document.getElementById('nq-root');
  if (!root) { root = document.createElement('div'); document.body.appendChild(root); }
  root.id = 'cc-root';
  document.documentElement.classList.add('cc-page');

  /* ---------------- constants ---------------- */
  var PLATFORMS = {
    instagram: { n: 'Instagram', a: 'IG', max: 2200, tags: 30 },
    facebook: { n: 'Facebook', a: 'FB', max: 63206 },
    tiktok: { n: 'TikTok', a: 'TT', max: 4000 },
    pinterest: { n: 'Pinterest', a: 'Pin', max: 500 },
    linkedin: { n: 'LinkedIn', a: 'in', max: 3000 },
    youtube: { n: 'YouTube', a: 'YT', max: 5000 }
  };
  var TYPES = { post: 'Post', carousel: 'Carousel', reel: 'Reel', story: 'Story', video: 'Video', live: 'Live' };
  var STATUS = {
    idea: { n: 'Placeholder', d: 'A rough idea for this slot. Details come later.' },
    draft: { n: 'In progress', d: 'Being written and designed.' },
    review: { n: 'Ready for review', d: 'Ready for you to check and approve.' },
    approved: { n: 'Approved', d: 'Good to go.' },
    scheduled: { n: 'Scheduled', d: 'Set to post automatically.' },
    posted: { n: 'Posted', d: 'Live on your accounts.' }
  };
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function todayIso() { return iso(new Date()); }
  function fmtDay(s, opt) { return parse(s).toLocaleDateString('en-GB', opt || { weekday: 'long', day: 'numeric', month: 'long' }); }
  function fmtTime(t) { if (!t) return ''; var p = t.split(':'); var h = +p[0], m = p[1]; return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h < 12 ? 'am' : 'pm'); }
  function uuid() { return (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); })); }
  function $(s, el) { return (el || root).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); }
  function plat(p) { var P = PLATFORMS[p]; return P ? '<span class="cc-plat" data-p="' + p + '" style="background:var(--p-' + p + ')" title="' + P.n + '">' + P.a + '</span>' : ''; }
  function stDot(s) { return '<span class="dot" style="background:var(--s-' + s + ')"></span>'; }
  function stPill(s) { return '<span class="cc-pill">' + stDot(s) + esc(STATUS[s].n) + '</span>'; }
  function tagCount(s) { return (String(s || '').match(/#[^\s#]+/g) || []).length; }
  var ICON = {
    l: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    r: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    filter: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    note: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
    flag: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4m0 0h13l-2 4 2 4H4"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    img: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
    chat: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.3 1.1 4 2.3h3.2C14.3 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>',
    bubble: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.4-4.6A8.5 8.5 0 1 1 20.5 12z"/></svg>',
    send: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M21.5 3 10 14.5M21.5 3l-7 18-4.5-6.5L3 10z"/></svg>',
    save: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
    moon: '<svg class="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg class="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    card: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg>',
    ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
    music: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V5l12-2v13"/></svg>'
  };

  /* ---------------- motion, sound, haptics ---------------- */
  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // A client's own page sets window.CC_CLIENT = '<slug>'; the shared page also accepts ?c=<slug>
  var LOCKED = String(window.CC_CLIENT || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  var LINK = LOCKED || (function () { try { return (new URLSearchParams(location.search).get('c') || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); } catch (e) { return ''; } })();
  var HUB = '/content-calendar';
  var OWN = 'funnal';
  var LOGO = '<svg class="cc-logo-ic" viewBox="0 0 295 295" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M289.6 2.9C288.6 2.3 288.0 2.1 287.0 1.7C286.0 1.4 285.6 1.1 283.7 0.8C281.7 0.5 278.5 0.0 275.2 0.0C271.9 -0.0 267.6 0.4 263.8 0.8C260.1 1.1 256.8 1.6 252.7 2.3C248.7 3.0 245.2 3.6 239.5 4.8C233.8 6.1 225.5 8.0 218.7 9.7C211.9 11.4 206.5 12.9 198.9 15.1C191.3 17.2 182.1 19.9 173.1 22.7C164.1 25.4 154.8 28.4 144.8 31.7C134.8 34.9 133.1 35.3 113.1 42.2C93.2 49.1 40.9 67.3 25.3 73.0C9.6 78.7 21.4 74.9 19.4 76.2C17.4 77.5 15.1 79.2 13.2 80.7C11.4 82.2 9.8 83.9 8.4 85.5C7.0 87.1 5.8 88.9 5.0 90.2C4.1 91.6 3.7 92.4 3.2 93.5C2.7 94.7 2.4 95.3 1.9 97.1C1.4 98.9 0.6 102.1 0.4 104.4C0.1 106.7 0.1 108.5 0.3 111.0C0.5 113.5 1.0 116.7 1.6 119.5C2.2 122.3 3.0 125.0 3.9 128.0C4.9 131.0 6.1 134.1 7.5 137.5C8.9 140.8 9.5 142.3 12.2 148.1C15.0 153.9 21.7 168.0 23.9 172.4C26.2 176.9 25.1 174.0 25.8 174.7C26.5 175.4 27.1 176.0 28.1 176.6C29.1 177.3 30.5 178.1 31.9 178.7C33.2 179.4 33.1 179.5 36.1 180.6C39.2 181.6 42.2 182.8 50.1 185.0C58.0 187.3 76.6 192.0 83.6 194.1C90.7 196.1 90.5 196.6 92.3 197.4C94.2 198.2 94.2 198.4 94.9 198.9C95.7 199.4 96.1 199.9 96.7 200.5C97.2 201.2 97.7 202.0 98.2 202.9C98.6 203.8 99.1 204.9 99.5 206.0C99.8 207.1 100.1 208.2 100.3 209.5C100.6 210.8 100.8 211.7 100.8 213.5C100.9 215.4 101.2 216.0 100.8 220.6C100.4 225.2 98.8 236.7 98.3 241.4C97.8 246.0 97.8 246.1 97.8 248.5C97.8 250.8 97.9 253.4 98.1 255.6C98.3 257.8 98.6 259.5 99.2 261.7C99.8 263.9 100.8 266.6 101.9 268.8C103.0 270.9 104.0 272.7 105.7 274.7C107.5 276.7 109.8 279.0 112.2 281.0C114.6 283.0 117.3 285.0 120.0 286.6C122.7 288.2 125.5 289.6 128.3 290.7C131.0 291.8 134.4 292.7 136.8 293.3C139.1 293.9 140.5 294.0 142.2 294.2C143.8 294.3 144.7 294.5 146.7 294.4C148.6 294.4 151.8 294.1 153.8 293.9C155.7 293.6 156.9 293.3 158.2 292.9C159.6 292.5 160.1 292.5 161.8 291.7C163.5 290.9 167.0 289.1 168.6 288.2C170.3 287.2 170.7 286.8 171.7 285.9C172.7 285.0 173.5 284.4 174.8 283.0C176.0 281.5 177.8 279.5 179.2 277.0C180.6 274.6 179.7 276.7 183.3 268.5C187.0 260.4 187.7 259.2 201.1 228.4C214.6 197.6 248.5 119.0 263.9 83.8C279.3 48.7 288.3 29.1 293.4 17.2C298.6 5.4 294.5 13.9 294.7 12.5C294.8 11.1 294.7 10.2 294.4 9.0C294.1 7.8 293.5 6.5 292.7 5.5C291.9 4.4 290.5 3.5 289.6 2.9ZM245.1 37.3C245.5 37.5 246.0 38.0 246.3 38.5C246.5 39.1 246.6 39.7 246.6 40.6C246.5 41.6 246.4 42.8 246.1 44.2C245.8 45.5 245.7 46.3 244.9 48.9C244.0 51.5 243.1 54.7 241.1 59.8C239.1 64.8 237.1 69.6 232.9 79.1C228.7 88.6 223.3 100.4 215.8 116.7C208.3 132.9 195.8 159.7 187.7 176.7C179.6 193.6 172.4 207.8 167.0 218.5C161.7 229.1 159.2 233.8 155.7 240.4C152.2 247.1 147.9 255.0 146.0 258.4C144.0 261.8 144.8 260.2 144.0 260.6C143.3 261.1 142.7 261.2 141.7 261.2C140.8 261.2 139.8 261.1 138.4 260.9C137.0 260.6 135.1 260.2 133.4 259.6C131.8 259.1 129.6 258.3 128.5 257.7C127.5 257.2 127.5 257.1 127.1 256.4C126.7 255.8 126.5 254.7 126.3 253.7C126.1 252.7 126.0 252.3 125.9 250.4C125.8 248.4 125.7 245.7 125.9 242.1C126.2 238.5 126.4 235.6 127.5 228.9C128.6 222.1 131.4 207.8 132.5 201.5C133.6 195.1 133.8 194.0 134.1 190.8C134.4 187.7 134.4 184.2 134.3 182.3C134.3 180.4 134.0 180.3 133.8 179.5C133.6 178.7 133.4 178.1 132.9 177.4C132.5 176.7 131.9 175.9 131.1 175.4C130.2 174.8 134.2 175.6 128.0 174.1C121.8 172.6 101.5 168.1 94.0 166.3C86.5 164.5 86.5 164.3 83.1 163.3C79.8 162.3 77.4 161.7 73.9 160.4C70.4 159.1 64.9 156.8 62.1 155.6C59.4 154.4 58.7 153.8 57.4 153.0C56.1 152.3 55.4 152.0 54.3 151.0C53.2 150.0 52.0 148.8 50.8 147.1C49.6 145.5 48.3 143.3 47.2 141.2C46.1 139.2 45.1 137.1 44.0 134.6C43.0 132.1 41.8 129.0 40.9 126.4C40.0 123.8 39.4 121.6 38.8 119.0C38.2 116.5 37.7 113.4 37.4 111.2C37.1 109.1 37.1 107.4 37.1 106.0C37.2 104.7 37.4 103.8 37.6 103.0C37.8 102.2 37.8 101.8 38.3 101.1C38.7 100.4 39.2 99.7 40.4 98.9C41.6 98.1 41.6 97.9 45.3 96.2C49.1 94.5 56.3 91.4 63.1 88.8C69.9 86.2 75.4 84.2 86.2 80.5C97.0 76.9 114.2 71.3 127.8 67.1C141.4 62.9 153.2 59.3 167.7 55.1C182.1 51.0 204.3 45.0 214.5 42.3C224.6 39.6 224.9 39.8 228.6 38.9C232.4 38.1 234.8 37.7 236.9 37.3C239.0 37.0 240.2 36.9 241.4 36.8C242.5 36.8 243.1 36.8 243.7 36.9C244.4 37.0 244.7 37.0 245.1 37.3Z"/></svg>';
  function theme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function setTheme(t) { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('fnl-theme', t); } catch (e) {} }
  (function () { var t; try { t = localStorage.getItem('fnl-theme'); } catch (e) {} if (!document.documentElement.getAttribute('data-theme')) document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light'); })();
  function themeBtn() { return '<button type="button" class="cc-icon cc-theme" data-theme-tgl aria-label="Switch between light and dark mode" title="Light or dark mode">' + ICON.moon + ICON.sun + '</button>'; }
  function brand(c, big) {
    return '<span class="cc-brand' + (big ? ' big' : '') + '"><a class="cc-fn" href="https://www.funnal.co.uk" target="_blank" rel="noopener" aria-label="Funnal">' + LOGO + '<b>Funnal</b></a>' +
      (c ? '<span class="cc-x" aria-hidden="true">×</span>' + (c.logo_url ? '<img class="cc-clogo" src="' + esc(c.logo_url) + '" alt="' + esc(c.name) + '">' : '<b class="cc-cname">' + esc(c.name) + '</b>') : '') + '</span>';
  }
  var SND = (function () {
    var ctx = null, master = null, on = true;
    try { on = localStorage.getItem('cc-sound') !== 'off'; } catch (e) {}
    function ac() {
      if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(f, at, dur, type, vol, f2) {
      var c = ac(); if (!c) return; var t = c.currentTime + 0.005 + at;
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
    }
    var lib = {
      tap: function () { tone(1700, 0, 0.04, 'sine', 0.028); },
      toggle: function () { tone(1180, 0, 0.05, 'sine', 0.03); tone(1580, 0.04, 0.06, 'sine', 0.026); },
      open: function () { tone(430, 0, 0.17, 'sine', 0.045, 780); },
      close: function () { tone(660, 0, 0.13, 'sine', 0.032, 390); },
      swipe: function () { tone(380, 0, 0.11, 'sine', 0.026, 600); },
      save: function () { tone(784, 0, 0.12, 'sine', 0.05); tone(1175, 0.075, 0.22, 'sine', 0.045); },
      approve: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.07, 0.34, 'triangle', 0.045); }); },
      del: function () { tone(280, 0, 0.2, 'triangle', 0.06, 130); },
      drop: function () { tone(540, 0, 0.09, 'triangle', 0.05, 820); tone(1080, 0.05, 0.08, 'sine', 0.02); },
      ping: function () { tone(988, 0, 0.14, 'sine', 0.04); tone(1480, 0.09, 0.26, 'sine', 0.03); },
      err: function () { tone(330, 0, 0.12, 'triangle', 0.05); tone(247, 0.11, 0.2, 'triangle', 0.05); },
      hello: function () { [392, 523.25, 659.25].forEach(function (f, i) { tone(f, i * 0.09, 0.3, 'sine', 0.04); }); }
    };
    function play(n) { if (!on) return; try { if (lib[n]) lib[n](); } catch (e) {} }
    play.isOn = function () { return on; };
    play.set = function (v) { on = v; try { localStorage.setItem('cc-sound', v ? 'on' : 'off'); } catch (e) {} if (v) lib.toggle(); };
    return play;
  })();
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) {} }
  function confetti(el) {
    if (REDUCED) return;
    var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    var x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, cols = ['#F7A8B8', '#FFC99A', '#C7B1B1', '#5FA77F', '#7FA2D2', '#DDA94D', '#3F5160'];
    var layer = document.createElement('div'); layer.className = 'cc-confetti'; document.body.appendChild(layer);
    for (var i = 0; i < 48; i++) {
      var s = document.createElement('i'); s.style.left = x0 + 'px'; s.style.top = y0 + 'px'; s.style.background = cols[i % cols.length];
      if (i % 3 === 0) { s.style.borderRadius = '50%'; s.style.width = s.style.height = '8px'; }
      layer.appendChild(s);
      var a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 180, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 110;
      if (s.animate) s.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (Math.random() * 540) + 'deg)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + (dx * 1.2) + 'px,' + (dy + 280) + 'px) rotate(' + (Math.random() * 900) + 'deg)', opacity: 0 }], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    }
    setTimeout(function () { layer.remove(); }, 1900);
  }

  /* ---------------- UK key dates ---------------- */
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
  function nthDow(y, m, dow, n) { var d = new Date(y, m, 1); var off = (dow - d.getDay() + 7) % 7; return new Date(y, m, 1 + off + (n - 1) * 7); }
  function lastDow(y, m, dow) { var d = new Date(y, m + 1, 0); return addDays(d, -((d.getDay() - dow + 7) % 7)); }
  var kdCache = {};
  function keyDates(y) {
    if (kdCache[y]) return kdCache[y];
    var E = easter(y), o = {};
    function add(d, l) { var k = iso(d); o[k] = o[k] ? o[k] + ' · ' + l : l; }
    add(new Date(y, 0, 1), 'New Year’s Day');
    add(new Date(y, 1, 14), 'Valentine’s Day');
    add(addDays(E, -47), 'Pancake Day');
    add(new Date(y, 2, 8), 'International Women’s Day');
    add(addDays(E, -21), 'Mother’s Day');
    add(addDays(E, -2), 'Good Friday'); add(E, 'Easter Sunday'); add(addDays(E, 1), 'Easter Monday');
    add(new Date(y, 3, 22), 'Earth Day');
    add(nthDow(y, 4, 1, 1), 'Early May bank holiday');
    add(lastDow(y, 4, 1), 'Spring bank holiday');
    add(nthDow(y, 5, 0, 3), 'Father’s Day');
    add(lastDow(y, 7, 1), 'Summer bank holiday');
    add(new Date(y, 9, 31), 'Halloween');
    add(new Date(y, 10, 5), 'Bonfire Night');
    add(addDays(nthDow(y, 10, 4, 4), 1), 'Black Friday');
    add(nthDow(y, 11, 6, 1), 'Small Business Saturday');
    add(new Date(y, 11, 24), 'Christmas Eve'); add(new Date(y, 11, 25), 'Christmas Day'); add(new Date(y, 11, 26), 'Boxing Day');
    add(new Date(y, 11, 31), 'New Year’s Eve');
    return (kdCache[y] = o);
  }

  /* ---------------- backends ---------------- */
  function supaBackend(cfg) {
    var sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, storageKey: 'cc-auth' } });
    var chan = null;
    function ok(r) { if (r.error) throw r.error; return r.data; }
    return {
      async user() { var r = await sb.auth.getSession(); return r.data.session ? r.data.session.user : null; },
      async signIn(email, pw) { var r = await sb.auth.signInWithPassword({ email: email, password: pw }); if (r.error) throw r.error; return r.data.user; },
      async signOut() { await sb.auth.signOut(); },
      async setPassword(pw) { ok(await sb.auth.updateUser({ password: pw })); },
      async me(email) { return ok(await sb.from('cc_members').select('*').eq('email', email.toLowerCase()).maybeSingle()); },
      async clients() { return ok(await sb.from('cc_clients').select('*').order('name')); },
      async saveClient(c) { return ok(await sb.from('cc_clients').upsert(c).select().single()); },
      async members() { return ok(await sb.from('cc_members').select('*').order('email')); },
      async saveMember(m) { return ok(await sb.from('cc_members').upsert(m).select().single()); },
      async deleteMember(email) { ok(await sb.from('cc_members').delete().eq('email', email)); },
      async posts(cid, from, to) { return ok(await sb.from('cc_posts').select('*').eq('client_id', cid).gte('post_date', from).lte('post_date', to).order('post_date').order('post_time', { nullsFirst: true })); },
      async savePost(p) { return ok(await sb.from('cc_posts').upsert(p).select().single()); },
      async deletePost(id) { ok(await sb.from('cc_posts').delete().eq('id', id)); },
      async clientPublic(slug) { var r = await sb.rpc('cc_client_public', { p_slug: slug }); return (r.data && r.data[0]) || null; },
      async commentMeta(cid) { return ok(await sb.from('cc_comments').select('post_id,author_email,created_at').eq('client_id', cid).order('created_at', { ascending: false }).limit(1000)); },
      async comments(pid) { return ok(await sb.from('cc_comments').select('*').eq('post_id', pid).order('created_at')); },
      async addComment(c) { return ok(await sb.from('cc_comments').insert(c).select().single()); },
      async deleteComment(id) { ok(await sb.from('cc_comments').delete().eq('id', id)); },
      async dates(cid) { return ok(await sb.from('cc_dates').select('*').eq('client_id', cid)); },
      async addDate(d) { return ok(await sb.from('cc_dates').insert(d).select().single()); },
      async deleteDate(id) { ok(await sb.from('cc_dates').delete().eq('id', id)); },
      async updateDate(d) { return ok(await sb.from('cc_dates').update({ date: d.date, label: d.label, kind: d.kind }).eq('id', d.id).select().single()); },
      async upload(cid, pid, file) {
        var name = file.name.replace(/[^\w.\-]+/g, '-').slice(-80);
        var path = cid + '/' + pid + '/' + Date.now() + '-' + name;
        ok(await sb.storage.from('cc-media').upload(path, file, { contentType: file.type, upsert: false }));
        return { path: path, name: file.name, type: file.type, size: file.size };
      },
      async urls(paths) { if (!paths.length) return {}; var r = ok(await sb.storage.from('cc-media').createSignedUrls(paths, 3600)); var o = {}; r.forEach(function (x) { if (x.signedUrl) o[x.path] = x.signedUrl; }); return o; },
      async removeFile(path) { ok(await sb.storage.from('cc-media').remove([path])); },
      subscribe(cid, cb) {
        if (chan) sb.removeChannel(chan);
        var f = 'client_id=eq.' + cid;
        chan = sb.channel('cc-' + cid)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'cc_posts', filter: f }, function (e) { cb('posts', e); })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'cc_comments', filter: f }, function (e) { cb('comments', e); })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'cc_dates', filter: f }, function (e) { cb('dates', e); })
          .subscribe();
      }
    };
  }

  function mockBackend() {
    var cid = 'c1', today = new Date();
    var db = {
      clients: [{ id: 'c0', name: 'Funnal', slug: 'funnal', accent: '#C7B1B1', logo_url: null, contact_name: null, platforms: ['instagram', 'facebook', 'tiktok'], posts_per_block: 12, block_days: 28, block_start: null, billing_start: null, billing_amount: null, billing_every: 'month' }, { id: cid, name: 'The Wildflowers Company', slug: 'wildflowers', accent: '#C7B1B1', logo_url: 'https://static.wixstatic.com/media/d259b6_e7816fed93314e02a5074ce97bbdf0e4~mv2.png/v1/fill/w_240,h_240,al_c,q_90/wildflowers-logo.png', billing_start: iso(addDays(today, 4)), billing_amount: 399, billing_every: 'month', contact_name: 'Amy', team_name: 'Funnal', platforms: ['instagram', 'facebook', 'tiktok'], posts_per_block: 12, block_days: 28, block_start: iso(addDays(today, -6)) },
        { id: 'c2', name: 'Occurelle', slug: 'occurelle', accent: '#9C8AB4', contact_name: 'Rosie', team_name: 'Sam', platforms: ['instagram'], posts_per_block: 12, block_days: 28, block_start: null }],
      members: [{ email: 'sam@funnal.co.uk', role: 'admin', name: 'Sam', client_id: null }, { email: 'info@thewildflowers.co', role: 'client', name: 'Amy', client_id: cid }, { email: 'lucy@thewildflowers.co', role: 'client', name: 'Lucy', client_id: cid }],
      posts: [], comments: [], dates: [{ id: 'd1', client_id: cid, date: iso(addDays(today, 9)), label: 'Winter market stall' }]
    };
    var seed = [[-5, '10:00', ['instagram', 'facebook'], 'carousel', 'funnal', 'posted', 'Meet the maker: Amy’s story'], [-2, '18:30', ['tiktok', 'instagram'], 'reel', 'funnal', 'posted', 'Behind the scenes: wrapping bouquets'], [0, '12:00', ['instagram'], 'story', 'client', 'scheduled', 'Market day countdown'], [1, '09:30', ['instagram', 'facebook'], 'post', 'funnal', 'approved', 'Winter wreath workshop'], [3, '19:00', ['tiktok'], 'reel', 'funnal', 'review', 'Dried flower trend', 'Ready for Amy to check.'], [3, null, ['instagram'], 'story', 'client', 'draft', 'Customer photo share'], [5, '10:00', ['instagram', 'facebook', 'tiktok'], 'carousel', 'funnal', 'idea', 'Gift guide: under £30'], [8, null, ['instagram'], 'post', 'funnal', 'idea', 'Seasonal favourites'], [10, '17:00', ['tiktok', 'instagram'], 'reel', 'client', 'idea', 'Time-lapse of a big arrangement'], [12, null, ['facebook'], 'post', 'funnal', 'idea', 'Christmas order deadline']];
    seed.forEach(function (s, i) { db.posts.push({ id: 'p' + i, client_id: cid, post_date: iso(addDays(today, s[0])), post_time: s[1] ? s[1] + ':00' : null, platforms: s[2], post_type: s[3], poster: s[4], status: s[5], title: s[6], caption: i === 4 ? 'Dried flowers are having a moment 🌾 Here’s how we style them for winter.' : '', hashtags: i === 4 ? '#driedflowers #florist #holmfirth' : '', notes: s[7] || '', links: [], media: [], approved_by: null, approved_at: null, added_by: i === 2 ? 'client' : 'funnal', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }); });
    db.comments.push({ id: 'm1', post_id: 'p4', client_id: cid, author_email: 'sam@funnal.co.uk', author_name: 'Sam', body: 'First draft is in. Let me know if you’d like a different hook.', created_at: new Date(Date.now() - 36e5).toISOString() });
    db.comments.push({ id: 'm2', post_id: 'p3', client_id: cid, author_email: 'info@thewildflowers.co', author_name: 'Amy', body: 'Could we use the photo of the red wreath for this one?', created_at: new Date().toISOString() });
    var who = null;
    function clone(x) { return JSON.parse(JSON.stringify(x)); }
    function wait(v) { return new Promise(function (r) { setTimeout(function () { r(clone(v)); }, 60); }); }
    function up(arr, o, key) { key = key || 'id'; var i = arr.findIndex(function (x) { return x[key] === o[key]; }); if (i < 0) arr.push(o); else arr[i] = Object.assign({}, arr[i], o); return arr[i < 0 ? arr.length - 1 : i]; }
    return {
      async user() { return who; },
      async signIn(email) { who = { email: email.toLowerCase() }; return who; },
      async signOut() { who = null; },
      async setPassword() { return wait(true); },
      async me(email) { return wait(db.members.find(function (m) { return m.email === email; }) || null); },
      async clients() { var m = db.members.find(function (x) { return who && x.email === who.email; }); return wait(db.clients.filter(function (c) { return m && (m.role === 'admin' || m.client_id === c.id); })); },
      async saveClient(c) { if (!c.id) c.id = uuid(); return wait(up(db.clients, c)); },
      async members() { return wait(db.members); },
      async saveMember(m) { return wait(up(db.members, m, 'email')); },
      async deleteMember(e) { db.members = db.members.filter(function (m) { return m.email !== e; }); return wait(true); },
      async posts(c, f, t) { return wait(db.posts.filter(function (p) { return p.client_id === c && p.post_date >= f && p.post_date <= t; }).sort(function (a, b) { return (a.post_date + (a.post_time || '')).localeCompare(b.post_date + (b.post_time || '')); })); },
      async savePost(p) { p.updated_at = new Date().toISOString(); var ex = db.posts.find(function (x) { return x.id === p.id; }), m = who && db.members.find(function (x) { return x.email === who.email; }); p.added_by = ex ? (ex.added_by || 'funnal') : (m && m.role === 'admin' ? 'funnal' : 'client'); return wait(up(db.posts, clone(p))); },
      async deletePost(id) { db.posts = db.posts.filter(function (p) { return p.id !== id; }); return wait(true); },
      async clientPublic(slug) { var c = db.clients.find(function (x) { return x.slug === slug; }); return wait(c ? { name: c.name, accent: c.accent, logo_url: c.logo_url } : null); },
      async commentMeta(cid) { return wait(db.comments.filter(function (c) { return c.client_id === cid; }).slice().reverse().map(function (c) { return { post_id: c.post_id, author_email: c.author_email, created_at: c.created_at }; })); },
      async comments(pid) { return wait(db.comments.filter(function (c) { return c.post_id === pid; })); },
      async addComment(c) { c.id = uuid(); c.created_at = new Date().toISOString(); c.author_email = who.email; db.comments.push(c); return wait(c); },
      async deleteComment(id) { db.comments = db.comments.filter(function (c) { return c.id !== id; }); return wait(true); },
      async dates(c) { return wait(db.dates.filter(function (d) { return d.client_id === c; })); },
      async addDate(d) { d.id = uuid(); db.dates.push(d); return wait(d); },
      async deleteDate(id) { db.dates = db.dates.filter(function (d) { return d.id !== id; }); return wait(true); },
      async updateDate(d) { return wait(up(db.dates, clone(d))); },
      async upload(c, p, file) { return wait({ path: 'mock/' + file.name, name: file.name, type: file.type, size: file.size, _url: URL.createObjectURL(file) }); },
      async urls() { return {}; },
      async removeFile() { return wait(true); },
      subscribe() {}
    };
  }

  var api = window.CC_MOCK ? mockBackend() : (window.CC_CONFIG && window.supabase ? supaBackend(window.CC_CONFIG) : null);

  /* ---------------- state ---------------- */
  var S = {
    me: null, member: null, clients: [], client: null, posts: [], dates: [], urls: {}, cmeta: {}, brand: window.CC_BRAND || null,
    view: (function () { try { return localStorage.getItem('cc-view') || (innerWidth < 760 ? 'list' : 'month'); } catch (e) { return 'month'; } })(),
    cursor: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    sel: todayIso(), filters: { platforms: [], poster: '', status: [], keyDates: true, payments: true, q: '' }, showFilters: false,
    open: null, rendered: null, flash: null, mine: {}, seq: 0, sig: '', lastPct: 0, loadedAt: 0
  };
  function isAdmin() { return S.member && S.member.role === 'admin'; }
  function myName() { return (S.member && S.member.name) || (S.me && S.me.email.split('@')[0]); }
  function myEmail() { return S.me ? S.me.email.toLowerCase() : ''; }
  function posterName(p) { var c = S.client || {}; return p === 'client' ? (c.contact_name || 'Client') : (c.team_name || 'Funnal'); }
  function phone() { return innerWidth < 760; }
  // Funnal's own calendar: no client side to it, and it links to every client's calendar
  function own() { return !!(S.client && S.client.slug === OWN); }
  function clientName() { return (S.client && S.client.name) || 'Client'; }
  function sideName(side) { return side === 'client' ? clientName() : 'Funnal'; }
  function personName(p) { return sideName(p.poster); }
  function counts12(p) { return p.added_by !== 'client' && p.post_type !== 'story'; }
  function paymentsBetween(a, b) {
    var c = S.client, out = {}; if (!c || !c.billing_start || !c.billing_amount || !S.filters.payments) return out;
    var s0 = parse(c.billing_start), amt = '£' + (+c.billing_amount).toLocaleString('en-GB', { maximumFractionDigits: 2 });
    for (var k = 0; k < 600; k++) {
      var d;
      if (c.billing_every === '4weeks') d = addDays(s0, 28 * k);
      else { var y = s0.getFullYear(), m = s0.getMonth() + k, last = new Date(y, m + 1, 0).getDate(); d = new Date(y, m, Math.min(s0.getDate(), last)); }
      var key = iso(d); if (key > b) break; if (key >= a) out[key] = amt;
    }
    return out;
  }
  function payOn(d) { return paymentsBetween(d, d)[d]; }
  function greeting() { var h = new Date().getHours(); return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + ', ' + myName(); }
  function byMe(id) { return S.mine[id] && Date.now() - S.mine[id] < 8000; }

  /* ---------------- local cache (instant loads) ---------------- */
  function ck() { return 'cc-cache:' + myEmail(); }
  function cacheGet() { try { return JSON.parse(localStorage.getItem(ck()) || 'null'); } catch (e) { return null; } }
  function cacheSet(patch) { try { var c = cacheGet() || {}; Object.assign(c, patch); localStorage.setItem(ck(), JSON.stringify(c)); } catch (e) {} }
  function cacheData() {
    if (!S.client) return; var c = cacheGet() || {}; c.data = c.data || {};
    c.data[S.client.id] = { posts: S.posts, dates: S.dates, cmeta: S.cmeta, at: Date.now() };
    try { localStorage.setItem(ck(), JSON.stringify(c)); } catch (e) {}
  }
  function useCached() { var c = cacheGet(), d = c && c.data && S.client && c.data[S.client.id]; S.posts = d ? d.posts : []; S.dates = d ? d.dates : []; S.cmeta = d ? (d.cmeta || {}) : {}; return !!d; }
  function seenMap() { try { return JSON.parse(localStorage.getItem('cc-seen:' + myEmail()) || '{}'); } catch (e) { return {}; } }
  function markSeen(pid) { var m = seenMap(); m[pid] = new Date().toISOString(); try { localStorage.setItem('cc-seen:' + myEmail(), JSON.stringify(m)); } catch (e) {} }
  function unread(pid) { var m = S.cmeta[pid]; if (!m || m.by === myEmail()) return false; var s = seenMap()[pid]; return !s || m.last > s; }
  function metaMap(rows) { var o = {}; (rows || []).forEach(function (r) { var m = o[r.post_id]; if (!m) o[r.post_id] = { n: 1, last: r.created_at, by: (r.author_email || '').toLowerCase() }; else m.n++; }); return o; }

  /* ---------------- toast ---------------- */
  var tt;
  function toast(msg, o) {
    o = o || {};
    var t = $('.cc-toast');
    if (!t) {
      t = document.createElement('div'); t.className = 'cc-toast'; t.setAttribute('role', 'status'); root.appendChild(t);
      t.addEventListener('click', function (e) { if (e.target.closest('[data-ta]') && t._fn) { var f = t._fn; t._fn = null; t.classList.remove('in'); SND('tap'); f(); } });
    }
    t._fn = o.fn || null;
    t.innerHTML = (o.kind === 'ok' ? '<span class="ic">' + ICON.check + '</span>' : o.kind === 'err' ? '<span class="ic err">!</span>' : o.kind === 'chat' ? '<span class="ic">' + ICON.chat + '</span>' : '') +
      '<span>' + esc(msg) + '</span>' + (o.action ? '<button type="button" data-ta>' + esc(o.action) + '</button>' : '');
    t.classList.toggle('act', !!o.action);
    t.classList.remove('in'); void t.offsetWidth; t.classList.add('in');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('in'); t._fn = null; }, o.ms || (o.action ? 6000 : 2600));
  }
  function fail(e) { console.warn('[cc]', e); SND('err'); toast((e && e.message) ? e.message : 'Something went wrong. Please try again.', { kind: 'err', ms: 4000 }); }

  /* ---------------- brand (per-client link + accent) ---------------- */
  function applyBrand() {
    var a = (S.client && S.client.accent) || (S.brand && S.brand.accent);
    if (a && /^#[0-9a-f]{6}$/i.test(a)) root.style.setProperty('--c-rose', a); else root.style.removeProperty('--c-rose');
  }
  // Each client has their own page at /<slug>-calendar
  function clientLink(c) { return location.origin + '/' + encodeURIComponent(c.slug || '') + '-calendar'; }

  /* ---------------- login ---------------- */
  function renderLogin(msg) {
    var b = S.brand; applyBrand();
    root.className = '';
    root.innerHTML = '<div class="cc-login"><div class="cc-login-top">' + brand(null) + themeBtn() + '</div><form class="cc-login-c" novalidate>' +
      '<div class="cc-login-brand">' + (b && b.logo_url ? '<img class="cc-login-logo" src="' + esc(b.logo_url) + '" alt="' + esc(b.name) + '">' : '<span class="cc-login-mark">' + LOGO + '</span>') + '</div>' +
      '<p class="cc-lbl cc-brandline">' + (b ? esc(b.name) : 'Funnal') + '</p><h1>' + (b ? 'Your content <em>calendar</em>' : 'Content <em>Calendar</em>') + '</h1>' +
      '<p>Log in to plan, review and approve your posts.</p>' +
      '<label class="cc-field"><span>Email</span><input class="cc-in" name="email" type="email" autocomplete="username" required></label>' +
      '<label class="cc-field"><span>Password</span><span class="cc-pw"><input class="cc-in" name="pw" type="password" autocomplete="current-password" required><button type="button" class="cc-eye" data-eye aria-label="Show password">Show</button></span></label>' +
      '<div class="cc-err" role="alert">' + esc(msg || '') + '</div>' +
      '<button class="cc-btn" type="submit"><span>Log in</span></button>' +
      '<p class="cc-note">Forgotten your password? Message Sam on WhatsApp and he’ll reset it for you.</p>' +
      '</form><p class="cc-login-foot">Powered by <a href="https://www.funnal.co.uk" target="_blank" rel="noopener">Funnal</a></p></div>';
    var f = $('form');
    $('[data-eye]', f).addEventListener('click', function () { var on = f.pw.type === 'password'; f.pw.type = on ? 'text' : 'password'; this.textContent = on ? 'Hide' : 'Show'; this.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); SND('tap'); });
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('button[type=submit]', f), err = $('.cc-err', f);
      if (!f.email.value.trim() || !f.pw.value) { err.textContent = 'Please enter your email and password.'; shake(f); return; }
      btn.disabled = true; btn.classList.add('busy'); err.textContent = '';
      try {
        var u = await api.signIn(f.email.value.trim(), f.pw.value); S.me = u;
        SND('hello'); f.classList.add('out');
        await new Promise(function (r) { setTimeout(r, REDUCED ? 0 : 260); });
        await start();
      } catch (x) {
        err.textContent = /invalid/i.test(x.message || '') ? 'That email and password don’t match. Please try again.' : (x.message || 'Could not log in.');
        btn.disabled = false; btn.classList.remove('busy'); shake(f); SND('err');
      }
    });
    setTimeout(function () { try { if (!phone()) f.email.focus(); } catch (e) {} }, 60);
    if (LINK && !S.brand) api.clientPublic(LINK).then(function (r) {
      if (!r) return; S.brand = r; applyBrand();
      var l = $('.cc-brandline'), h = $('.cc-login-c h1'), bx = $('.cc-login-brand'); if (!l) return;
      l.textContent = r.name; h.innerHTML = 'Your content <em>calendar</em>';
      if (r.logo_url && bx) bx.innerHTML = '<img class="cc-login-logo" src="' + esc(r.logo_url) + '" alt="' + esc(r.name) + '">';
      [l, h, bx].forEach(function (x) { if (x) x.classList.add('cc-fadein'); });
    }).catch(function () {});
  }
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); buzz(30); }
  function skeleton() {
    return '<div class="cc-skel" aria-label="Loading"><div class="sk t"></div><div class="sk b"></div><div class="sk p"></div><div class="sk g">' + new Array(36).join('<i></i>') + '</div></div>';
  }

  /* ---------------- data ---------------- */
  function range() {
    var first = new Date(S.cursor), start = addDays(first, -((first.getDay() + 6) % 7));
    var last = new Date(first.getFullYear(), first.getMonth() + 1, 0), end = addDays(last, (7 - last.getDay()) % 7);
    return { first: first, start: start, end: end };
  }
  function signature() { return JSON.stringify([S.posts, S.dates, S.cmeta]); }
  // Renders straight away from what's in memory, then refreshes from the server in the background.
  async function load(anim) {
    if (!S.client) return;
    var cid = S.client.id, r = range(), seq = ++S.seq;
    renderMain(anim);
    try {
      var res = await Promise.all([
        api.posts(cid, iso(addDays(r.start, -35)), iso(addDays(r.end, 35))),
        api.dates(cid),
        api.commentMeta(cid).catch(function () { return null; })
      ]);
      if (seq !== S.seq || !S.client || S.client.id !== cid) return;
      S.posts = res[0]; S.dates = res[1]; if (res[2]) S.cmeta = metaMap(res[2]);
      await loadUrls(S.posts);
      if (seq !== S.seq) return;
      S.loadedAt = Date.now(); cacheData();
      if (signature() !== S.sig) renderMain();
    } catch (e) { fail(e); }
  }
  async function loadUrls() {}
  function mediaUrl(m) { return m._url || S.urls[m.path] || ''; }
  function visible(p) {
    var f = S.filters;
    if (f.platforms.length && !p.platforms.some(function (x) { return f.platforms.indexOf(x) >= 0; })) return false;
    if (f.poster && (p.poster || 'funnal') !== f.poster) return false;
    if (f.status.length && f.status.indexOf(p.status) < 0) return false;
    if (f.q) { var hay = [p.title, p.caption, p.hashtags, p.notes].join(' ').toLowerCase(); if (hay.indexOf(f.q.toLowerCase()) < 0) return false; }
    return true;
  }
  function postsOn(d) { return S.posts.filter(function (p) { return p.post_date === d && visible(p); }).sort(function (a, b) { return (a.post_time || '99').localeCompare(b.post_time || '99'); }); }
  function datesOn(d) {
    var out = [];
    if (S.filters.keyDates) { var k = keyDates(+d.slice(0, 4))[d]; if (k) out.push({ label: k }); }
    S.dates.forEach(function (x) { if (x.date === d) out.push({ label: x.label, id: x.id, own: true, kind: x.kind || 'note' }); });
    return out;
  }

  /* ---------------- shell ---------------- */
  function pickClient() {
    var saved; try { saved = localStorage.getItem('cc-client'); } catch (e) {}
    var bySlug = LINK && S.clients.find(function (c) { return (c.slug || '').toLowerCase() === LINK; });
    S.lockedOut = !!(LOCKED && !bySlug);
    if (LOCKED) { S.client = bySlug || null; applyBrand(); return; }
    S.client = bySlug || S.clients.find(function (c) { return c.id === saved; }) || S.clients.find(function (c) { return c.id === S.member.client_id; }) || S.clients[0] || null;
    applyBrand();
  }
  async function start() {
    var email = myEmail(), c = cacheGet(), painted = false;
    if (c && c.member && c.clients && c.member.email === email) {
      S.member = c.member; S.clients = c.clients; pickClient();
      if (!S.lockedOut) { renderShell(); painted = true; if (S.client) { useCached(); renderMain('in'); } }
    } else { root.className = ''; root.innerHTML = skeleton(); }
    var shown = S.client && S.client.id, shownN = S.clients.length;
    try {
      var r = await Promise.all([api.me(email), api.clients()]);
      S.member = r[0]; S.clients = r[1];
    } catch (e) { if (!painted) { fail(e); renderLogin(); return; } }
    if (!S.member) { await api.signOut(); try { localStorage.removeItem(ck()); } catch (e) {} renderLogin('Your login isn’t linked to a calendar yet. Please message Sam.'); return; }
    cacheSet({ member: S.member, clients: S.clients });
    pickClient();
    if (S.lockedOut) { renderLockedOut(); return; }
    if (!painted || shownN !== S.clients.length || shown !== (S.client && S.client.id)) {
      renderShell();
      if (S.client && !painted) useCached();
    } else { var h = $('.cc-title h1'); if (h && !isAdmin() && S.client) h.textContent = S.client.name; }
    if (S.client) { subscribe(); await load(painted ? null : 'in'); }
  }
  function renderLockedOut() {
    root.className = '';
    root.innerHTML = '<div class="cc-login"><div class="cc-login-top">' + brand(null) + themeBtn() + '</div><div class="cc-login-c"><h1>This isn’t <em>your calendar</em></h1>' +
      '<p>You’re logged in as ' + esc(S.me.email) + ', which doesn’t have access to this calendar.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (S.clients.length ? '<a class="cc-btn" href="' + HUB + '">Go to my calendar</a>' : '') + '<button class="cc-btn ghost" data-out>Log out</button></div></div></div>';
    $('[data-out]').onclick = async function () { await api.signOut(); try { localStorage.removeItem(ck()); } catch (x) {} S.member = null; S.client = null; renderLogin(); };
  }
  function subscribe() {
    api.subscribe(S.client.id, async function (kind, e) {
      if (kind === 'posts') {
        var n = e.new, o = e.old, id = (n && n.id) || (o && o.id), i = S.posts.findIndex(function (p) { return p.id === id; }), prev = i >= 0 ? S.posts[i] : null, mine = byMe(id);
        if (e.eventType === 'DELETE') { if (i >= 0) S.posts.splice(i, 1); }
        else { if (i < 0) S.posts.push(n); else S.posts[i] = n; await loadUrls([n]); }
        if (!mine && e.eventType !== 'DELETE') {
          var t = '“' + (n.title || TYPES[n.post_type]) + '”';
          if (!prev) notify('New post added: ' + t, n);
          else if (prev.status !== n.status && n.status === 'approved') { notify((n.approved_by || 'The client') + ' approved ' + t, n, 'ok'); }
          else if (prev.status !== n.status && n.status === 'review') notify(t + ' is ready for review', n);
          else if (prev.status !== n.status) notify(t + ' is now ' + STATUS[n.status].n.toLowerCase(), n);
          S.flash = n.id;
        }
        if (signature() !== S.sig) renderMain();
        if (S.open && S.open.id === id && !S.open._dirty && e.eventType !== 'DELETE' && !mine) { S.open = Object.assign({}, n); renderDrawerBody(); }
        cacheData();
      } else if (kind === 'dates') { S.dates = await api.dates(S.client.id); renderMain(); }
      else if (kind === 'comments') {
        var c = e.new;
        try { S.cmeta = metaMap(await api.commentMeta(S.client.id)); } catch (x) {}
        if (c && c.author_email && c.author_email.toLowerCase() !== myEmail() && e.eventType === 'INSERT') {
          var p = S.posts.find(function (x) { return x.id === c.post_id; });
          if (S.open && S.open.id === c.post_id) { loadComments(); markSeen(c.post_id); SND('ping'); }
          else notify((c.author_name || c.author_email.split('@')[0]) + ' commented' + (p ? ' on “' + (p.title || TYPES[p.post_type]) + '”' : ''), p, 'chat');
        }
        renderMain();
      }
      pulse();
    });
  }
  function notify(msg, p, kind) {
    SND('ping');
    toast(msg, p ? { kind: kind, action: 'Open', fn: function () { var cur = S.posts.find(function (x) { return x.id === p.id; }); if (cur) openPost(cur); } } : { kind: kind });
  }
  var pt;
  function pulse() { var s = $('.cc-sync'); if (!s) return; s.classList.add('hot'); s.innerHTML = '<i></i>Updated just now'; clearTimeout(pt); pt = setTimeout(function () { s.classList.remove('hot'); s.innerHTML = '<i></i>Live'; }, 4000); }

  function renderShell() {
    var multi = S.clients.length > 1;
    root.className = REDUCED ? '' : 'cc-enter';
    setTimeout(function () { root.classList.remove('cc-enter'); }, 1100);
    root.innerHTML =
      '<header class="cc-top"><div class="cc-hl">' + brand(null) + '</div>' +
      '<span class="cc-sync"><i></i>Live</span>' + themeBtn() +
      '<div class="cc-me"><button class="cc-av' + (!isAdmin() && S.client && S.client.logo_url ? ' img' : '') + '" aria-haspopup="true" aria-expanded="false" title="' + esc(S.me.email) + '">' + avatar() + '</button></div></header>' +
      '<div class="cc-title"><small>' + esc(greeting()) + '</small><h1>' +
      (multi && !LOCKED ? '<select class="cc-client-sel" aria-label="Client">' + S.clients.map(function (c) { return '<option value="' + c.id + '"' + (S.client && c.id === S.client.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>'
        : esc(S.client ? S.client.name : 'No calendar yet')) + '</h1></div>' +
      '<div class="cc-bar">' +
      '<button class="cc-icon" data-a="prev" aria-label="Previous month">' + ICON.l + '</button>' +
      '<button class="cc-icon" data-a="next" aria-label="Next month">' + ICON.r + '</button>' +
      '<button class="cc-btn ghost sm" data-a="today">Today</button>' +
      '<h2 class="cc-month" aria-live="polite"></h2>' +
      '<span class="cc-spacer"></span>' +
      '<div class="cc-seg" role="tablist"><i class="ind"></i><button data-v="month" role="tab">Month</button><button data-v="list" role="tab">List</button></div>' +
      '<button class="cc-chip" data-a="filters" aria-expanded="false">' + ICON.filter + 'Filter<span class="fc"></span></button>' +
      '<button class="cc-btn cc-addbtn" data-a="add">' + ICON.plus + '<span>Add post</span></button>' +
      '</div><div class="cc-filters cc-hide"></div><nav class="cc-others cc-hide" aria-label="Client calendars"></nav><div class="cc-prog"></div><div class="cc-main"></div>';
    S.rendered = null; S.sig = '';
    var sel = $('.cc-client-sel');
    if (sel) sel.addEventListener('change', function () {
      S.client = S.clients.find(function (c) { return c.id === sel.value; }); applyBrand();
      try { localStorage.setItem('cc-client', S.client.id); } catch (e) {}
      SND('swipe'); S.rendered = null; renderFilters(); renderOthers(); useCached(); subscribe(); load('in');
    });
    $('.cc-bar').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v) { if (S.view === b.dataset.v) return; S.view = b.dataset.v; try { localStorage.setItem('cc-view', S.view); } catch (x) {} SND('tap'); renderMain('in'); return; }
      var a = b.dataset.a;
      if (a === 'prev' || a === 'next') nav(a === 'next' ? 1 : -1);
      if (a === 'today') { var t = new Date(), same = S.cursor.getMonth() === t.getMonth() && S.cursor.getFullYear() === t.getFullYear(), dir = new Date(t.getFullYear(), t.getMonth(), 1) > S.cursor ? 'l' : 'r'; S.cursor = new Date(t.getFullYear(), t.getMonth(), 1); S.sel = todayIso(); SND('swipe'); load(same ? null : dir); if (same) flashToday(); }
      if (a === 'filters') { S.showFilters = !S.showFilters; SND('tap'); renderFilters(); }
      if (a === 'add') openPost(null, S.sel || todayIso());
    });
    $('.cc-av').addEventListener('click', toggleMenu);
    // swipe between months on phones
    var main = $('.cc-main'), sx = 0, sy = 0, st = 0;
    main.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
    main.addEventListener('touchend', function (e) { var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (Date.now() - st < 600 && Math.abs(dx) > 60 && Math.abs(dy) < 45 && !$('.cc-drawer')) { buzz(6); nav(dx < 0 ? 1 : -1); } }, { passive: true });
    renderFilters(); renderOthers();
    if (!S.client) $('.cc-main').innerHTML = '<div class="cc-empty"><b>No calendar yet</b>' + (isAdmin() ? 'Add your first client from the menu.' : 'Sam is setting it up.') + '</div>';
  }
  function nav(dir) {
    S.cursor = new Date(S.cursor.getFullYear(), S.cursor.getMonth() + dir, 1);
    var t = new Date(); S.sel = (S.cursor.getMonth() === t.getMonth() && S.cursor.getFullYear() === t.getFullYear()) ? todayIso() : iso(S.cursor);
    SND('swipe'); load(dir > 0 ? 'l' : 'r');
  }
  function flashToday() { var d = $('.cc-day.today .n') || $('.cc-lday .today'); if (d) { d.classList.remove('ping'); void d.offsetWidth; d.classList.add('ping'); } }
  function moveInd(wrap, instant) {
    wrap = wrap || $('.cc-bar .cc-seg'); if (!wrap) return;
    var ind = $('.ind', wrap), b = $('button.on', wrap); if (!ind || !b) return;
    if (instant || !wrap.classList.contains('ready')) { ind.style.transition = 'none'; }
    ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)';
    if (!wrap.classList.contains('ready')) { void ind.offsetWidth; ind.style.transition = ''; wrap.classList.add('ready'); } else if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
  }

  function avatar() {
    if (!isAdmin() && S.client && S.client.logo_url) return '<img src="' + esc(S.client.logo_url) + '" alt="">';
    return esc(myName().charAt(0).toUpperCase());
  }
  function toggleMenu(e) {
    if (e) e.stopPropagation();
    var host = $('.cc-me'), m = $('.cc-menu', host);
    if (m) { m.remove(); $('.cc-av').setAttribute('aria-expanded', 'false'); return; }
    SND('tap');
    m = document.createElement('div'); m.className = 'cc-menu'; m.setAttribute('role', 'menu');
    m.innerHTML = '<div class="who">' + (!isAdmin() && S.client && S.client.logo_url ? '<img src="' + esc(S.client.logo_url) + '" alt="">' : '<span class="cc-who-ic">' + LOGO + '</span>') + '<span><b>' + esc(myName()) + '</b><br>' + esc(S.me.email) + (S.client && !isAdmin() ? '<br><small>' + esc(S.client.name) + '</small>' : '') + '</span></div>' +
      (isAdmin() ? '<button data-m="clients">Clients, links and logins</button>' + (LOCKED ? '<a href="' + HUB + '">All client calendars</a>' : '') : '') +
      '<button data-m="sound" class="cc-tgl" aria-pressed="' + SND.isOn() + '">Sounds<span class="sw"></span></button>' +
      '<button data-m="pw">Change password</button><button data-m="help">How it works</button><button data-m="out">Log out</button>';
    host.appendChild(m); $('.cc-av').setAttribute('aria-expanded', 'true');
    m.addEventListener('click', async function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.m === 'sound') { ev.stopPropagation(); SND.set(!SND.isOn()); b.setAttribute('aria-pressed', SND.isOn()); return; }
      m.remove();
      if (b.dataset.m === 'out') { await api.signOut(); try { localStorage.removeItem(ck()); } catch (x) {} S.member = null; S.client = null; S.posts = []; renderLogin(); }
      if (b.dataset.m === 'pw') changePassword();
      if (b.dataset.m === 'help') help();
      if (b.dataset.m === 'clients') clientsPanel();
    });
    setTimeout(function () { document.addEventListener('click', function off(ev) { if (!ev.target.closest('.cc-menu')) { var mm = $('.cc-menu'); if (mm) mm.remove(); } document.removeEventListener('click', off); }); }, 0);
  }

  /* ---------------- filters + progress ---------------- */
  function filterCount() { var f = S.filters; return f.platforms.length + f.status.length + (f.poster ? 1 : 0) + (f.q ? 1 : 0); }
  function renderFilterBadge() {
    var btn = $('[data-a="filters"]'); if (!btn) return; var n = filterCount();
    $('.fc', btn).textContent = n ? ' · ' + n : '';
    btn.classList.toggle('on', S.showFilters || n > 0); btn.setAttribute('aria-expanded', S.showFilters);
  }
  function renderFilters(focusSearch) {
    var box = $('.cc-filters'), f = S.filters, c = S.client || { platforms: [] };
    if (!box) return;
    renderFilterBadge();
    var wasOpen = !box.classList.contains('cc-hide');
    box.classList.toggle('cc-hide', !S.showFilters);
    if (!S.showFilters) return;
    if (!wasOpen) { box.classList.remove('cc-drop-in'); void box.offsetWidth; box.classList.add('cc-drop-in'); }
    var n = filterCount();
    var plats = Object.keys(PLATFORMS).filter(function (p) { return c.platforms.indexOf(p) >= 0 || S.posts.some(function (x) { return x.platforms.indexOf(p) >= 0; }); });
    box.innerHTML =
      '<div class="cc-search"><span class="cc-lbl">Search</span><label class="cc-sbox">' + ICON.search + '<input data-q type="search" placeholder="Titles, captions, hashtags, notes" value="' + esc(f.q) + '"></label></div>' +
      '<div><span class="cc-lbl">Platform</span><div class="cc-chips">' + plats.map(function (p) { return '<button class="cc-chip' + (f.platforms.indexOf(p) >= 0 ? ' on' : '') + '" data-f="platforms" data-v="' + p + '">' + esc(PLATFORMS[p].n) + '</button>'; }).join('') + '</div></div>' +
      (own() ? '' : '<div><span class="cc-lbl">Who posts</span><div class="cc-chips">' + ['funnal', 'client'].map(function (x) { return '<button class="cc-chip' + (f.poster === x ? ' on' : '') + '" data-f="poster" data-v="' + x + '">' + esc(sideName(x)) + '</button>'; }).join('') + '</div></div>') +
      '<div><span class="cc-lbl">Status</span><div class="cc-chips">' + Object.keys(STATUS).map(function (s) { return '<button class="cc-chip' + (f.status.indexOf(s) >= 0 ? ' on' : '') + '" data-f="status" data-v="' + s + '"><span class="dot" style="color:var(--s-' + s + ')"></span>' + STATUS[s].n + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="cc-lbl">Show</span><div class="cc-chips"><button class="cc-chip' + (f.keyDates ? ' on' : '') + '" data-f="keyDates">UK key dates</button>' + (own() ? '' : '<button class="cc-chip' + (f.payments ? ' on' : '') + '" data-f="payments">Payment dates</button>') + (n ? '<button class="cc-chip" data-f="clear">Clear filters</button>' : '') + '</div></div>';
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.dataset.f, v = b.dataset.v;
      if (k === 'platforms' || k === 'status') { var a = f[k], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); }
      if (k === 'poster') f.poster = f.poster === v ? '' : v;
      if (k === 'keyDates') f.keyDates = !f.keyDates;
      if (k === 'payments') f.payments = !f.payments;
      if (k === 'clear') { f.platforms = []; f.status = []; f.poster = ''; f.q = ''; }
      SND('tap'); renderFilters(); renderMain('fade');
    };
    var q = $('[data-q]', box), qt;
    q.oninput = function () { clearTimeout(qt); qt = setTimeout(function () { f.q = q.value.trim(); renderFilterBadge(); renderMain('fade'); }, 120); };
    q.onkeydown = function (e) { if (e.key === 'Escape') { e.stopPropagation(); q.value = ''; f.q = ''; renderFilterBadge(); renderMain('fade'); q.blur(); } };
    if (focusSearch) setTimeout(function () { q.focus(); }, 30);
  }
  // On Funnal's own calendar: a link to each client's calendar. New clients appear by themselves.
  function renderOthers() {
    var el = $('.cc-others'); if (!el) return;
    var list = isAdmin() && own() ? S.clients.filter(function (c) { return c.slug && c.slug !== OWN; }) : [];
    el.classList.toggle('cc-hide', !list.length);
    el.innerHTML = list.length ? '<span class="cc-lbl">Client calendars</span><div class="cc-olist">' + list.map(function (c) {
      return '<a class="cc-other" href="' + esc(clientLink(c)) + '"><span class="lg">' + (c.logo_url ? '<img src="' + esc(c.logo_url) + '" alt="">' : esc((c.name || '?').replace(/^the\s+/i, '').charAt(0).toUpperCase())) + '</span><span class="nm">' + esc(c.name) + '</span>' + ICON.r + '</a>';
    }).join('') + '</div>' : '';
  }
  function renderProgress() {
    var el = $('.cc-prog'), c = S.client; if (!el || !c) return;
    var per = c.posts_per_block || 12, days = c.block_days || 28, t = parse(todayIso()), bs, be, label;
    if (c.block_start) {
      var s0 = parse(c.block_start), k = Math.floor((t - s0) / 864e5 / days); if (k < 0) k = 0;
      bs = addDays(s0, k * days); be = addDays(bs, days - 1); label = 'This 4-week block';
    } else { bs = new Date(S.cursor); be = new Date(bs.getFullYear(), bs.getMonth() + 1, 0); label = MONTHS[bs.getMonth()]; }
    var a = iso(bs), b = iso(be);
    var inBlock = S.posts.filter(function (p) { return p.post_date >= a && p.post_date <= b && counts12(p); });
    var extra = S.posts.filter(function (p) { return p.post_date >= a && p.post_date <= b && !counts12(p); }).length;
    var counts = {}; Object.keys(STATUS).forEach(function (s) { counts[s] = 0; }); inBlock.forEach(function (p) { counts[p.status]++; });
    var pct = Math.min(100, Math.round(inBlock.length / per * 100)), done = inBlock.length >= per;
    var review = S.posts.filter(function (p) { return p.status === 'review'; }).length;
    var unreadIds = S.posts.filter(function (p) { return unread(p.id); });
    el.classList.toggle('full', done);
    el.innerHTML = '<div><b>' + label + '</b> · ' + fmtDay(a, { day: 'numeric', month: 'short' }) + ' to ' + fmtDay(b, { day: 'numeric', month: 'short' }) + '<br><span>' + (done ? 'All ' + per + ' posts planned ' + '<span class="cc-yay">✓</span>' : inBlock.length + ' of ' + per + ' posts planned') + '</span>' +
      '<small class="cc-rule">Stories' + (own() ? '' : isAdmin() ? ' and posts ' + esc(clientName()) + ' adds' : ' and posts you add yourself') + ' don’t count towards the ' + per + (extra ? ' (' + extra + ' extra this block)' : '') + '.</small>' +
      '</div>' +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + per + '" aria-valuenow="' + inBlock.length + '"><i style="width:' + S.lastPct + '%"></i></div>' +
      '<div class="cc-legend">' + Object.keys(STATUS).filter(function (s) { return counts[s]; }).map(function (s) { return '<span><i style="background:var(--s-' + s + ')"></i>' + counts[s] + ' ' + STATUS[s].n.toLowerCase() + '</span>'; }).join('') + '</div>' +
      '<div class="cc-acts">' + (unreadIds.length ? '<button class="cc-btn ghost sm cc-new" data-a="unread">' + ICON.chat + unreadIds.length + ' new comment' + (unreadIds.length > 1 ? 's' : '') + '</button>' : '') +
      (review ? '<button class="cc-btn sm" data-a="review">' + review + ' to review</button>' : '') + '</div>';
    var bar = $('.bar i', el); requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.width = pct + '%'; }); }); S.lastPct = pct;
    var rb = $('[data-a="review"]', el);
    if (rb) rb.onclick = function () { SND('tap'); S.filters.status = ['review']; S.view = 'list'; renderFilters(); var first = S.posts.find(function (p) { return p.status === 'review'; }); if (first) { var d = parse(first.post_date); S.cursor = new Date(d.getFullYear(), d.getMonth(), 1); } renderMain('in'); };
    var ub = $('[data-a="unread"]', el);
    if (ub) ub.onclick = function () { openPost(unreadIds[0]); };
  }

  /* ---------------- main views ---------------- */
  // anim: 'l' / 'r' slide (month change), 'in' fade-up, 'fade' quick fade, null = no animation (new chips still pop in)
  function renderMain(anim) {
    if (!S.client || !$('.cc-main')) return;
    if (REDUCED) anim = null;
    var mh = $('.cc-month'), label = MONTHS[S.cursor.getMonth()] + ' ' + S.cursor.getFullYear();
    if (mh.textContent !== label) { mh.textContent = label; if (anim === 'l' || anim === 'r') { mh.classList.remove('cc-sl', 'cc-sr'); void mh.offsetWidth; mh.classList.add(anim === 'l' ? 'cc-sl' : 'cc-sr'); } }
    $$('.cc-bar .cc-seg button').forEach(function (b) { var on = b.dataset.v === S.view; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    moveInd();
    renderProgress();
    S.popIdx = 0; S.anim = anim;
    if (S.view === 'list') renderList(); else renderMonth();
    var main = $('.cc-main'), v = main.firstElementChild;
    if (v && anim) { var cls = anim === 'l' ? 'cc-sl' : anim === 'r' ? 'cc-sr' : anim === 'fade' ? 'cc-fade' : 'cc-up'; v.classList.add(cls); }
    S.rendered = {}; S.posts.forEach(function (p) { S.rendered[p.id] = 1; });
    S.sig = signature(); S.flash = null;
  }
  function popCls(p) {
    if (S.flash === p.id) return ' flash';
    if (S.rendered && !S.rendered[p.id] && S.anim !== 'l' && S.anim !== 'r' && !REDUCED) return ' pop" style="--i:' + Math.min(S.popIdx++, 24);
    return '';
  }

  function chip(p) {
    var t = p.post_time ? fmtTime(p.post_time) : '', m = S.cmeta[p.id], un = unread(p.id);
    var done = p.status === 'approved' || p.status === 'posted';
    return '<button class="cc-post ' + p.status + (p.added_by === 'client' ? ' theirs' : '') + popCls(p) + '" data-id="' + p.id + '" draggable="true" title="' + esc(p.title || TYPES[p.post_type]) + ' · ' + esc(STATUS[p.status].n) + (p.added_by === 'client' ? ' · added by ' + esc(clientName()) : '') + '">' +
      (un ? '<span class="cb" aria-label="New comment"></span>' : '') +
      '<span class="t">' + (done ? '<span class="tick" aria-label="' + esc(STATUS[p.status].n) + '">' + ICON.check + '</span>' : '') + esc(p.title || TYPES[p.post_type]) + '</span>' +
      '<span class="m"><span class="plats">' + p.platforms.map(plat).join('') + '</span>' + esc(TYPES[p.post_type]) + (t ? ' · ' + t : '') + (m ? ' · <span class="cn">' + ICON.chat + m.n + '</span>' : '') + '</span></button>';
  }

  function renderMonth() {
    var r = range(), html = '<div class="cc-view"><div class="cc-grid" role="grid">' + DOW.map(function (d) { return '<div class="cc-dow" role="columnheader">' + d + '</div>'; }).join('');
    var tday = todayIso(), m = S.cursor.getMonth(), pays = paymentsBetween(iso(r.start), iso(r.end));
    for (var d = new Date(r.start); d <= r.end; d = addDays(d, 1)) {
      var k = iso(d), ps = postsOn(k), kd = datesOn(k), max = 3, past = k < tday;
      html += '<div class="cc-day' + (d.getMonth() !== m ? ' out' : '') + (k === tday ? ' today' : '') + (past ? ' past' : '') + (k === S.sel ? ' sel' : '') + (kd.length ? ' kd' : '') + '" data-d="' + k + '" role="gridcell" tabindex="-1" aria-label="' + esc(fmtDay(k)) + (ps.length ? ', ' + ps.length + ' posts' : '') + '">' +
        '<div class="hd"><span class="n">' + d.getDate() + '</span><span class="hda"><button class="add" data-kd="' + k + '" aria-label="Add a note on ' + esc(fmtDay(k)) + '" title="Add a note (wedding, event…)">' + ICON.note + '</button><button class="add" data-add="' + k + '" aria-label="Add a post on ' + esc(fmtDay(k)) + '" title="Add a post">' + ICON.plus + '</button></span></div>' +
        (pays[k] ? '<div class="cc-pay" title="' + pays[k] + ' payment">' + ICON.card + '<span>' + pays[k] + ' payment</span></div>' : '') +
        kd.map(noteTag).join('') +
        ps.slice(0, max).map(chip).join('') +
        (ps.length > max ? '<button class="cc-more" data-more="' + k + '">+' + (ps.length - max) + ' more</button>' : '') +
        '<div class="cc-dots">' + (pays[k] ? '<i class="pay"></i>' : '') + ps.slice(0, 4).map(function (p) { return '<i class="' + p.status + '" style="--st:var(--s-' + p.status + ')"></i>'; }).join('') + '</div>' +
        '</div>';
    }
    html += '</div>';
    if (phone()) html += '<div class="cc-daypanel">' + dayList(S.sel, true) + '</div>';
    html += '</div>';
    var main = $('.cc-main'); main.innerHTML = html;
    bindMonth(main);
  }

  function card(p) {
    var m = S.cmeta[p.id], un = unread(p.id), done = p.status === 'approved' || p.status === 'posted';
    return '<button class="cc-card ' + p.status + (p.added_by === 'client' ? ' theirs' : '') + popCls(p) + '" data-id="' + p.id + '">' +
      '<span class="time">' + (p.post_time ? fmtTime(p.post_time) : 'Any time') + '</span>' +
      '<span class="body"><span class="t">' + (done ? '<span class="tick">' + ICON.check + '</span>' : '') + esc(p.title || TYPES[p.post_type]) + '</span>' +
      (p.caption ? '<span class="cap">' + esc(p.caption) + '</span>' : '') +
      '<span class="row">' + p.platforms.map(plat).join('') + '<span class="cc-pill">' + esc(TYPES[p.post_type]) + '</span>' + stPill(p.status) + '<span class="cc-pill">' + esc(personName(p)) + ' posts</span>' +
      ((p.links || [])[0] ? '<span class="cc-pill">' + ICON.link + 'Content</span>' : '') +
      (p.added_by === 'client' ? '<span class="cc-pill">Added by ' + esc(isAdmin() ? clientName() : 'you') + '</span>' : '') +
      (m ? '<span class="cc-pill' + (un ? ' new' : '') + '">' + ICON.chat + m.n + (un ? ' new' : '') + '</span>' : '') + '</span></span>' +
      '<span></span></button>';
  }
  function dayList(k, withAdd) {
    var ps = postsOn(k), kd = datesOn(k), t = k === todayIso(), pay = payOn(k);
    return '<div class="cc-lday"><h3>' + esc(fmtDay(k)) + (t ? '<span class="today">Today</span>' : '') + (pay ? '<small class="pay">' + ICON.card + pay + ' payment</small>' : '') + '</h3>' + (kd.length ? '<div class="cc-notes">' + kd.map(noteTag).join('') + '</div>' : '') +
      (ps.length ? ps.map(card).join('') : '<div class="cc-empty sm"><b>Nothing planned yet</b>Tap Add post to plan something for this day.</div>') +
      (withAdd ? '<div class="cc-dayacts"><button class="cc-btn ghost sm" data-add="' + k + '">' + ICON.plus + 'Add a post</button><button class="cc-btn ghost sm" data-kd="' + k + '">' + ICON.note + 'Add a note</button></div>' : '') + '</div>';
  }
  function renderList() {
    var r = range(), first = iso(r.first), last = iso(new Date(r.first.getFullYear(), r.first.getMonth() + 1, 0));
    var days = {}; S.posts.forEach(function (p) { if (p.post_date >= first && p.post_date <= last && visible(p)) (days[p.post_date] = days[p.post_date] || []).push(p); });
    Object.keys(paymentsBetween(first, last)).forEach(function (k) { days[k] = days[k] || []; });
    var keys = Object.keys(days).sort();
    var main = $('.cc-main');
    main.innerHTML = '<div class="cc-view">' + (keys.length ? '<div class="cc-list">' + keys.map(function (k) { return dayList(k, false); }).join('') + '</div>'
      : '<div class="cc-empty"><b>No posts in ' + MONTHS[S.cursor.getMonth()] + (filterCount() ? ' that match your filters' : ' yet') + '</b>Use Add post, or switch to Month and tap a day.</div>') + '</div>';
    bindCards(main);
  }
  function bindCards(el) {
    el.addEventListener('click', function (e) {
      var c = e.target.closest('.cc-card,.cc-post'); if (c) { e.stopPropagation(); openPost(S.posts.find(function (p) { return p.id === c.dataset.id; })); return; }
      var a = e.target.closest('[data-add]'); if (a) { e.stopPropagation(); openPost(null, a.dataset.add); return; }
      var ed = e.target.closest('[data-editdate]'); if (ed) { e.stopPropagation(); noteModal(null, ed.dataset.editdate); return; }
      var k = e.target.closest('[data-kd]'); if (k) { e.stopPropagation(); noteModal(k.dataset.kd); }
    });
  }
  function bindMonth(main) {
    var grid = $('.cc-grid', main);
    grid.addEventListener('click', function (e) {
      var x = e.target.closest('[data-editdate]'); if (x) { e.stopPropagation(); noteModal(null, x.dataset.editdate); return; }
      var nk = e.target.closest('[data-kd]'); if (nk) { e.stopPropagation(); noteModal(nk.dataset.kd); return; }
      var c = e.target.closest('.cc-post'); if (c) { openPost(S.posts.find(function (p) { return p.id === c.dataset.id; })); return; }
      var more = e.target.closest('[data-more]'); if (more) { daySheet(more.dataset.more); return; }
      var add = e.target.closest('[data-add]'); if (add) { openPost(null, add.dataset.add); return; }
      var day = e.target.closest('.cc-day'); if (!day) return;
      if (phone()) {
        S.sel = day.dataset.d; SND('tap');
        $$('.cc-day.sel', grid).forEach(function (x) { x.classList.remove('sel'); }); day.classList.add('sel');
        var dp = $('.cc-daypanel', main); dp.innerHTML = dayList(S.sel, true); var l = dp.firstElementChild; if (l && !REDUCED) l.classList.add('cc-fade');
        return;
      }
      S.sel = day.dataset.d;
      if (postsOn(day.dataset.d).length) daySheet(day.dataset.d); else openPost(null, day.dataset.d);
    });
    var dp = $('.cc-daypanel', main); if (dp) bindCards(dp);
    // drag to move
    var dragId = null;
    grid.addEventListener('dragstart', function (e) { var c = e.target.closest('.cc-post'); if (!c) return; dragId = c.dataset.id; c.classList.add('dragging'); grid.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} SND('tap'); });
    grid.addEventListener('dragend', function () { $$('.dragging,.drop', grid).forEach(function (x) { x.classList.remove('dragging', 'drop'); }); grid.classList.remove('dragging'); dragId = null; });
    grid.addEventListener('dragover', function (e) { if (!dragId) return; var d = e.target.closest('.cc-day'); if (!d) return; e.preventDefault(); if (!d.classList.contains('drop')) { $$('.drop', grid).forEach(function (x) { x.classList.remove('drop'); }); d.classList.add('drop'); } });
    grid.addEventListener('drop', async function (e) {
      var d = e.target.closest('.cc-day'); if (!d || !dragId) return; e.preventDefault();
      var p = S.posts.find(function (x) { return x.id === dragId; }); if (!p || p.post_date === d.dataset.d) return;
      var old = p.post_date; p.post_date = d.dataset.d; S.flash = p.id; S.mine[p.id] = Date.now(); renderMain(); SND('drop'); buzz(10);
      var moved = p;
      try { await api.savePost(strip(p)); cacheData(); toast('Moved to ' + fmtDay(p.post_date, { weekday: 'short', day: 'numeric', month: 'short' }), { kind: 'ok', action: 'Undo', fn: async function () { moved.post_date = old; S.flash = moved.id; S.mine[moved.id] = Date.now(); renderMain(); SND('drop'); try { await api.savePost(strip(moved)); cacheData(); } catch (x) { fail(x); } } }); }
      catch (x) { p.post_date = old; renderMain(); fail(x); }
    });
  }

  /* ---------------- key dates ---------------- */
  var NOTE_KINDS = { wedding: ['💐', 'Wedding'], event: ['📍', 'Event'], market: ['🛍️', 'Market or fair'], launch: ['✨', 'Launch or offer'], dayoff: ['🌙', 'Day off'], note: ['📝', 'Note'] };
  function noteTag(x) {
    if (!x.own) return '<div class="cc-kd" title="' + esc(x.label) + '">' + ICON.flag + '<span>' + esc(x.label) + '</span></div>';
    var K = NOTE_KINDS[x.kind] || NOTE_KINDS.note;
    return '<button type="button" class="cc-kd own k-' + esc(x.kind || 'note') + '" data-editdate="' + x.id + '" title="' + esc(K[1] + ': ' + x.label) + '"><i aria-hidden="true">' + K[0] + '</i><span>' + esc(x.label) + '</span></button>';
  }
  // Add or edit a note on a day: weddings, events, markets, days off…
  function noteModal(d, id) {
    var ex = id ? S.dates.find(function (x) { return x.id === id; }) : null; if (id && !ex) return;
    var day = ex ? ex.date : d, kind = ex ? (ex.kind || 'note') : 'wedding';
    var ph = { wedding: 'For example: Smith wedding, Harewood House', event: 'For example: Open day at the studio', market: 'For example: Christmas market stall', launch: 'For example: Valentine’s pre-orders open', dayoff: 'For example: Closed for the holidays', note: 'Anything we should know about this day' };
    var m = modal('<h2>' + (ex ? 'Edit note' : 'Add a note') + '</h2><p class="cc-note" style="margin:-4px 0 0">Let us know what’s happening, so we can plan posts around it.</p>' +
      '<div class="cc-field"><span>What is it?</span><div class="cc-chips">' + Object.keys(NOTE_KINDS).map(function (k) { return '<button type="button" class="cc-chip' + (k === kind ? ' on' : '') + '" data-nk="' + k + '">' + NOTE_KINDS[k][0] + ' ' + NOTE_KINDS[k][1] + '</button>'; }).join('') + '</div></div>' +
      '<label class="cc-field"><span>Details</span><input class="cc-in" name="label" maxlength="120" value="' + esc(ex ? ex.label : '') + '" placeholder="' + esc(ph[kind]) + '"></label>' +
      '<label class="cc-field"><span>Date</span><input class="cc-in" type="date" name="date" value="' + day + '"></label>' +
      '<div class="cc-mfoot">' + (ex ? '<button class="cc-btn danger" data-delnote style="margin-right:auto">Delete</button>' : '') + '<button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>' + (ex ? 'Save' : 'Add note') + '</button></div>',
      async function (mm) {
        var v = $('[name="label"]', mm).value.trim(), dt = $('[name="date"]', mm).value;
        if (!v || !dt) { shake(mm); SND('err'); return false; }
        try {
          if (ex) { var u = await api.updateDate({ id: ex.id, date: dt, label: v, kind: kind }); var i = S.dates.findIndex(function (x) { return x.id === ex.id; }); if (i >= 0) S.dates[i] = u; }
          else S.dates.push(await api.addDate({ client_id: S.client.id, date: dt, label: v, kind: kind }));
          cacheData(); renderMain(); SND('save'); toast(ex ? 'Note saved' : 'Note added', { kind: 'ok' });
        } catch (e) { fail(e); return false; }
      });
    var inp = $('[name="label"]', m);
    m.addEventListener('click', function (e) {
      var c = e.target.closest('[data-nk]');
      if (c) { kind = c.dataset.nk; $$('[data-nk]', m).forEach(function (x) { x.classList.toggle('on', x === c); }); inp.placeholder = ph[kind]; SND('tap'); inp.focus(); return; }
      if (e.target.closest('[data-delnote]')) { closeModal(true); delKeyDate(ex.id); }
    });
  }
  async function delKeyDate(id) {
    var x = S.dates.find(function (k) { return k.id === id; }); if (!x) return;
    S.dates = S.dates.filter(function (k) { return k.id !== id; }); renderMain(); SND('del');
    try {
      await api.deleteDate(id);
      cacheData();
      toast('Note deleted', { action: 'Undo', fn: async function () { try { S.dates.push(await api.addDate({ client_id: x.client_id, date: x.date, label: x.label, kind: x.kind || 'note' })); renderMain(); SND('drop'); } catch (e) { fail(e); } } });
    } catch (e) { S.dates.push(x); renderMain(); fail(e); }
  }

  /* ---------------- modal + day sheet ---------------- */
  function modal(html, onOk) {
    closeModal(true);
    var sc = document.createElement('div'); sc.className = 'cc-scrim cc-mscrim';
    var m = document.createElement('div'); m.className = 'cc-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.innerHTML = html;
    root.appendChild(sc); root.appendChild(m);
    requestAnimationFrame(function () { sc.classList.add('in'); m.classList.add('in'); });
    SND('open');
    sc.onclick = function () { closeModal(); };
    m.addEventListener('click', async function (e) {
      if (e.target.closest('[data-close]')) { closeModal(); return; }
      var ok = e.target.closest('[data-ok]'); if (ok && onOk) { ok.disabled = true; var r = await onOk(m, ok); ok.disabled = false; if (r !== false) closeModal(); }
    });
    m.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { var ok = $('[data-ok]', m); if (ok) ok.click(); } });
    var first = $('input,textarea', m) || $('button', m); if (first && !phone()) setTimeout(function () { first.focus(); }, 60);
    return m;
  }
  function closeModal(now) {
    var ms = $$('.cc-modal,.cc-mscrim'); if (!ms.length) return;
    if (now || REDUCED) { ms.forEach(function (x) { x.remove(); }); return; }
    SND('close');
    ms.forEach(function (x) { x.classList.remove('in'); x.classList.add('gone'); setTimeout(function () { x.remove(); }, 260); });
  }
  function daySheet(k) {
    var m = modal('<div class="cc-inline"><h2>' + esc(fmtDay(k)) + '</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' + dayList(k, true).replace(/^<div class="cc-lday"><h3>.*?<\/h3>/, '<div class="cc-lday">'));
    m.addEventListener('click', function (e) {
      var c = e.target.closest('.cc-card'); if (c) { closeModal(true); openPost(S.posts.find(function (p) { return p.id === c.dataset.id; })); return; }
      var a = e.target.closest('[data-add]'); if (a) { closeModal(true); openPost(null, k); return; }
      var ed = e.target.closest('[data-editdate]'); if (ed) { closeModal(true); noteModal(null, ed.dataset.editdate); return; }
      var kd = e.target.closest('[data-kd]'); if (kd) { closeModal(true); noteModal(k); }
    });
  }

  /* ---------------- post editor ---------------- */
  function strip(p) { var o = {}; ['id', 'client_id', 'post_date', 'post_time', 'platforms', 'post_type', 'poster', 'status', 'title', 'caption', 'hashtags', 'notes', 'links', 'media', 'approved_by', 'approved_at'].forEach(function (k) { o[k] = p[k] === undefined ? null : p[k]; }); o.media = (o.media || []).map(function (m) { return { path: m.path, name: m.name, type: m.type, size: m.size }; }); o.links = o.links || []; return o; }
  function openPost(p, date) {
    if (!S.client) return;
    var isNew = !p;
    if (isNew) {
      var c = S.client, admin = isAdmin();
      p = { id: uuid(), client_id: c.id, post_date: date || todayIso(), post_time: null, platforms: (c.platforms || []).slice(0, 1), post_type: 'post', poster: admin ? 'funnal' : 'client', status: 'idea', title: '', caption: '', hashtags: '', notes: '', links: [], media: [], approved_by: null, approved_at: null, added_by: admin ? 'funnal' : 'client' };
    }
    closeDrawer(true);
    S.open = Object.assign({}, p, { platforms: p.platforms.slice(), links: (p.links || []).slice(), media: (p.media || []).slice() });
    S.open._new = isNew; S.open._dirty = false; S.comments = [];
    var sc = document.createElement('div'); sc.className = 'cc-scrim cc-dscrim';
    var d = document.createElement('aside'); d.className = 'cc-drawer fresh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', isNew ? 'New post' : 'Edit post');
    d.innerHTML = '<div class="cc-dh"><span class="cc-grab" aria-hidden="true"></span><h2></h2><button class="cc-icon" data-x aria-label="Close">' + ICON.x + '</button></div><div class="cc-db"></div>' +
      '<div class="cc-df">' + (isNew ? '' : '<button class="cc-btn danger sm" data-del>Delete</button><button class="cc-btn ghost sm" data-dup>Duplicate</button>') + '<span class="grow"></span><button class="cc-btn ghost" data-x>Cancel</button><button class="cc-btn" data-save>' + (isNew ? 'Add to calendar' : 'Save') + '</button></div>';
    root.appendChild(sc); root.appendChild(d);
    requestAnimationFrame(function () { sc.classList.add('in'); d.classList.add('in'); });
    setTimeout(function () { d.classList.remove('fresh'); }, 900);
    SND('open');
    sc.onclick = function () { closeDrawer(); };
    d.addEventListener('click', drawerClick);
    d.addEventListener('input', drawerInput);
    d.addEventListener('change', drawerInput);
    d.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); if (e.target.name === 'comment') sendComment(); else save(); } });
    // swipe the sheet down to close on phones
    var hd = $('.cc-dh', d), y0 = null;
    hd.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; d.style.transition = 'none'; }, { passive: true });
    hd.addEventListener('touchmove', function (e) { if (y0 == null || !phone()) return; var dy = Math.max(0, e.touches[0].clientY - y0); d.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    hd.addEventListener('touchend', function (e) { if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; d.style.transition = ''; d.style.transform = ''; if (phone() && dy > 110) closeDrawer(); });
    renderDrawerBody();
    if (!isNew) { loadComments(); if (unread(p.id)) { markSeen(p.id); setTimeout(function () { renderMain(); }, 400); } else markSeen(p.id); }
    setTimeout(function () { var t = $('[name="title"]', d); if (t && isNew && !phone()) t.focus(); }, 380);
  }
  function closeDrawer(now) {
    if (!now && S.open && S.open._dirty && !confirm('You have unsaved changes. Close without saving?')) return;
    var d = $('.cc-drawer'), sc = $('.cc-dscrim');
    if (!d) { S.open = null; return; }
    if (now) { d.remove(); if (sc) sc.remove(); return; }
    d.classList.remove('in'); if (sc) sc.classList.remove('in'); d.classList.add('gone');
    SND('close');
    setTimeout(function () { d.remove(); if (sc) sc.remove(); }, 420);
    S.open = null;
  }
  function counts(p) {
    var cap = (p.caption || '') + (p.hashtags ? '\n\n' + p.hashtags : ''), len = cap.length, out = [];
    p.platforms.forEach(function (k) { var P = PLATFORMS[k]; if (!P) return; var pc = Math.min(100, len / P.max * 100); out.push('<span class="' + (len > P.max ? 'over' : '') + '"><i class="ring" style="--p:' + pc + '"></i>' + P.n + ' ' + len.toLocaleString() + ' / ' + P.max.toLocaleString() + '</span>'); });
    var tc = tagCount(p.hashtags) + tagCount(p.caption);
    if (p.platforms.indexOf('instagram') >= 0) out.push('<span class="' + (tc > 30 ? 'over' : '') + '">#' + tc + ' / 30 hashtags</span>');
    return out.join('');
  }
  function lastTags(p) {
    var best = null;
    S.posts.forEach(function (x) { if (x.id !== p.id && x.hashtags && (!best || (x.updated_at || x.post_date) > (best.updated_at || best.post_date))) best = x; });
    return best ? best.hashtags : '';
  }
  var PRESETS = [['09:00', '9am'], ['12:00', '12pm'], ['17:00', '5pm'], ['19:00', '7pm'], ['20:30', '8:30pm']];
  function contentLink(p) { return (p.links || [])[0] || ''; }
  function renderDrawerBody() {
    var d = $('.cc-drawer'); if (!d || !S.open) return;
    var p = S.open, c = S.client, client = !isAdmin(), body = $('.cc-db', d), keep = body.scrollTop;
    $('.cc-dh h2', d).textContent = p._new ? 'New post' : (p.title || TYPES[p.post_type]);
    var allPlats = Object.keys(PLATFORMS).filter(function (k) { return p._allPlats || (c.platforms || []).indexOf(k) >= 0 || p.platforms.indexOf(k) >= 0; });
    var approvedLine = p.approved_at && (p.status === 'approved' || p.status === 'scheduled' || p.status === 'posted') ? '<div class="cc-approved">' + ICON.check + 'Approved by ' + esc(p.approved_by || clientName()) + ' on ' + new Date(p.approved_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</div>' : '';
    var approveBox = (!p._new && p.status === 'review') ? '<div class="cc-approve"><b>' + (client ? 'Happy with this post?' : own() ? 'Ready for the other one of you to check' : 'Waiting for ' + esc(clientName()) + ' to approve') + '</b>' +
      (client ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="cc-btn ok" data-approve>' + ICON.check + 'Approve</button><button class="cc-btn ghost" data-changes>Ask for changes</button></div>' : '<span class="cc-note">' + (own() ? 'Mark it Approved below when you’re both happy with it.' : 'They can approve it from their calendar, or you can mark it Approved yourself.') + '</span>') + '</div>' : '';
    var counted = counts12(p), why = p.added_by === 'client' ? (client ? 'You added this post, so it' : esc(clientName()) + ' added this post, so it') : 'Stories';
    var countNote = !counted ? '<p class="cc-note cc-countnote">' + why + (p.added_by === 'client' ? ' doesn’t' : ' don’t') + ' count towards the ' + (c.posts_per_block || 12) + ' posts' + (own() ? ' we’re aiming for' : ' in the package') + '.</p>' : '';
    var lt = !p.hashtags ? lastTags(p) : '', link = contentLink(p);
    body.innerHTML =
      approveBox + approvedLine +
      '<label class="cc-field"><span>What’s the post about?</span><input class="cc-in" name="title" maxlength="120" value="' + esc(p.title) + '" placeholder="For example: Winter wreath workshop"></label>' +
      '<div class="cc-2"><label class="cc-field"><span>Date</span><input class="cc-in" type="date" name="post_date" value="' + p.post_date + '" required></label>' +
      '<div class="cc-field"><label class="cc-field"><span>Time (optional)</span><input class="cc-in" type="time" name="post_time" value="' + (p.post_time ? p.post_time.slice(0, 5) : '') + '"></label>' +
      '<div class="cc-chips tight">' + PRESETS.map(function (t) { return '<button type="button" class="cc-chip xs' + (p.post_time && p.post_time.slice(0, 5) === t[0] ? ' on' : '') + '" data-time="' + t[0] + '">' + t[1] + '</button>'; }).join('') + (p.post_time ? '<button type="button" class="cc-chip xs" data-time="">Any time</button>' : '') + '</div></div></div>' +
      '<div class="cc-field"><span>Platforms</span><div class="cc-chips">' + allPlats.map(function (k) { return '<button type="button" class="cc-chip' + (p.platforms.indexOf(k) >= 0 ? ' on' : '') + '" data-plat="' + k + '">' + plat(k) + PLATFORMS[k].n + '</button>'; }).join('') +
      (Object.keys(PLATFORMS).length > allPlats.length ? '<button type="button" class="cc-chip" data-moreplats>+ More</button>' : '') + '</div></div>' +
      '<div class="cc-field"><span>Type</span><div class="cc-chips">' + Object.keys(TYPES).map(function (k) { return '<button type="button" class="cc-chip' + (p.post_type === k ? ' on' : '') + '" data-type="' + k + '">' + TYPES[k] + '</button>'; }).join('') + '</div>' + countNote + '</div>' +
      (own() ? '' : '<div class="cc-field"><span>Who posts it?</span><div class="cc-chips">' + ['funnal', 'client'].map(function (x) { return '<button type="button" class="cc-chip' + ((p.poster || 'funnal') === x ? ' on' : '') + '" data-poster="' + x + '">' + esc(sideName(x)) + '</button>'; }).join('') + '</div></div>') +
      '<div class="cc-field"><span>Status</span><div class="cc-chips">' + Object.keys(STATUS).map(function (k) { return '<button type="button" class="cc-chip st-' + k + (p.status === k ? ' on' : '') + '" data-status="' + k + '" title="' + esc(STATUS[k].d) + '">' + (k === 'approved' ? '<span class="tick">' + ICON.check + '</span>' : '<span class="dot" style="color:var(--s-' + k + ')"></span>') + STATUS[k].n + '</button>'; }).join('') + '</div><p class="cc-note" style="margin:0">' + esc(STATUS[p.status].d) + '</p></div>' +
      '<div class="cc-sep"></div>' +
      '<div class="cc-field"><span class="cc-inline">Where’s the content?' + (link ? ' <a class="cc-link" href="' + esc(link) + '" target="_blank" rel="noopener">Open ' + ICON.ext + '</a>' : '') + '</span>' +
      '<input class="cc-in" name="content_link" type="url" inputmode="url" value="' + esc(link) + '" placeholder="Paste a link to the photos or videos, e.g. a Google Drive or Dropbox folder"></div>' +
      '<label class="cc-field"><span class="cc-inline">Caption <button type="button" class="cc-link" data-copy="caption">Copy caption</button></span><textarea class="cc-in" name="caption" rows="6" placeholder="Write the caption here, or leave it for later.">' + esc(p.caption) + '</textarea></label>' +
      '<label class="cc-field"><span class="cc-inline">Hashtags <span>' + (lt ? '<button type="button" class="cc-link" data-lasttags>Use last hashtags</button> · ' : '') + '<button type="button" class="cc-link" data-copy="all">Copy caption and hashtags</button></span></span><input class="cc-in" name="hashtags" value="' + esc(p.hashtags) + '" placeholder="#weddingflowers #yorkshireflorist"></label>' +
      '<div class="cc-counts" aria-live="polite">' + counts(p) + '</div>' +
      '<label class="cc-field"><span>Notes</span><textarea class="cc-in" name="notes" rows="3" style="min-height:80px" placeholder="Ideas, shot list, music, anything else">' + esc(p.notes) + '</textarea></label>' +
      (p._new ? '' : '<div class="cc-sep"></div><div class="cc-field"><span>Comments</span><div class="cc-thread"></div><div class="cc-send"><textarea class="cc-in" name="comment" placeholder="Write a comment" rows="1"></textarea><button type="button" class="cc-btn" data-comment>Send</button></div></div>');
    $$('.cc-db > *', d).forEach(function (el, i) { el.style.setProperty('--i', i); });
    body.scrollTop = keep;
    renderComments();
  }

  function mark() { if (S.open) S.open._dirty = true; }
  function drawerInput(e) {
    var t = e.target, p = S.open; if (!p || !t.name) return;
    if (t.name === 'comment') return;
    if (t.name === 'post_time') { p.post_time = t.value ? t.value + ':00' : null; $$('[data-time]').forEach(function (b) { b.classList.toggle('on', !!b.dataset.time && b.dataset.time === t.value); }); }
    else if (t.name === 'content_link') { var v = t.value.trim(); p.links = v ? [v] : []; }
    else p[t.name] = t.value;
    mark();
    if (t.name === 'title') $('.cc-dh h2').textContent = t.value || (p._new ? 'New post' : TYPES[p.post_type]);
    if (t.name === 'caption' || t.name === 'hashtags') $('.cc-counts').innerHTML = counts(p);
  }
  async function drawerClick(e) {
    var p = S.open, b = e.target.closest('button'); if (!p || !b) return;
    var ds = b.dataset;
    if (ds.x !== undefined) { closeDrawer(); return; }
    if (ds.save !== undefined) { save(); return; }
    if (ds.plat) { var i = p.platforms.indexOf(ds.plat); if (i < 0) p.platforms.push(ds.plat); else p.platforms.splice(i, 1); mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.moreplats !== undefined) { p._allPlats = true; SND('tap'); renderDrawerBody(); return; }
    if (ds.type) { p.post_type = ds.type; mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.poster) { p.poster = ds.poster; mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.time !== undefined) { p.post_time = ds.time ? ds.time + ':00' : null; mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.status) { p.status = ds.status; if (ds.status === 'approved' && !p.approved_at) { p.approved_at = new Date().toISOString(); p.approved_by = myName(); } mark(); SND(ds.status === 'approved' || ds.status === 'posted' ? 'toggle' : 'tap'); renderDrawerBody(); return; }
    if (ds.copy) { var txt = ds.copy === 'all' ? ((p.caption || '') + (p.hashtags ? '\n\n' + p.hashtags : '')) : p.caption; copy(txt); return; }
    if (ds.lasttags !== undefined) { p.hashtags = lastTags(p); mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.approve !== undefined) { p.status = 'approved'; p.approved_at = new Date().toISOString(); p.approved_by = myName(); confetti(b); buzz(18); await save('Approved. Thank you!', 'approve'); return; }
    if (ds.changes !== undefined) { var cm = $('[name="comment"]'); cm.focus(); cm.placeholder = 'What would you like changed?'; cm.classList.add('cc-glow'); p.status = 'draft'; mark(); SND('tap'); toast('Add a comment saying what to change, then press Send'); return; }
    if (ds.comment !== undefined) { sendComment(); return; }
    if (ds.delcomment) { try { await api.deleteComment(ds.delcomment); SND('del'); loadComments(); } catch (x) { fail(x); } return; }
    if (ds.del !== undefined) { delPost(p); return; }
    if (ds.dup !== undefined) {
      var copyP = Object.assign({}, strip(p), { id: uuid(), post_date: iso(addDays(parse(p.post_date), 7)), status: p.status === 'posted' ? 'draft' : p.status, approved_at: null, approved_by: null, media: [], title: p.title ? p.title + ' (copy)' : '' });
      try { S.mine[copyP.id] = Date.now(); var saved = await api.savePost(copyP); S.posts.push(saved); S.flash = saved.id; renderMain(); S.open._dirty = false; openPost(saved); SND('drop'); toast('Copied to the same day next week. Change the date or details.', { kind: 'ok' }); } catch (x) { fail(x); }
      return;
    }
  }
  async function delPost(p) {
    var snap = Object.assign({}, S.posts.find(function (x) { return x.id === p.id; }) || strip(p));
    S.open._dirty = false; closeDrawer();
    S.posts = S.posts.filter(function (x) { return x.id !== p.id; }); S.mine[p.id] = Date.now(); renderMain(); SND('del'); buzz(10);
    try { await api.deletePost(p.id); cacheData(); } catch (x) { S.posts.push(snap); renderMain(); fail(x); return; }
    toast('Post deleted', { action: 'Undo', fn: async function () {
      try { S.mine[snap.id] = Date.now(); var r = await api.savePost(strip(snap)); S.posts.push(r); S.flash = r.id; renderMain(); cacheData(); SND('drop'); toast('Post restored', { kind: 'ok' }); } catch (e) { fail(e); }
    } });
  }
  function copy(t) {
    if (!t) { toast('Nothing to copy yet'); return; }
    var done = function () { SND('tap'); toast('Copied', { kind: 'ok' }); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(); }); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Could not copy'); } a.remove(); }
  }
  // Optimistic: the calendar updates straight away; if the save fails, it rolls back and reopens the editor.
  async function save(msg, sound) {
    var p = S.open; if (!p) return;
    if (!p.post_date) { toast('Please choose a date'); shake($('.cc-drawer')); return; }
    var link = contentLink(p);
    if (link && !/^https?:\/\//i.test(link)) p.links = ['https://' + link];
    var row = strip(p), isNew = p._new, i = S.posts.findIndex(function (x) { return x.id === row.id; }), before = i >= 0 ? S.posts[i] : null;
    var wasStatus = before ? before.status : null, local = Object.assign({}, before || { added_by: p.added_by }, row);
    if (i < 0) S.posts.push(local); else S.posts[i] = local;
    S.mine[row.id] = Date.now(); S.flash = row.id;
    var draft = p;
    S.open._dirty = false;
    var d = parse(row.post_date), moved = d.getMonth() !== S.cursor.getMonth() || d.getFullYear() !== S.cursor.getFullYear(), dir = d > S.cursor ? 'l' : 'r';
    closeDrawer();
    if (S.filters.status.length === 1 && S.filters.status[0] === 'review' && !S.posts.some(function (x) { return x.status === 'review'; })) { S.filters.status = []; S.showFilters = false; renderFilters(); }
    if (moved) { S.cursor = new Date(d.getFullYear(), d.getMonth(), 1); S.sel = row.post_date; load(dir); } else renderMain();
    var celebrate = row.status === 'posted' && wasStatus !== 'posted';
    if (celebrate) { confetti(null); }
    SND(sound || (celebrate ? 'approve' : 'save'));
    toast(msg || (isNew ? 'Added to the calendar' : celebrate ? 'Marked as posted. Nice one!' : 'Saved'), { kind: 'ok' });
    try {
      var saved = await api.savePost(row);
      var j = S.posts.findIndex(function (x) { return x.id === saved.id; }); if (j >= 0) S.posts[j] = saved; else S.posts.push(saved);
      cacheData(); if (signature() !== S.sig) renderMain();
    } catch (e) {
      var k = S.posts.findIndex(function (x) { return x.id === row.id; });
      if (before) S.posts[k] = before; else if (k >= 0) S.posts.splice(k, 1);
      renderMain(); fail(e);
      openPost(Object.assign({}, draft)); S.open._new = isNew; S.open._dirty = true; renderDrawerBody();
    }
  }
  async function loadComments() { if (!S.open || S.open._new) return; var id = S.open.id; try { var r = await api.comments(id); if (S.open && S.open.id === id) { S.comments = r; renderComments(); } } catch (e) { console.warn(e); } }
  function renderComments() {
    var t = $('.cc-thread'); if (!t) return;
    var had = t.childElementCount;
    t.innerHTML = (S.comments || []).length ? S.comments.map(function (c, i) {
      var mine = S.me && c.author_email === myEmail();
      return '<div class="cc-msg' + (mine ? ' mine' : '') + (had && i >= had - 0 && i === S.comments.length - 1 ? ' pop' : '') + '"><div class="by"><span class="ini">' + esc((c.author_name || c.author_email).charAt(0).toUpperCase()) + '</span><b>' + esc(c.author_name || c.author_email.split('@')[0]) + '</b>' + new Date(c.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) +
        (mine || isAdmin() ? '<button type="button" class="cc-link" style="font-size:11.5px;margin-left:auto" data-delcomment="' + c.id + '">Delete</button>' : '') + '</div><p>' + esc(c.body) + '</p></div>';
    }).join('') : '<span class="cc-note">No comments yet. Ask a question or leave feedback here.</span>';
  }
  async function sendComment() {
    var p = S.open, box = $('[name="comment"]'), v = box.value.trim(); if (!v) return;
    var btn = $('[data-comment]'); if (btn) btn.disabled = true;
    try {
      if (p._dirty) { S.mine[p.id] = Date.now(); await api.savePost(strip(p)); p._dirty = false; var i = S.posts.findIndex(function (x) { return x.id === p.id; }); if (i >= 0) S.posts[i] = Object.assign({}, S.posts[i], strip(p)); renderMain(); }
      var c = await api.addComment({ post_id: p.id, client_id: p.client_id, author_name: myName(), body: v });
      S.comments.push(c); box.value = ''; box.classList.remove('cc-glow'); renderComments(); SND('save'); markSeen(p.id);
      var t = $('.cc-thread'); if (t && t.lastElementChild) t.lastElementChild.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
      if (p.status === 'draft' && !isAdmin()) toast('Thanks, we’ll update the post', { kind: 'ok' });
    } catch (e) { fail(e); }
    if (btn) btn.disabled = false;
  }

  /* ---------------- account, help, clients ---------------- */
  function changePassword() {
    modal('<h2>Change your password</h2><label class="cc-field"><span>New password</span><input class="cc-in" type="password" name="pw" autocomplete="new-password" minlength="8"></label><label class="cc-field"><span>Type it again</span><input class="cc-in" type="password" name="pw2" autocomplete="new-password"></label><div class="cc-err"></div>' +
      '<div class="cc-mfoot"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Save password</button></div>',
      async function (m) {
        var a = $('[name="pw"]', m).value, b = $('[name="pw2"]', m).value, err = $('.cc-err', m);
        if (a.length < 8) { err.textContent = 'Please use at least 8 characters.'; shake(m); return false; }
        if (a !== b) { err.textContent = 'Those don’t match.'; shake(m); return false; }
        try { await api.setPassword(a); SND('save'); toast('Password changed', { kind: 'ok' }); } catch (e) { err.textContent = e.message; return false; }
      });
  }
  function help() {
    var cn = isAdmin() ? 'the client' : 'you';
    modal('<div class="cc-inline"><h2>How it works</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' +
      '<p>We plan roughly a month ahead. Posts start as <b>Placeholders</b>, and we add the detail closer to the time.</p>' +
      '<div class="cc-chips">' + Object.keys(STATUS).map(function (s) { return stPill(s); }).join('') + '</div>' +
      '<p><b>Adding a post:</b> tap a day, or use Add post. Choose the platforms' + (own() ? ' and the type of post' : ', the type of post, and who’s posting it') + '. Paste a link to where the photos or videos are kept.</p>' +
      (own() ? '<p><b>Client calendars:</b> the links under the month open each client’s calendar. New clients are added there automatically.</p>' : '<p><b>Your package:</b> it includes ' + ((S.client && S.client.posts_per_block) || 12) + ' posts every 4 weeks. Stories, and any posts ' + cn + ' add' + (isAdmin() ? 's' : '') + ', are extra and don’t count towards that number.</p>') +
      '<p><b>Reviewing:</b> when a post is Ready for review, open it, then tap Approve or ask for changes in the comments. Approved posts show a green tick.</p>' +
      (own() ? '' : '<p><b>Payments</b> show on the calendar on the day they’re taken.</p>') +
      '<p><b>Moving a post:</b> on a computer, drag it to another day. On a phone, open it and change the date. Swipe left or right to change month.</p>' +
      '<p><b>Notes:</b> add a note to any day for weddings, events, markets or days off, so we can plan posts around them. On a computer, hover over a day and tap the note icon. On a phone, tap the day and then Add a note. Tap a note to edit or delete it. UK key dates like Mother’s Day are shown for you.</p>' +
      '<p class="cc-note">Shortcuts on a computer: N for a new post, T for today, / to search, and the arrow keys to change month. Sounds can be turned off from the menu.</p>');
  }
  async function clientsPanel() {
    var members = await api.members().catch(function () { return []; });
    function body() {
      return '<div class="cc-inline"><h2>Clients, links and logins</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' +
        '<p class="cc-note" style="margin:0">Each client has their own calendar page. Logins only open the calendars they’ve been added to.</p>' +
        S.clients.map(function (c) {
          var ms = members.filter(function (m) { return m.client_id === c.id; });
          return '<div class="cc-cl" style="--acc:' + esc(c.accent || 'var(--c-rose)') + '"><div class="cc-inline"><span class="cc-clh">' + (c.logo_url ? '<img src="' + esc(c.logo_url) + '" alt="">' : '') + '<b style="color:var(--c-ink)">' + esc(c.name) + '</b></span><button class="cc-link" data-editc="' + c.id + '">Edit</button></div>' +
            '<div class="cc-note" style="margin:4px 0 8px">' + esc(c.posts_per_block) + ' posts every ' + esc(c.block_days) + ' days' + (c.block_start ? ', from ' + esc(fmtDay(c.block_start, { day: 'numeric', month: 'short', year: 'numeric' })) : '') +
            (c.billing_start && c.billing_amount ? ' · £' + esc(c.billing_amount) + (c.billing_every === '4weeks' ? ' every 4 weeks' : ' a month') + ' from ' + esc(fmtDay(c.billing_start, { day: 'numeric', month: 'short' })) : '') + '</div>' +
            (c.slug ? '<div class="cc-mrow">' + ICON.link + '<span class="grow">' + esc(clientLink(c).replace(/^https?:\/\//, '')) + '</span><button class="cc-link" data-copylink="' + c.id + '">Copy link</button></div>' : '<div class="cc-mrow"><span class="grow cc-note">No link yet. Edit the client to add one.</span></div>') +
            ms.map(function (m) { return '<div class="cc-mrow" style="margin-top:6px"><span class="ini">' + esc((m.name || m.email).charAt(0).toUpperCase()) + '</span><span class="grow">' + esc(m.name || '') + ' · ' + esc(m.email) + '</span><button class="cc-link" data-rmm="' + esc(m.email) + '">Remove</button></div>'; }).join('') +
            '<div class="cc-send" style="margin-top:8px"><input class="cc-in" placeholder="Name" data-mname="' + c.id + '" style="max-width:140px"><input class="cc-in" placeholder="Email" type="email" data-memail="' + c.id + '"><button class="cc-btn ghost" data-addm="' + c.id + '">Add</button></div></div>';
        }).join('') +
        '<button class="cc-btn ghost" data-newc>' + ICON.plus + 'New client</button>' +
        '<p class="cc-note">Adding someone here gives their login access to that calendar. Then create their login in Supabase (Authentication, then Add user) and send them their password safely. A new client also needs their own page on the website: ask Claude to set it up.</p>';
    }
    var m = modal(body());
    m.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      try {
        if (b.dataset.copylink) { copy(clientLink(S.clients.find(function (c) { return c.id === b.dataset.copylink; }))); return; }
        if (b.dataset.addm) { var id = b.dataset.addm, em = $('[data-memail="' + id + '"]', m).value.trim().toLowerCase(), nm = $('[data-mname="' + id + '"]', m).value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { shake(m); return; } await api.saveMember({ email: em, name: nm || null, role: 'client', client_id: id }); members = await api.members(); m.innerHTML = body(); SND('save'); toast('Added. Now create their login in Supabase.', { kind: 'ok' }); }
        if (b.dataset.rmm) { if (!confirm('Remove ' + b.dataset.rmm + ' from this calendar?')) return; await api.deleteMember(b.dataset.rmm); members = await api.members(); m.innerHTML = body(); SND('del'); }
        if (b.dataset.editc || b.dataset.newc !== undefined) editClient(b.dataset.editc);
      } catch (x) { fail(x); }
    });
  }
  function slugify(s) { return String(s || '').toLowerCase().replace(/^the\s+/, '').replace(/\b(company|co|ltd|limited)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  function editClient(id) {
    var c = S.clients.find(function (x) { return x.id === id; }) || { name: '', slug: '', accent: '#C7B1B1', logo_url: '', contact_name: '', platforms: ['instagram', 'facebook'], posts_per_block: 12, block_days: 28, block_start: null, billing_start: null, billing_amount: null, billing_every: 'month' };
    var plats = (c.platforms || []).slice(), slugTouched = !!c.slug;
    var m = modal('<h2>' + (id ? 'Edit client' : 'New client') + '</h2>' +
      '<label class="cc-field"><span>Business name</span><input class="cc-in" name="name" value="' + esc(c.name) + '"></label>' +
      '<div class="cc-2"><label class="cc-field"><span>Link name</span><input class="cc-in" name="slug" value="' + esc(c.slug || '') + '" placeholder="wildflowers" pattern="[a-z0-9-]+"></label>' +
      '<label class="cc-field"><span>Accent colour</span><input class="cc-in cc-color" type="color" name="accent" value="' + esc(c.accent || '#C7B1B1') + '"></label></div>' +
      '<p class="cc-note cc-linkprev" style="margin:-6px 0 0"></p>' +
      '<label class="cc-field"><span>Logo (image link, starting https://)</span><input class="cc-in" name="logo_url" type="url" value="' + esc(c.logo_url || '') + '" placeholder="https://…/logo.png"></label>' +
      '<label class="cc-field"><span>Client’s first name</span><input class="cc-in" name="contact_name" value="' + esc(c.contact_name || '') + '"></label>' +
      '<div class="cc-field"><span>Platforms</span><div class="cc-chips">' + Object.keys(PLATFORMS).map(function (k) { return '<button class="cc-chip' + (plats.indexOf(k) >= 0 ? ' on' : '') + '" data-p="' + k + '">' + PLATFORMS[k].n + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-2"><label class="cc-field"><span>Posts per 4 weeks</span><input class="cc-in" type="number" min="1" name="posts_per_block" value="' + c.posts_per_block + '"></label><label class="cc-field"><span>First block starts</span><input class="cc-in" type="date" name="block_start" value="' + (c.block_start || '') + '"></label></div>' +
      '<div class="cc-2"><label class="cc-field"><span>Payment (£)</span><input class="cc-in" type="number" min="0" step="0.01" name="billing_amount" value="' + (c.billing_amount == null ? '' : esc(c.billing_amount)) + '" placeholder="399"></label><label class="cc-field"><span>First payment</span><input class="cc-in" type="date" name="billing_start" value="' + (c.billing_start || '') + '"></label></div>' +
      '<div class="cc-field"><span>Payment repeats</span><div class="cc-chips">' + [['month', 'Every month'], ['4weeks', 'Every 4 weeks']].map(function (o) { return '<button class="cc-chip' + ((c.billing_every || 'month') === o[0] ? ' on' : '') + '" data-every="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-mfoot"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Save</button></div>',
      async function (mm) {
        var every = ($('[data-every].on', mm) || {}).dataset; every = every ? every.every : 'month';
        var amt = $('[name="billing_amount"]', mm).value, logo = $('[name="logo_url"]', mm).value.trim();
        var o = { name: $('[name="name"]', mm).value.trim(), slug: slugify($('[name="slug"]', mm).value) || null, accent: $('[name="accent"]', mm).value || null, logo_url: logo || null, contact_name: $('[name="contact_name"]', mm).value.trim() || null, platforms: plats, posts_per_block: +$('[name="posts_per_block"]', mm).value || 12, block_days: c.block_days || 28, block_start: $('[name="block_start"]', mm).value || null, billing_amount: amt === '' ? null : +amt, billing_start: $('[name="billing_start"]', mm).value || null, billing_every: every };
        if (!o.name) { toast('Please add a name'); shake(mm); return false; }
        if (o.logo_url && !/^https:\/\//.test(o.logo_url)) { toast('The logo link needs to start with https://'); shake(mm); return false; }
        if (o.slug && S.clients.some(function (x) { return x.id !== id && x.slug === o.slug; })) { toast('That link name is already used'); shake(mm); return false; }
        if (id) o.id = id;
        try { var saved = await api.saveClient(o); var i = S.clients.findIndex(function (x) { return x.id === saved.id; }); if (i < 0) S.clients.push(saved); else S.clients[i] = saved; if (S.client && S.client.id === saved.id) S.client = saved; if (!S.client) S.client = saved; cacheSet({ clients: S.clients }); applyBrand(); renderShell(); subscribe(); load('in'); SND('save'); toast('Saved', { kind: 'ok' }); } catch (e) { fail(e); return false; }
      });
    var nameIn = $('[name="name"]', m), slugIn = $('[name="slug"]', m), prev = $('.cc-linkprev', m);
    function upd() { var s = slugify(slugIn.value); prev.textContent = s ? 'Their page: ' + clientLink({ slug: s }).replace(/^https?:\/\//, '') : ''; }
    nameIn.addEventListener('input', function () { if (!slugTouched) { slugIn.value = slugify(nameIn.value); upd(); } });
    slugIn.addEventListener('input', function () { slugTouched = true; upd(); }); upd();
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (b) { var k = b.dataset.p, i = plats.indexOf(k); if (i < 0) plats.push(k); else plats.splice(i, 1); b.classList.toggle('on'); SND('tap'); return; }
      var ev = e.target.closest('[data-every]'); if (ev) { $$('[data-every]', m).forEach(function (x) { x.classList.toggle('on', x === ev); }); SND('tap'); }
    });
  }

  /* ---------------- keyboard + lifecycle ---------------- */
  // If a client logo can't load, fall back to their name (or the initial in the avatar)
  root.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG') return;
    if (t.classList.contains('cc-clogo')) { var n = document.createElement('b'); n.className = 'cc-cname'; n.textContent = t.alt; t.replaceWith(n); }
    else if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('cc-av')) { var av = t.parentNode; av.classList.remove('img'); av.textContent = myName().charAt(0).toUpperCase(); }
    else if (t.classList.contains('cc-login-logo')) { t.parentNode.innerHTML = '<span class="cc-login-mark">' + LOGO + '</span>'; }
    else if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('lg')) { var nm = t.parentNode.nextElementSibling; t.parentNode.textContent = ((nm && nm.textContent) || '?').replace(/^the\s+/i, '').charAt(0).toUpperCase(); }
    else t.style.display = 'none';
  }, true);
  root.addEventListener('click', function (e) { if (e.target.closest('[data-theme-tgl]')) { setTheme(theme() === 'dark' ? 'light' : 'dark'); SND('toggle'); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($('.cc-modal')) closeModal(); else if ($('.cc-drawer')) closeDrawer(); return; }
    if (!S.client || $('.cc-drawer') || $('.cc-modal') || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openPost(null, S.sel || todayIso()); }
    if (e.key === 't' || e.key === 'T') { var b = $('[data-a="today"]'); if (b) b.click(); }
    if (e.key === '/') { e.preventDefault(); S.showFilters = true; renderFilters(true); }
    if (e.key === 'ArrowLeft') nav(-1);
    if (e.key === 'ArrowRight') nav(1);
  });
  window.addEventListener('beforeunload', function (e) { if (S.open && S.open._dirty) { e.preventDefault(); e.returnValue = ''; } });
  var lastPhone = phone();
  window.addEventListener('resize', function () { var p = phone(); if (p !== lastPhone) { lastPhone = p; if (S.client && $('.cc-main')) renderMain(); } else moveInd(null, true); });
  // Catch up after the tab has been in the background for a while
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && S.client && Date.now() - S.loadedAt > 60000 && !(S.open && S.open._dirty)) load(); });

  /* ---------------- boot ---------------- */
  (async function boot() {
    if (!api) { root.innerHTML = '<div class="cc-empty"><b>The calendar couldn’t load</b>Please refresh the page.</div>'; return; }
    try { var u = await api.user(); if (u) { S.me = u; await start(); } else renderLogin(); }
    catch (e) { console.warn(e); renderLogin(); }
  })();
})();
