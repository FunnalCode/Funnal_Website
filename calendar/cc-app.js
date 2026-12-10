/* Funnal Content Calendar
   Mounts into #cc-root. Needs window.CC_CONFIG = { url, key } and supabase-js v2 (window.supabase),
   or window.CC_MOCK = true for a local in-memory demo. */
(function () {
  'use strict';
  var root = document.getElementById('cc-root') || document.getElementById('nq-root');
  if (!root) return;
  root.id = 'cc-root';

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
    music: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V5l12-2v13"/></svg>'
  };

  /* ---------------- motion, sound, haptics ---------------- */
  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var LINK = (function () { try { return (new URLSearchParams(location.search).get('c') || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); } catch (e) { return ''; } })();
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
      clients: [{ id: cid, name: 'The Wildflowers Company', slug: 'wildflowers', accent: '#C7B1B1', contact_name: 'Amy', team_name: 'Sam, James', platforms: ['instagram', 'facebook', 'tiktok'], posts_per_block: 12, block_days: 28, block_start: iso(addDays(today, -6)) },
        { id: 'c2', name: 'Occurelle', slug: 'occurelle', accent: '#9C8AB4', contact_name: 'Rosie', team_name: 'Sam', platforms: ['instagram'], posts_per_block: 12, block_days: 28, block_start: null }],
      members: [{ email: 'sam@funnal.co.uk', role: 'admin', name: 'Sam', client_id: null }, { email: 'info@thewildflowers.co', role: 'client', name: 'Amy', client_id: cid }, { email: 'lucy@thewildflowers.co', role: 'client', name: 'Lucy', client_id: cid }],
      posts: [], comments: [], dates: [{ id: 'd1', client_id: cid, date: iso(addDays(today, 9)), label: 'Winter market stall' }]
    };
    var seed = [[-5, '10:00', ['instagram', 'facebook'], 'carousel', 'funnal', 'posted', 'Meet the maker: Amy’s story'], [-2, '18:30', ['tiktok', 'instagram'], 'reel', 'funnal', 'posted', 'Behind the scenes: wrapping bouquets'], [0, '12:00', ['instagram'], 'story', 'client', 'scheduled', 'Market day countdown'], [1, '09:30', ['instagram', 'facebook'], 'post', 'funnal', 'approved', 'Winter wreath workshop'], [3, '19:00', ['tiktok'], 'reel', 'funnal', 'review', 'Dried flower trend', 'Ready for Amy to check.'], [3, null, ['instagram'], 'story', 'client', 'draft', 'Customer photo share'], [5, '10:00', ['instagram', 'facebook', 'tiktok'], 'carousel', 'funnal', 'idea', 'Gift guide: under £30'], [8, null, ['instagram'], 'post', 'funnal', 'idea', 'Seasonal favourites'], [10, '17:00', ['tiktok', 'instagram'], 'reel', 'client', 'idea', 'Time-lapse of a big arrangement'], [12, null, ['facebook'], 'post', 'funnal', 'idea', 'Christmas order deadline']];
    seed.forEach(function (s, i) { db.posts.push({ id: 'p' + i, client_id: cid, post_date: iso(addDays(today, s[0])), post_time: s[1] ? s[1] + ':00' : null, platforms: s[2], post_type: s[3], poster: s[4], status: s[5], title: s[6], caption: i === 4 ? 'Dried flowers are having a moment 🌾 Here’s how we style them for winter.' : '', hashtags: i === 4 ? '#driedflowers #florist #holmfirth' : '', notes: s[7] || '', links: [], media: [], approved_by: null, approved_at: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }); });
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
      async savePost(p) { p.updated_at = new Date().toISOString(); return wait(up(db.posts, clone(p))); },
      async deletePost(id) { db.posts = db.posts.filter(function (p) { return p.id !== id; }); return wait(true); },
      async clientPublic(slug) { var c = db.clients.find(function (x) { return x.slug === slug; }); return wait(c ? { name: c.name, accent: c.accent } : null); },
      async commentMeta(cid) { return wait(db.comments.filter(function (c) { return c.client_id === cid; }).slice().reverse().map(function (c) { return { post_id: c.post_id, author_email: c.author_email, created_at: c.created_at }; })); },
      async comments(pid) { return wait(db.comments.filter(function (c) { return c.post_id === pid; })); },
      async addComment(c) { c.id = uuid(); c.created_at = new Date().toISOString(); c.author_email = who.email; db.comments.push(c); return wait(c); },
      async deleteComment(id) { db.comments = db.comments.filter(function (c) { return c.id !== id; }); return wait(true); },
      async dates(c) { return wait(db.dates.filter(function (d) { return d.client_id === c; })); },
      async addDate(d) { d.id = uuid(); db.dates.push(d); return wait(d); },
      async deleteDate(id) { db.dates = db.dates.filter(function (d) { return d.id !== id; }); return wait(true); },
      async upload(c, p, file) { return wait({ path: 'mock/' + file.name, name: file.name, type: file.type, size: file.size, _url: URL.createObjectURL(file) }); },
      async urls() { return {}; },
      async removeFile() { return wait(true); },
      subscribe() {}
    };
  }

  var api = window.CC_MOCK ? mockBackend() : (window.CC_CONFIG && window.supabase ? supaBackend(window.CC_CONFIG) : null);

  /* ---------------- state ---------------- */
  var S = {
    me: null, member: null, clients: [], client: null, posts: [], dates: [], urls: {}, cmeta: {}, brand: null,
    view: (function () { try { return localStorage.getItem('cc-view') || (innerWidth < 760 ? 'list' : 'month'); } catch (e) { return 'month'; } })(),
    cursor: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    sel: todayIso(), filters: { platforms: [], poster: '', status: [], keyDates: true, q: '' }, showFilters: false,
    open: null, rendered: null, flash: null, mine: {}, seq: 0, sig: '', lastPct: 0, loadedAt: 0
  };
  function isAdmin() { return S.member && S.member.role === 'admin'; }
  function myName() { return (S.member && S.member.name) || (S.me && S.me.email.split('@')[0]); }
  function myEmail() { return S.me ? S.me.email.toLowerCase() : ''; }
  function posterName(p) { var c = S.client || {}; return p === 'client' ? (c.contact_name || 'Client') : (c.team_name || 'Funnal'); }
  function phone() { return innerWidth < 760; }
  function funnalPeople() { return String((S.client && S.client.team_name) || 'Funnal').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function clientPeople() {
    var c = S.client || {}, names = (S.team || []).filter(function (m) { return m.client_id === c.id && m.role !== 'admin'; }).map(function (m) { return m.name || m.email.split('@')[0]; });
    if (!names.length) names = [c.contact_name || 'Client'];
    return names.filter(function (n, i) { return names.indexOf(n) === i; });
  }
  function people() { return funnalPeople().map(function (n) { return { name: n, side: 'funnal' }; }).concat(clientPeople().map(function (n) { return { name: n, side: 'client' }; })); }
  function personName(p) { return p.assignee || (p.poster === 'client' ? clientPeople()[0] : funnalPeople()[0]); }
  function greeting() { var h = new Date().getHours(); return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + ', ' + myName(); }
  function byMe(id) { return S.mine[id] && Date.now() - S.mine[id] < 8000; }

  /* ---------------- local cache (instant loads) ---------------- */
  function ck() { return 'cc-cache:' + myEmail(); }
  function cacheGet() { try { return JSON.parse(localStorage.getItem(ck()) || 'null'); } catch (e) { return null; } }
  function cacheSet(patch) { try { var c = cacheGet() || {}; Object.assign(c, patch); localStorage.setItem(ck(), JSON.stringify(c)); } catch (e) {} }
  function cacheData() {
    if (!S.client) return; var c = cacheGet() || {}; c.data = c.data || {};
    c.data[S.client.id] = { posts: S.posts, dates: S.dates, cmeta: S.cmeta, team: S.team, at: Date.now() };
    try { localStorage.setItem(ck(), JSON.stringify(c)); } catch (e) {}
  }
  function useCached() { var c = cacheGet(), d = c && c.data && S.client && c.data[S.client.id]; S.posts = d ? d.posts : []; S.dates = d ? d.dates : []; S.cmeta = d ? (d.cmeta || {}) : {}; if (d && d.team) S.team = d.team; return !!d; }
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
  function clientLink(c) { return location.origin + location.pathname + '?c=' + encodeURIComponent(c.slug || ''); }

  /* ---------------- login ---------------- */
  function renderLogin(msg) {
    var b = S.brand;
    root.className = '';
    root.innerHTML = '<div class="cc-login"><form class="cc-login-c" novalidate>' +
      '<p class="cc-lbl cc-brandline">' + (b ? 'Funnal × ' + esc(b.name) : 'Funnal') + '</p><h1>' + (b ? 'Your content <em>calendar</em>' : 'Content <em>Calendar</em>') + '</h1>' +
      '<p>Log in to plan, review and approve your posts.</p>' +
      '<label class="cc-field"><span>Email</span><input class="cc-in" name="email" type="email" autocomplete="username" required></label>' +
      '<label class="cc-field"><span>Password</span><span class="cc-pw"><input class="cc-in" name="pw" type="password" autocomplete="current-password" required><button type="button" class="cc-eye" data-eye aria-label="Show password">Show</button></span></label>' +
      '<div class="cc-err" role="alert">' + esc(msg || '') + '</div>' +
      '<button class="cc-btn" type="submit"><span>Log in</span></button>' +
      '<p class="cc-note">New here, or forgotten your password? Message Sam on WhatsApp and he’ll set you up.</p>' +
      '</form></div>';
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
    setTimeout(function () { try { f.email.focus(); } catch (e) {} }, 60);
    if (LINK && !S.brand) api.clientPublic(LINK).then(function (r) {
      if (!r) return; S.brand = r; applyBrand();
      var l = $('.cc-brandline'), h = $('.cc-login-c h1'); if (!l) return;
      l.textContent = 'Funnal × ' + r.name; h.innerHTML = 'Your content <em>calendar</em>'; l.classList.add('cc-fadein'); h.classList.add('cc-fadein');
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
  function signature() { return JSON.stringify([S.posts, S.dates, S.cmeta, (S.team || []).length]); }
  // Renders straight away from what's in memory, then refreshes from the server in the background.
  async function load(anim) {
    if (!S.client) return;
    var cid = S.client.id, r = range(), seq = ++S.seq;
    renderMain(anim);
    try {
      var res = await Promise.all([
        api.posts(cid, iso(addDays(r.start, -35)), iso(addDays(r.end, 35))),
        api.dates(cid),
        api.commentMeta(cid).catch(function () { return null; }),
        api.members().catch(function () { return null; })
      ]);
      if (seq !== S.seq || !S.client || S.client.id !== cid) return;
      S.posts = res[0]; S.dates = res[1]; if (res[2]) S.cmeta = metaMap(res[2]); if (res[3]) S.team = res[3];
      await loadUrls(S.posts);
      if (seq !== S.seq) return;
      S.loadedAt = Date.now(); cacheData();
      if (signature() !== S.sig) renderMain();
    } catch (e) { fail(e); }
  }
  async function loadUrls(posts) {
    var need = [];
    posts.forEach(function (p) { (p.media || []).forEach(function (m) { if (m.path && !S.urls[m.path] && !m._url) need.push(m.path); }); });
    if (!need.length) return;
    try { Object.assign(S.urls, await api.urls(need)); } catch (e) { console.warn(e); }
  }
  function mediaUrl(m) { return m._url || S.urls[m.path] || ''; }
  function visible(p) {
    var f = S.filters;
    if (f.platforms.length && !p.platforms.some(function (x) { return f.platforms.indexOf(x) >= 0; })) return false;
    if (f.poster && personName(p) !== f.poster) return false;
    if (f.status.length && f.status.indexOf(p.status) < 0) return false;
    if (f.q) { var hay = [p.title, p.caption, p.hashtags, p.notes].join(' ').toLowerCase(); if (hay.indexOf(f.q.toLowerCase()) < 0) return false; }
    return true;
  }
  function postsOn(d) { return S.posts.filter(function (p) { return p.post_date === d && visible(p); }).sort(function (a, b) { return (a.post_time || '99').localeCompare(b.post_time || '99'); }); }
  function datesOn(d) {
    var out = [];
    if (S.filters.keyDates) { var k = keyDates(+d.slice(0, 4))[d]; if (k) out.push({ label: k }); }
    S.dates.forEach(function (x) { if (x.date === d) out.push({ label: x.label, id: x.id, own: true }); });
    return out;
  }

  /* ---------------- shell ---------------- */
  function pickClient() {
    var saved; try { saved = localStorage.getItem('cc-client'); } catch (e) {}
    var bySlug = LINK && S.clients.find(function (c) { return (c.slug || '').toLowerCase() === LINK; });
    S.client = bySlug || S.clients.find(function (c) { return c.id === saved; }) || S.clients.find(function (c) { return c.id === S.member.client_id; }) || S.clients[0] || null;
    applyBrand();
  }
  async function start() {
    var email = myEmail(), c = cacheGet(), painted = false;
    if (c && c.member && c.clients && c.member.email === email) {
      S.member = c.member; S.clients = c.clients; pickClient();
      renderShell(); painted = true;
      if (S.client) { useCached(); renderMain('in'); }
    } else { root.className = ''; root.innerHTML = skeleton(); }
    var shown = S.client && S.client.id, shownN = S.clients.length;
    try {
      var r = await Promise.all([api.me(email), api.clients()]);
      S.member = r[0]; S.clients = r[1];
    } catch (e) { if (!painted) { fail(e); renderLogin(); return; } }
    if (!S.member) { await api.signOut(); try { localStorage.removeItem(ck()); } catch (e) {} renderLogin('Your login isn’t linked to a calendar yet. Please message Sam.'); return; }
    cacheSet({ member: S.member, clients: S.clients });
    pickClient();
    if (!painted || shownN !== S.clients.length || shown !== (S.client && S.client.id)) {
      renderShell();
      if (S.client && !painted) useCached();
    } else { var h = $('.cc-title h1'); if (h && !isAdmin() && S.client) h.textContent = S.client.name; }
    if (S.client) { subscribe(); await load(painted ? null : 'in'); }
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
        if (S.open && S.open.id === id && !S.open._dirty && e.eventType !== 'DELETE' && !mine) { S.open = Object.assign({}, n, { _tab: S.open._tab }); renderDrawerBody(); }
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
      '<header class="cc-top"><div class="cc-title"><small>' + esc(greeting()) + '</small><h1>' +
      (multi ? '<select class="cc-client-sel" aria-label="Client">' + S.clients.map(function (c) { return '<option value="' + c.id + '"' + (S.client && c.id === S.client.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>'
        : esc(S.client ? S.client.name : 'No calendar yet')) +
      '</h1></div>' +
      '<span class="cc-sync"><i></i>Live</span>' +
      '<div class="cc-me"><button class="cc-av" aria-haspopup="true" aria-expanded="false" title="' + esc(S.me.email) + '">' + esc(myName().charAt(0).toUpperCase()) + '</button></div></header>' +
      '<div class="cc-bar">' +
      '<button class="cc-icon" data-a="prev" aria-label="Previous month">' + ICON.l + '</button>' +
      '<button class="cc-icon" data-a="next" aria-label="Next month">' + ICON.r + '</button>' +
      '<button class="cc-btn ghost sm" data-a="today">Today</button>' +
      '<h2 class="cc-month" aria-live="polite"></h2>' +
      '<span class="cc-spacer"></span>' +
      '<div class="cc-seg" role="tablist"><i class="ind"></i><button data-v="month" role="tab">Month</button><button data-v="list" role="tab">List</button></div>' +
      '<button class="cc-chip" data-a="filters" aria-expanded="false">' + ICON.filter + 'Filter<span class="fc"></span></button>' +
      '<button class="cc-btn cc-addbtn" data-a="add">' + ICON.plus + '<span>Add post</span></button>' +
      '</div><div class="cc-filters cc-hide"></div><div class="cc-prog"></div><div class="cc-main"></div>';
    S.rendered = null; S.sig = '';
    var sel = $('.cc-client-sel');
    if (sel) sel.addEventListener('change', function () {
      S.client = S.clients.find(function (c) { return c.id === sel.value; }); applyBrand();
      try { localStorage.setItem('cc-client', S.client.id); } catch (e) {}
      SND('swipe'); S.rendered = null; useCached(); subscribe(); load('in');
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
    renderFilters();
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

  function toggleMenu(e) {
    if (e) e.stopPropagation();
    var host = $('.cc-me'), m = $('.cc-menu', host);
    if (m) { m.remove(); $('.cc-av').setAttribute('aria-expanded', 'false'); return; }
    SND('tap');
    m = document.createElement('div'); m.className = 'cc-menu'; m.setAttribute('role', 'menu');
    m.innerHTML = '<div class="who"><b>' + esc(myName()) + '</b><br>' + esc(S.me.email) + '</div>' +
      (isAdmin() ? '<button data-m="clients">Clients, links and logins</button>' : '') +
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
      '<div><span class="cc-lbl">Who posts</span><div class="cc-chips">' + people().map(function (x) { return '<button class="cc-chip' + (f.poster === x.name ? ' on' : '') + '" data-f="poster" data-v="' + esc(x.name) + '">' + esc(x.name) + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="cc-lbl">Status</span><div class="cc-chips">' + Object.keys(STATUS).map(function (s) { return '<button class="cc-chip' + (f.status.indexOf(s) >= 0 ? ' on' : '') + '" data-f="status" data-v="' + s + '"><span class="dot" style="color:var(--s-' + s + ')"></span>' + STATUS[s].n + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="cc-lbl">Show</span><div class="cc-chips"><button class="cc-chip' + (f.keyDates ? ' on' : '') + '" data-f="keyDates">Key dates</button>' + (n ? '<button class="cc-chip" data-f="clear">Clear filters</button>' : '') + '</div></div>';
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.dataset.f, v = b.dataset.v;
      if (k === 'platforms' || k === 'status') { var a = f[k], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); }
      if (k === 'poster') f.poster = f.poster === v ? '' : v;
      if (k === 'keyDates') f.keyDates = !f.keyDates;
      if (k === 'clear') { f.platforms = []; f.status = []; f.poster = ''; f.q = ''; }
      SND('tap'); renderFilters(); renderMain('fade');
    };
    var q = $('[data-q]', box), qt;
    q.oninput = function () { clearTimeout(qt); qt = setTimeout(function () { f.q = q.value.trim(); renderFilterBadge(); renderMain('fade'); }, 120); };
    q.onkeydown = function (e) { if (e.key === 'Escape') { e.stopPropagation(); q.value = ''; f.q = ''; renderFilterBadge(); renderMain('fade'); q.blur(); } };
    if (focusSearch) setTimeout(function () { q.focus(); }, 30);
  }
  function renderProgress() {
    var el = $('.cc-prog'), c = S.client; if (!el || !c) return;
    var per = c.posts_per_block || 12, days = c.block_days || 28, t = parse(todayIso()), bs, be, label;
    if (c.block_start) {
      var s0 = parse(c.block_start), k = Math.floor((t - s0) / 864e5 / days); if (k < 0) k = 0;
      bs = addDays(s0, k * days); be = addDays(bs, days - 1); label = 'This 4-week block';
    } else { bs = new Date(S.cursor); be = new Date(bs.getFullYear(), bs.getMonth() + 1, 0); label = MONTHS[bs.getMonth()]; }
    var a = iso(bs), b = iso(be);
    var inBlock = S.posts.filter(function (p) { return p.post_date >= a && p.post_date <= b; });
    var counts = {}; Object.keys(STATUS).forEach(function (s) { counts[s] = 0; }); inBlock.forEach(function (p) { counts[p.status]++; });
    var pct = Math.min(100, Math.round(inBlock.length / per * 100)), done = inBlock.length >= per;
    var review = S.posts.filter(function (p) { return p.status === 'review'; }).length;
    var unreadIds = S.posts.filter(function (p) { return unread(p.id); });
    el.classList.toggle('full', done);
    el.innerHTML = '<div><b>' + label + '</b> · ' + fmtDay(a, { day: 'numeric', month: 'short' }) + ' to ' + fmtDay(b, { day: 'numeric', month: 'short' }) + '<br><span>' + (done ? 'All ' + per + ' posts planned ' + '<span class="cc-yay">✓</span>' : inBlock.length + ' of ' + per + ' posts planned') + '</span></div>' +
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
    return '<button class="cc-post ' + p.status + popCls(p) + '" data-id="' + p.id + '" draggable="true" title="' + esc(p.title || TYPES[p.post_type]) + ' · ' + esc(STATUS[p.status].n) + '">' +
      (un ? '<span class="cb" aria-label="New comment"></span>' : '') +
      '<span class="t">' + esc(p.title || TYPES[p.post_type]) + '</span>' +
      '<span class="m"><span class="plats">' + p.platforms.map(plat).join('') + '</span>' + esc(TYPES[p.post_type]) + (t ? ' · ' + t : '') + (m ? ' · <span class="cn">' + ICON.chat + m.n + '</span>' : '') + '</span></button>';
  }

  function renderMonth() {
    var r = range(), html = '<div class="cc-view"><div class="cc-grid" role="grid">' + DOW.map(function (d) { return '<div class="cc-dow" role="columnheader">' + d + '</div>'; }).join('');
    var tday = todayIso(), m = S.cursor.getMonth();
    for (var d = new Date(r.start); d <= r.end; d = addDays(d, 1)) {
      var k = iso(d), ps = postsOn(k), kd = datesOn(k), max = 3, past = k < tday;
      html += '<div class="cc-day' + (d.getMonth() !== m ? ' out' : '') + (k === tday ? ' today' : '') + (past ? ' past' : '') + (k === S.sel ? ' sel' : '') + (kd.length ? ' kd' : '') + '" data-d="' + k + '" role="gridcell" tabindex="-1" aria-label="' + esc(fmtDay(k)) + (ps.length ? ', ' + ps.length + ' posts' : '') + '">' +
        '<div class="hd"><span class="n">' + d.getDate() + '</span><button class="add" data-add="' + k + '" aria-label="Add a post on ' + esc(fmtDay(k)) + '">' + ICON.plus + '</button></div>' +
        kd.map(function (x) { return '<div class="cc-kd' + (x.own ? ' own' : '') + '" title="' + esc(x.label) + '">' + ICON.flag + '<span>' + esc(x.label) + '</span>' + (x.own ? '<button class="x" data-deldate="' + x.id + '" aria-label="Remove key date">×</button>' : '') + '</div>'; }).join('') +
        ps.slice(0, max).map(chip).join('') +
        (ps.length > max ? '<button class="cc-more" data-more="' + k + '">+' + (ps.length - max) + ' more</button>' : '') +
        '<div class="cc-dots">' + ps.slice(0, 4).map(function (p) { return '<i style="--st:var(--s-' + p.status + ')"></i>'; }).join('') + '</div>' +
        '</div>';
    }
    html += '</div>';
    if (phone()) html += '<div class="cc-daypanel">' + dayList(S.sel, true) + '</div>';
    html += '</div>';
    var main = $('.cc-main'); main.innerHTML = html;
    bindMonth(main);
  }

  function card(p) {
    var th = (p.media || []).find(function (x) { return /^image\//.test(x.type) && mediaUrl(x); }), m = S.cmeta[p.id], un = unread(p.id);
    return '<button class="cc-card ' + p.status + popCls(p) + '" data-id="' + p.id + '">' +
      '<span class="time">' + (p.post_time ? fmtTime(p.post_time) : 'Any time') + '</span>' +
      '<span class="body"><span class="t">' + esc(p.title || TYPES[p.post_type]) + '</span>' +
      (p.caption ? '<span class="cap">' + esc(p.caption) + '</span>' : '') +
      '<span class="row">' + p.platforms.map(plat).join('') + '<span class="cc-pill">' + esc(TYPES[p.post_type]) + '</span>' + stPill(p.status) + '<span class="cc-pill">' + esc(personName(p)) + ' posts</span>' +
      ((p.media || []).length ? '<span class="cc-pill">' + p.media.length + ' file' + (p.media.length > 1 ? 's' : '') + '</span>' : '') +
      (m ? '<span class="cc-pill' + (un ? ' new' : '') + '">' + ICON.chat + m.n + (un ? ' new' : '') + '</span>' : '') + '</span></span>' +
      (th ? '<span class="cc-thumb" style="background-image:url(\'' + esc(mediaUrl(th)) + '\')"></span>' : '<span></span>') + '</button>';
  }
  function dayList(k, withAdd) {
    var ps = postsOn(k), kd = datesOn(k), t = k === todayIso();
    return '<div class="cc-lday"><h3>' + esc(fmtDay(k)) + (t ? '<span class="today">Today</span>' : '') + kd.map(function (x) { return '<small>' + esc(x.label) + '</small>'; }).join('') + '</h3>' +
      (ps.length ? ps.map(card).join('') : '<div class="cc-empty sm"><b>Nothing planned yet</b>Tap Add post to plan something for this day.</div>') +
      (withAdd ? '<div class="cc-dayacts"><button class="cc-btn ghost sm" data-add="' + k + '">' + ICON.plus + 'Add a post</button><button class="cc-btn ghost sm" data-kd="' + k + '">' + ICON.flag + 'Add a key date</button></div>' : '') + '</div>';
  }
  function renderList() {
    var r = range(), first = iso(r.first), last = iso(new Date(r.first.getFullYear(), r.first.getMonth() + 1, 0));
    var days = {}; S.posts.forEach(function (p) { if (p.post_date >= first && p.post_date <= last && visible(p)) (days[p.post_date] = days[p.post_date] || []).push(p); });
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
      var k = e.target.closest('[data-kd]'); if (k) { e.stopPropagation(); addKeyDate(k.dataset.kd); }
    });
  }
  function bindMonth(main) {
    var grid = $('.cc-grid', main);
    grid.addEventListener('click', function (e) {
      var x = e.target.closest('[data-deldate]'); if (x) { e.stopPropagation(); delKeyDate(x.dataset.deldate); return; }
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
  function addKeyDate(d) {
    modal('<h2>Add a key date</h2><p class="cc-note">' + esc(fmtDay(d)) + '. Use it for things like markets, launches, sales or holidays, so posts can be planned around them.</p>' +
      '<label class="cc-field"><span>What’s happening?</span><input class="cc-in" name="label" maxlength="80" placeholder="For example: Christmas market stall"></label>' +
      '<div class="cc-mfoot"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Add key date</button></div>',
      async function (m) {
        var v = $('[name="label"]', m).value.trim(); if (!v) { shake(m); return false; }
        try { S.dates.push(await api.addDate({ client_id: S.client.id, date: d, label: v })); renderMain(); SND('save'); toast('Key date added', { kind: 'ok' }); } catch (e) { fail(e); return false; }
      });
  }
  async function delKeyDate(id) {
    var x = S.dates.find(function (k) { return k.id === id; }); if (!x) return;
    S.dates = S.dates.filter(function (k) { return k.id !== id; }); renderMain(); SND('del');
    try {
      await api.deleteDate(id);
      toast('Key date removed', { action: 'Undo', fn: async function () { try { S.dates.push(await api.addDate({ client_id: x.client_id, date: x.date, label: x.label })); renderMain(); SND('drop'); } catch (e) { fail(e); } } });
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
      var kd = e.target.closest('[data-kd]'); if (kd) { closeModal(true); addKeyDate(k); }
    });
  }

  /* ---------------- post editor ---------------- */
  function strip(p) { var o = {}; ['id', 'client_id', 'post_date', 'post_time', 'platforms', 'post_type', 'poster', 'assignee', 'status', 'title', 'caption', 'hashtags', 'notes', 'links', 'media', 'approved_by', 'approved_at'].forEach(function (k) { o[k] = p[k] === undefined ? null : p[k]; }); o.media = (o.media || []).map(function (m) { return { path: m.path, name: m.name, type: m.type, size: m.size }; }); o.links = o.links || []; return o; }
  function openPost(p, date) {
    if (!S.client) return;
    var isNew = !p;
    if (isNew) {
      var c = S.client, admin = isAdmin(), fp = funnalPeople(), me = myName();
      p = { id: uuid(), client_id: c.id, post_date: date || todayIso(), post_time: null, platforms: (c.platforms || []).slice(0, 1), post_type: 'post', poster: admin ? 'funnal' : 'client', assignee: admin ? (fp.indexOf(me) >= 0 ? me : fp[0]) : me, status: 'idea', title: '', caption: '', hashtags: '', notes: '', links: [], media: [], approved_by: null, approved_at: null };
    }
    closeDrawer(true);
    S.open = Object.assign({}, p, { platforms: p.platforms.slice(), links: (p.links || []).slice(), media: (p.media || []).slice() });
    S.open._new = isNew; S.open._dirty = false; S.open._tab = 'edit'; S.comments = [];
    var sc = document.createElement('div'); sc.className = 'cc-scrim cc-dscrim';
    var d = document.createElement('aside'); d.className = 'cc-drawer fresh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', isNew ? 'New post' : 'Edit post');
    d.innerHTML = '<div class="cc-dh"><span class="cc-grab" aria-hidden="true"></span><h2></h2><div class="cc-seg sm"><i class="ind"></i><button data-tab="edit" class="on">Details</button><button data-tab="preview">Preview</button></div><button class="cc-icon" data-x aria-label="Close">' + ICON.x + '</button></div><div class="cc-db"></div>' +
      '<div class="cc-df">' + (isNew ? '' : '<button class="cc-btn danger sm" data-del>Delete</button><button class="cc-btn ghost sm" data-dup>Duplicate</button>') + '<span class="grow"></span><button class="cc-btn ghost" data-x>Cancel</button><button class="cc-btn" data-save>' + (isNew ? 'Add to calendar' : 'Save') + '</button></div>';
    root.appendChild(sc); root.appendChild(d);
    requestAnimationFrame(function () { sc.classList.add('in'); d.classList.add('in'); moveInd($('.cc-seg', d), true); });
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
  function renderDrawerBody() {
    var d = $('.cc-drawer'); if (!d || !S.open) return;
    var p = S.open, c = S.client, client = !isAdmin(), body = $('.cc-db', d), keep = body.scrollTop;
    $('.cc-dh h2', d).textContent = p._new ? 'New post' : (p.title || TYPES[p.post_type]);
    $$('[data-tab]', d).forEach(function (b) { b.classList.toggle('on', b.dataset.tab === p._tab); });
    moveInd($('.cc-seg', d));
    if (p._tab === 'preview') { body.innerHTML = renderPreview(p); body.scrollTop = 0; return; }
    var allPlats = Object.keys(PLATFORMS).filter(function (k) { return p._allPlats || (c.platforms || []).indexOf(k) >= 0 || p.platforms.indexOf(k) >= 0; });
    var mediaHtml = (p.media || []).map(function (m, i) {
      var u = mediaUrl(m), img = /^image\//.test(m.type), vid = /^video\//.test(m.type);
      return '<div class="it">' + (u && img ? '<img src="' + esc(u) + '" alt="' + esc(m.name) + '" loading="lazy">' : u && vid ? '<video src="' + esc(u) + '" muted playsinline preload="metadata"></video>' : '<div class="it up" style="position:absolute;inset:0;padding:8px;text-align:center">' + esc(m.name) + '</div>') +
        (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(m.name) + '"></a>' : '') + '<button class="x" data-rmmedia="' + i + '" aria-label="Remove ' + esc(m.name) + '">×</button></div>';
    }).join('');
    var up = (S.uploading || []).map(function (u) { return '<div class="it up loading"><span>' + esc(u) + '</span></div>'; }).join('');
    var approvedLine = p.approved_at ? '<div class="cc-approved">' + ICON.check + 'Approved by ' + esc(p.approved_by || 'client') + ' on ' + new Date(p.approved_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</div>' : '';
    var approveBox = (!p._new && p.status === 'review') ? '<div class="cc-approve"><b>' + (client ? 'Happy with this post?' : 'Waiting for ' + esc(clientPeople().join(' or ')) + ' to approve') + '</b>' +
      (client ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="cc-btn" data-approve>' + ICON.check + 'Approve</button><button class="cc-btn ghost" data-changes>Ask for changes</button><button class="cc-btn ghost" data-tab="preview">Preview it</button></div>' : '<span class="cc-note">They can approve it from their calendar, or you can mark it Approved yourself.</span>') + '</div>' : '';
    var lt = !p.hashtags ? lastTags(p) : '';
    var ppl = people(), cur = personName(p);
    body.innerHTML =
      approveBox + approvedLine +
      '<label class="cc-field"><span>What’s the post about?</span><input class="cc-in" name="title" maxlength="120" value="' + esc(p.title) + '" placeholder="For example: Winter wreath workshop"></label>' +
      '<div class="cc-2"><label class="cc-field"><span>Date</span><input class="cc-in" type="date" name="post_date" value="' + p.post_date + '" required></label>' +
      '<div class="cc-field"><label class="cc-field"><span>Time (optional)</span><input class="cc-in" type="time" name="post_time" value="' + (p.post_time ? p.post_time.slice(0, 5) : '') + '"></label>' +
      '<div class="cc-chips tight">' + PRESETS.map(function (t) { return '<button type="button" class="cc-chip xs' + (p.post_time && p.post_time.slice(0, 5) === t[0] ? ' on' : '') + '" data-time="' + t[0] + '">' + t[1] + '</button>'; }).join('') + (p.post_time ? '<button type="button" class="cc-chip xs" data-time="">Any time</button>' : '') + '</div></div></div>' +
      '<div class="cc-field"><span>Platforms</span><div class="cc-chips">' + allPlats.map(function (k) { return '<button type="button" class="cc-chip' + (p.platforms.indexOf(k) >= 0 ? ' on' : '') + '" data-plat="' + k + '">' + plat(k) + PLATFORMS[k].n + '</button>'; }).join('') +
      (Object.keys(PLATFORMS).length > allPlats.length ? '<button type="button" class="cc-chip" data-moreplats>+ More</button>' : '') + '</div></div>' +
      '<div class="cc-field"><span>Type</span><div class="cc-chips">' + Object.keys(TYPES).map(function (k) { return '<button type="button" class="cc-chip' + (p.post_type === k ? ' on' : '') + '" data-type="' + k + '">' + TYPES[k] + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-field"><span>Who posts it?</span><div class="cc-chips">' + ppl.map(function (x, i) { return (i && x.side !== ppl[i - 1].side ? '<span class="cc-vsep"></span>' : '') + '<button type="button" class="cc-chip person' + (cur === x.name ? ' on' : '') + '" data-person="' + esc(x.name) + '" data-side="' + x.side + '"><span class="ini">' + esc(x.name.charAt(0).toUpperCase()) + '</span>' + esc(x.name) + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-field"><span>Status</span><div class="cc-chips">' + Object.keys(STATUS).map(function (k) { return '<button type="button" class="cc-chip' + (p.status === k ? ' on' : '') + '" data-status="' + k + '" title="' + esc(STATUS[k].d) + '"><span class="dot" style="color:var(--s-' + k + ')"></span>' + STATUS[k].n + '</button>'; }).join('') + '</div><p class="cc-note" style="margin:0">' + esc(STATUS[p.status].d) + '</p></div>' +
      '<div class="cc-sep"></div>' +
      '<label class="cc-field"><span class="cc-inline">Caption <button type="button" class="cc-link" data-copy="caption">Copy caption</button></span><textarea class="cc-in" name="caption" rows="6" placeholder="Write the caption here, or leave it for later.">' + esc(p.caption) + '</textarea></label>' +
      '<label class="cc-field"><span class="cc-inline">Hashtags <span>' + (lt ? '<button type="button" class="cc-link" data-lasttags>Use last hashtags</button> · ' : '') + '<button type="button" class="cc-link" data-copy="all">Copy caption and hashtags</button></span></span><input class="cc-in" name="hashtags" value="' + esc(p.hashtags) + '" placeholder="#flowers #holmfirth"></label>' +
      '<div class="cc-counts" aria-live="polite">' + counts(p) + '</div>' +
      '<div class="cc-field"><span>Photos and videos</span><label class="cc-drop" tabindex="0">' + ICON.img + '<b style="color:var(--c-ink)">Drop files here or tap to choose</b>Images and videos up to 100 MB<input type="file" accept="image/*,video/*" multiple class="cc-sr" data-files></label>' +
      (mediaHtml || up ? '<div class="cc-media">' + mediaHtml + up + '</div>' : '') + '</div>' +
      '<div class="cc-field"><span>Links (Google Drive, Canva and so on)</span><div class="cc-send"><input class="cc-in" name="newlink" placeholder="Paste a link"><button type="button" class="cc-btn ghost" data-addlink>Add</button></div>' +
      (p.links.length ? '<div class="cc-links">' + p.links.map(function (l, i) { return '<div class="l">' + ICON.link + '<a href="' + esc(l) + '" target="_blank" rel="noopener">' + esc(l.replace(/^https?:\/\//, '')) + '</a><button type="button" data-rmlink="' + i + '" aria-label="Remove link">×</button></div>'; }).join('') + '</div>' : '') + '</div>' +
      '<label class="cc-field"><span>Notes</span><textarea class="cc-in" name="notes" rows="3" style="min-height:80px" placeholder="Ideas, shot list, music, anything else">' + esc(p.notes) + '</textarea></label>' +
      (p._new ? '' : '<div class="cc-sep"></div><div class="cc-field"><span>Comments</span><div class="cc-thread"></div><div class="cc-send"><textarea class="cc-in" name="comment" placeholder="Write a comment" rows="1"></textarea><button type="button" class="cc-btn" data-comment>Send</button></div></div>');
    $$('.cc-db > *', d).forEach(function (el, i) { el.style.setProperty('--i', i); });
    body.scrollTop = keep;
    renderComments();
    var drop = $('.cc-drop', d);
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files); });
  }

  /* ---------------- preview ---------------- */
  function escP(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]; }); }
  function richCap(t) { return escP(t).replace(/(^|\s)([#@][^\s#@<]+)/g, '$1<span class="tag">$2</span>').replace(/\n/g, '<br>'); }
  function renderPreview(p) {
    var c = S.client, handle = String(c.slug || c.name).toLowerCase().replace(/[^a-z0-9]+/g, ''), ini = esc(c.name.replace(/^the\s+/i, '').charAt(0).toUpperCase());
    var plats = p.platforms.length ? p.platforms : ['instagram'], pv = plats.indexOf(p._pv) >= 0 ? p._pv : plats[0];
    var vertical = ['reel', 'story', 'video', 'live'].indexOf(p.post_type) >= 0 || pv === 'tiktok';
    var media = (p.media || []).filter(function (m) { return mediaUrl(m) && /^(image|video)\//.test(m.type); }), first = media[0];
    var mediaEl = first ? (/^video\//.test(first.type) ? '<video src="' + esc(mediaUrl(first)) + '" muted autoplay loop playsinline></video>' : '<img src="' + esc(mediaUrl(first)) + '" alt="">')
      : '<div class="ph"><b>' + esc(p.title || TYPES[p.post_type]) + '</b><small>No photo or video added yet</small></div>';
    var full = (p.caption || '') + (p.hashtags ? '\n\n' + p.hashtags : ''), lim = vertical ? 80 : 125, more = full.length > lim && !p._pvmore;
    var capHtml = full ? richCap(more ? full.slice(0, lim).replace(/\s+\S*$/, '') : full) + (more ? '… <button type="button" class="more" data-pvmore>more</button>' : '') : '<span class="none">No caption yet</span>';
    var tabs = plats.length > 1 ? '<div class="cc-chips cc-pvtabs">' + plats.map(function (k) { return '<button type="button" class="cc-chip xs' + (k === pv ? ' on' : '') + '" data-pv="' + k + '">' + plat(k) + PLATFORMS[k].n + '</button>'; }).join('') + '</div>' : '';
    var when = fmtDay(p.post_date, { weekday: 'short', day: 'numeric', month: 'short' }) + (p.post_time ? ' · ' + fmtTime(p.post_time) : '');
    var html;
    if (vertical) {
      html = '<div class="cc-pv vert' + (p.post_type === 'story' ? ' story' : '') + '" data-p="' + pv + '"><div class="scr">' + mediaEl +
        (p.post_type === 'story' ? '<div class="bars"><i></i><i></i><i></i></div>' : '') +
        '<div class="ov"><div class="u"><i>' + ini + '</i><b>' + esc(handle) + '</b>' + (p.post_type === 'story' ? '<small>' + esc(p.post_time ? fmtTime(p.post_time) : 'now') + '</small>' : '<span class="fl">Follow</span>') + '</div>' +
        (p.post_type === 'story' ? '' : '<p>' + capHtml + '</p><div class="au">' + ICON.music + 'Original audio</div>') + '</div>' +
        (p.post_type === 'story' ? '<div class="reply">Send message</div>' : '<div class="side">' + ICON.heart + ICON.bubble + ICON.send + '</div>') + '</div></div>';
    } else if (pv === 'facebook') {
      html = '<div class="cc-pv fb"><div class="hd"><i>' + ini + '</i><div><b>' + esc(c.name) + '</b><small>' + esc(when) + ' · 🌐</small></div></div><p class="cap">' + capHtml + '</p>' +
        '<div class="md' + (media.length > 1 ? ' multi' : '') + '">' + mediaEl + (media.length > 1 ? '<span class="cnt">+' + (media.length - 1) + '</span>' : '') + '</div><div class="acts"><span>👍 Like</span><span>💬 Comment</span><span>↗ Share</span></div></div>';
    } else {
      html = '<div class="cc-pv ig"><div class="hd"><i>' + ini + '</i><b>' + esc(handle) + '</b><span class="dots">•••</span></div><div class="md">' + mediaEl +
        (media.length > 1 ? '<span class="cnt">1/' + media.length + '</span>' : '') + '</div>' +
        '<div class="acts">' + ICON.heart + ICON.bubble + ICON.send + '<span class="grow"></span>' + ICON.save + '</div>' +
        (media.length > 1 ? '<div class="pg">' + media.slice(0, 6).map(function (m, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '') +
        '<p class="cap"><b>' + esc(handle) + '</b> ' + capHtml + '</p><small class="when">' + esc(when) + '</small></div>';
    }
    return '<div class="cc-pvwrap">' + tabs + html + '<p class="cc-note" style="text-align:center;margin:0">A preview to get a feel for the post. Each app crops a little differently.</p></div>';
  }

  function mark() { if (S.open) S.open._dirty = true; }
  function drawerInput(e) {
    var t = e.target, p = S.open; if (!p || !t.name) return;
    if (t.name === 'comment' || t.name === 'newlink') return;
    if (t.dataset.files !== undefined) return;
    if (t.name === 'post_time') { p.post_time = t.value ? t.value + ':00' : null; $$('[data-time]').forEach(function (b) { b.classList.toggle('on', !!b.dataset.time && b.dataset.time === t.value); }); }
    else p[t.name] = t.value;
    mark();
    if (t.name === 'title') $('.cc-dh h2').textContent = t.value || (p._new ? 'New post' : TYPES[p.post_type]);
    if (t.name === 'caption' || t.name === 'hashtags') $('.cc-counts').innerHTML = counts(p);
  }
  async function drawerClick(e) {
    var p = S.open, b = e.target.closest('button,input[type=file]'); if (!p) return;
    if (e.target.matches('[data-files]')) { e.target.onchange = function () { uploadFiles(e.target.files); e.target.value = ''; }; return; }
    if (!b) return;
    var ds = b.dataset;
    if (ds.x !== undefined) { closeDrawer(); return; }
    if (ds.save !== undefined) { save(); return; }
    if (ds.tab) { if (p._tab !== ds.tab) { p._tab = ds.tab; SND('tap'); renderDrawerBody(); var db = $('.cc-db'); if (db && !REDUCED) { db.classList.remove('cc-fade'); void db.offsetWidth; db.classList.add('cc-fade'); } } return; }
    if (ds.pv) { p._pv = ds.pv; SND('tap'); renderDrawerBody(); return; }
    if (ds.pvmore !== undefined) { p._pvmore = true; renderDrawerBody(); return; }
    if (ds.plat) { var i = p.platforms.indexOf(ds.plat); if (i < 0) p.platforms.push(ds.plat); else p.platforms.splice(i, 1); mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.moreplats !== undefined) { p._allPlats = true; SND('tap'); renderDrawerBody(); return; }
    if (ds.type) { p.post_type = ds.type; mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.person) { p.assignee = ds.person; p.poster = ds.side === 'client' ? 'client' : 'funnal'; mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.time !== undefined) { p.post_time = ds.time ? ds.time + ':00' : null; mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.status) { p.status = ds.status; if (ds.status === 'approved' && !p.approved_at) { p.approved_at = new Date().toISOString(); p.approved_by = myName(); } mark(); SND(ds.status === 'approved' || ds.status === 'posted' ? 'toggle' : 'tap'); renderDrawerBody(); return; }
    if (ds.copy) { var txt = ds.copy === 'all' ? (p.caption + (p.hashtags ? '\n\n' + p.hashtags : '')) : p.caption; copy(txt); return; }
    if (ds.lasttags !== undefined) { p.hashtags = lastTags(p); mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.addlink !== undefined) { var inp = $('[name="newlink"]'), v = inp.value.trim(); if (!v) return; if (!/^https?:\/\//i.test(v)) v = 'https://' + v; p.links.push(v); mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.rmlink) { p.links.splice(+ds.rmlink, 1); mark(); SND('tap'); renderDrawerBody(); return; }
    if (ds.rmmedia) { var m = p.media.splice(+ds.rmmedia, 1)[0]; mark(); SND('del'); renderDrawerBody(); if (m && m.path && !p._new) { p._removed = (p._removed || []).concat(m.path); } return; }
    if (ds.approve !== undefined) { p.status = 'approved'; p.approved_at = new Date().toISOString(); p.approved_by = myName(); confetti(b); buzz(18); await save('Approved. Thank you!', 'approve'); return; }
    if (ds.changes !== undefined) { var cm = $('[name="comment"]'); cm.focus(); cm.placeholder = 'What would you like changed?'; cm.classList.add('cc-glow'); p.status = 'draft'; mark(); SND('tap'); toast('Add a comment saying what to change, then press Send'); return; }
    if (ds.comment !== undefined) { sendComment(); return; }
    if (ds.delcomment) { try { await api.deleteComment(ds.delcomment); SND('del'); loadComments(); } catch (x) { fail(x); } return; }
    if (ds.del !== undefined) { delPost(p); return; }
    if (ds.dup !== undefined) {
      var copyP = Object.assign({}, strip(p), { id: uuid(), post_date: iso(addDays(parse(p.post_date), 7)), status: p.status === 'posted' ? 'draft' : p.status, approved_at: null, approved_by: null, media: [], title: p.title ? p.title + ' (copy)' : '' });
      try { S.mine[copyP.id] = Date.now(); var saved = await api.savePost(copyP); S.posts.push(saved); S.flash = saved.id; renderMain(); S.open._dirty = false; openPost(saved); SND('drop'); toast('Duplicated to the week after. Change the date or details.', { kind: 'ok' }); } catch (x) { fail(x); }
      return;
    }
  }
  async function delPost(p) {
    var snap = Object.assign({}, S.posts.find(function (x) { return x.id === p.id; }) || strip(p));
    S.open._dirty = false; closeDrawer();
    S.posts = S.posts.filter(function (x) { return x.id !== p.id; }); S.mine[p.id] = Date.now(); renderMain(); SND('del'); buzz(10);
    try { await api.deletePost(p.id); cacheData(); } catch (x) { S.posts.push(snap); renderMain(); fail(x); return; }
    var undone = false, files = snap.media || [];
    var timer = setTimeout(function () { if (!undone) files.forEach(function (m) { if (m.path) api.removeFile(m.path).catch(function () {}); }); }, 7000);
    toast('Post deleted', { action: 'Undo', fn: async function () {
      undone = true; clearTimeout(timer);
      try { S.mine[snap.id] = Date.now(); var r = await api.savePost(strip(snap)); S.posts.push(r); S.flash = r.id; renderMain(); cacheData(); SND('drop'); toast('Post restored', { kind: 'ok' }); } catch (e) { fail(e); }
    } });
  }
  function copy(t) {
    if (!t) { toast('Nothing to copy yet'); return; }
    var done = function () { SND('tap'); toast('Copied', { kind: 'ok' }); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(); }); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Could not copy'); } a.remove(); }
  }
  async function uploadFiles(list) {
    var p = S.open; if (!p) return;
    var files = Array.prototype.slice.call(list).filter(function (f) { return /^(image|video)\//.test(f.type); });
    if (!files.length) { toast('Please choose images or videos'); return; }
    var big = files.find(function (f) { return f.size > 100 * 1024 * 1024; }); if (big) { toast(big.name + ' is over 100 MB. Please share it as a Drive link instead.', { kind: 'err' }); return; }
    S.uploading = files.map(function (f) { return f.name; }); renderDrawerBody();
    await Promise.all(files.map(async function (f) {
      try { var m = await api.upload(S.client.id, p.id, f); p.media.push(m); mark(); } catch (e) { fail(e); }
      S.uploading.splice(S.uploading.indexOf(f.name), 1);
    }));
    await loadUrls([p]); if (S.open === p) renderDrawerBody(); SND('drop'); toast('Uploaded. Remember to save.', { kind: 'ok' });
  }
  // Optimistic: the calendar updates straight away; if the save fails, it rolls back and reopens the editor.
  async function save(msg, sound) {
    var p = S.open; if (!p) return;
    if (!p.post_date) { toast('Please choose a date'); shake($('.cc-drawer')); return; }
    var row = strip(p), isNew = p._new, i = S.posts.findIndex(function (x) { return x.id === row.id; }), before = i >= 0 ? S.posts[i] : null;
    var wasStatus = before ? before.status : null, local = Object.assign({}, before || {}, row);
    if (i < 0) S.posts.push(local); else S.posts[i] = local;
    S.mine[row.id] = Date.now(); S.flash = row.id;
    var removed = p._removed || [], draft = p;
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
      removed.forEach(function (path) { api.removeFile(path).catch(function () {}); });
      cacheData(); S.sig = signature();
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
      if (p.status === 'draft' && !isAdmin()) toast('Thanks, ' + funnalPeople()[0] + ' will update the post', { kind: 'ok' });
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
    modal('<div class="cc-inline"><h2>How it works</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' +
      '<p>We plan roughly a month ahead. Posts start as <b>Placeholders</b>, and we add the detail closer to the time.</p>' +
      '<div class="cc-chips">' + Object.keys(STATUS).map(function (s) { return stPill(s); }).join('') + '</div>' +
      '<p><b>Adding a post:</b> tap a day, or use Add post. Choose the platforms, the type of post, and who’s posting it.</p>' +
      '<p><b>Reviewing:</b> when a post is Ready for review, open it, check the Preview, then tap Approve or ask for changes in the comments.</p>' +
      '<p><b>Moving a post:</b> on a computer, drag it to another day. On a phone, open it and change the date. Swipe left or right to change month.</p>' +
      '<p><b>Key dates</b> such as Mother’s Day are shown for you, and you can add your own, like markets or launches.</p>' +
      '<p><b>Your team:</b> everyone on your team can log in and edit the same calendar. Comments show who said what.</p>' +
      '<p class="cc-note">Shortcuts on a computer: N for a new post, T for today, / to search, and the arrow keys to change month. Sounds can be turned off from the menu.</p>');
  }
  async function clientsPanel() {
    var members = await api.members().catch(function () { return []; });
    function body() {
      return '<div class="cc-inline"><h2>Clients, links and logins</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' +
        '<p class="cc-note" style="margin:0">Everyone uses the same page and only sees the calendars they’re added to. Each client’s link shows their name on the login screen and opens their calendar.</p>' +
        S.clients.map(function (c) {
          var ms = members.filter(function (m) { return m.client_id === c.id; });
          return '<div class="cc-cl" style="--acc:' + esc(c.accent || 'var(--c-rose)') + '"><div class="cc-inline"><b style="color:var(--c-ink)">' + esc(c.name) + '</b><button class="cc-link" data-editc="' + c.id + '">Edit</button></div>' +
            '<div class="cc-note" style="margin:4px 0 8px">' + esc(c.posts_per_block) + ' posts every ' + esc(c.block_days) + ' days' + (c.block_start ? ', from ' + esc(fmtDay(c.block_start, { day: 'numeric', month: 'short', year: 'numeric' })) : '') + ' · ' + (c.platforms || []).map(function (p) { return PLATFORMS[p] ? PLATFORMS[p].n : p; }).join(', ') + '</div>' +
            (c.slug ? '<div class="cc-mrow">' + ICON.link + '<span class="grow">' + esc(clientLink(c).replace(/^https?:\/\//, '')) + '</span><button class="cc-link" data-copylink="' + c.id + '">Copy link</button></div>' : '<div class="cc-mrow"><span class="grow cc-note">No link yet. Edit the client to add one.</span></div>') +
            ms.map(function (m) { return '<div class="cc-mrow" style="margin-top:6px"><span class="ini">' + esc((m.name || m.email).charAt(0).toUpperCase()) + '</span><span class="grow">' + esc(m.name || '') + ' · ' + esc(m.email) + '</span><button class="cc-link" data-rmm="' + esc(m.email) + '">Remove</button></div>'; }).join('') +
            '<div class="cc-send" style="margin-top:8px"><input class="cc-in" placeholder="Name" data-mname="' + c.id + '" style="max-width:140px"><input class="cc-in" placeholder="Email" type="email" data-memail="' + c.id + '"><button class="cc-btn ghost" data-addm="' + c.id + '">Add</button></div></div>';
        }).join('') +
        '<button class="cc-btn ghost" data-newc>' + ICON.plus + 'New client</button>' +
        '<p class="cc-note">Adding someone here gives their login access to that calendar. Then create their login in Supabase (Authentication, then Add user) and send them their password safely.</p>';
    }
    var m = modal(body());
    m.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      try {
        if (b.dataset.copylink) { copy(clientLink(S.clients.find(function (c) { return c.id === b.dataset.copylink; }))); return; }
        if (b.dataset.addm) { var id = b.dataset.addm, em = $('[data-memail="' + id + '"]', m).value.trim().toLowerCase(), nm = $('[data-mname="' + id + '"]', m).value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { shake(m); return; } await api.saveMember({ email: em, name: nm || null, role: 'client', client_id: id }); members = await api.members(); S.team = members; m.innerHTML = body(); SND('save'); toast('Added. Now create their login in Supabase.', { kind: 'ok' }); }
        if (b.dataset.rmm) { if (!confirm('Remove ' + b.dataset.rmm + ' from this calendar?')) return; await api.deleteMember(b.dataset.rmm); members = await api.members(); S.team = members; m.innerHTML = body(); SND('del'); }
        if (b.dataset.editc || b.dataset.newc !== undefined) editClient(b.dataset.editc);
      } catch (x) { fail(x); }
    });
  }
  function slugify(s) { return String(s || '').toLowerCase().replace(/^the\s+/, '').replace(/\b(company|co|ltd|limited)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  function editClient(id) {
    var c = S.clients.find(function (x) { return x.id === id; }) || { name: '', slug: '', accent: '#C7B1B1', contact_name: '', team_name: funnalPeople().join(', ') || 'Sam', platforms: ['instagram', 'facebook'], posts_per_block: 12, block_days: 28, block_start: null };
    var plats = c.platforms.slice(), slugTouched = !!c.slug;
    var m = modal('<h2>' + (id ? 'Edit client' : 'New client') + '</h2>' +
      '<label class="cc-field"><span>Business name</span><input class="cc-in" name="name" value="' + esc(c.name) + '"></label>' +
      '<div class="cc-2"><label class="cc-field"><span>Link name</span><input class="cc-in" name="slug" value="' + esc(c.slug || '') + '" placeholder="wildflowers" pattern="[a-z0-9-]+"></label>' +
      '<label class="cc-field"><span>Accent colour</span><input class="cc-in cc-color" type="color" name="accent" value="' + esc(c.accent || '#C7B1B1') + '"></label></div>' +
      '<p class="cc-note cc-linkprev" style="margin:-6px 0 0"></p>' +
      '<div class="cc-2"><label class="cc-field"><span>Client’s first name</span><input class="cc-in" name="contact_name" value="' + esc(c.contact_name || '') + '"></label><label class="cc-field"><span>Funnal team (comma separated)</span><input class="cc-in" name="team_name" value="' + esc(c.team_name || 'Sam') + '"></label></div>' +
      '<div class="cc-field"><span>Platforms</span><div class="cc-chips">' + Object.keys(PLATFORMS).map(function (k) { return '<button class="cc-chip' + (plats.indexOf(k) >= 0 ? ' on' : '') + '" data-p="' + k + '">' + PLATFORMS[k].n + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-2"><label class="cc-field"><span>Posts per block</span><input class="cc-in" type="number" min="1" name="posts_per_block" value="' + c.posts_per_block + '"></label><label class="cc-field"><span>First block starts</span><input class="cc-in" type="date" name="block_start" value="' + (c.block_start || '') + '"></label></div>' +
      '<div class="cc-mfoot"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Save</button></div>',
      async function (mm) {
        var o = { name: $('[name="name"]', mm).value.trim(), slug: slugify($('[name="slug"]', mm).value) || null, accent: $('[name="accent"]', mm).value || null, contact_name: $('[name="contact_name"]', mm).value.trim() || null, team_name: $('[name="team_name"]', mm).value.trim() || 'Sam', platforms: plats, posts_per_block: +$('[name="posts_per_block"]', mm).value || 12, block_days: c.block_days || 28, block_start: $('[name="block_start"]', mm).value || null };
        if (!o.name) { toast('Please add a name'); shake(mm); return false; }
        if (o.slug && S.clients.some(function (x) { return x.id !== id && x.slug === o.slug; })) { toast('That link name is already used'); shake(mm); return false; }
        if (id) o.id = id;
        try { var saved = await api.saveClient(o); var i = S.clients.findIndex(function (x) { return x.id === saved.id; }); if (i < 0) S.clients.push(saved); else S.clients[i] = saved; if (S.client && S.client.id === saved.id) S.client = saved; if (!S.client) S.client = saved; cacheSet({ clients: S.clients }); applyBrand(); renderShell(); subscribe(); load('in'); SND('save'); toast('Saved', { kind: 'ok' }); } catch (e) { fail(e); return false; }
      });
    var nameIn = $('[name="name"]', m), slugIn = $('[name="slug"]', m), prev = $('.cc-linkprev', m);
    function upd() { var s = slugify(slugIn.value); prev.textContent = s ? 'Their link: ' + clientLink({ slug: s }).replace(/^https?:\/\//, '') : ''; }
    nameIn.addEventListener('input', function () { if (!slugTouched) { slugIn.value = slugify(nameIn.value); upd(); } });
    slugIn.addEventListener('input', function () { slugTouched = true; upd(); }); upd();
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; var k = b.dataset.p, i = plats.indexOf(k); if (i < 0) plats.push(k); else plats.splice(i, 1); b.classList.toggle('on'); SND('tap'); });
  }

  /* ---------------- keyboard + lifecycle ---------------- */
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
