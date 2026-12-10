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
    img: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>'
  };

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
      clients: [{ id: cid, name: 'The Wildflowers Company', contact_name: 'Amy', team_name: 'Sam', platforms: ['instagram', 'facebook', 'tiktok'], posts_per_block: 12, block_days: 28, block_start: iso(addDays(today, -6)) },
        { id: 'c2', name: 'Occurelle', contact_name: 'Rosie', team_name: 'Sam', platforms: ['instagram'], posts_per_block: 12, block_days: 28, block_start: null }],
      members: [{ email: 'sam@funnal.co.uk', role: 'admin', name: 'Sam', client_id: null }, { email: 'info@thewildflowers.co', role: 'client', name: 'Amy', client_id: cid }],
      posts: [], comments: [], dates: [{ id: 'd1', client_id: cid, date: iso(addDays(today, 9)), label: 'Winter market stall' }]
    };
    var seed = [[-5, '10:00', ['instagram', 'facebook'], 'carousel', 'funnal', 'posted', 'Meet the maker: Amy’s story'], [-2, '18:30', ['tiktok', 'instagram'], 'reel', 'funnal', 'posted', 'Behind the scenes: wrapping bouquets'], [0, '12:00', ['instagram'], 'story', 'client', 'scheduled', 'Market day countdown'], [1, '09:30', ['instagram', 'facebook'], 'post', 'funnal', 'approved', 'Winter wreath workshop'], [3, '19:00', ['tiktok'], 'reel', 'funnal', 'review', 'Dried flower trend', 'Ready for Amy to check.'], [3, null, ['instagram'], 'story', 'client', 'draft', 'Customer photo share'], [5, '10:00', ['instagram', 'facebook', 'tiktok'], 'carousel', 'funnal', 'idea', 'Gift guide: under £30'], [8, null, ['instagram'], 'post', 'funnal', 'idea', 'Seasonal favourites'], [10, '17:00', ['tiktok', 'instagram'], 'reel', 'client', 'idea', 'Time-lapse of a big arrangement'], [12, null, ['facebook'], 'post', 'funnal', 'idea', 'Christmas order deadline']];
    seed.forEach(function (s, i) { db.posts.push({ id: 'p' + i, client_id: cid, post_date: iso(addDays(today, s[0])), post_time: s[1] ? s[1] + ':00' : null, platforms: s[2], post_type: s[3], poster: s[4], status: s[5], title: s[6], caption: i === 4 ? 'Dried flowers are having a moment 🌾 Here’s how we style them for winter.' : '', hashtags: i === 4 ? '#driedflowers #florist #holmfirth' : '', notes: s[7] || '', links: [], media: [], approved_by: null, approved_at: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }); });
    db.comments.push({ id: 'm1', post_id: 'p4', client_id: cid, author_email: 'sam@funnal.co.uk', author_name: 'Sam', body: 'First draft is in. Let me know if you’d like a different hook.', created_at: new Date().toISOString() });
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
    me: null, member: null, clients: [], client: null, posts: [], dates: [], urls: {},
    view: (function () { try { return localStorage.getItem('cc-view') || (innerWidth < 760 ? 'list' : 'month'); } catch (e) { return 'month'; } })(),
    cursor: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    sel: todayIso(), filters: { platforms: [], poster: '', status: [], keyDates: true }, showFilters: false,
    open: null
  };
  function isAdmin() { return S.member && S.member.role === 'admin'; }
  function myName() { return (S.member && S.member.name) || (S.me && S.me.email.split('@')[0]); }
  function posterName(p) { var c = S.client || {}; return p === 'client' ? (c.contact_name || 'Client') : (c.team_name || 'Funnal'); }
  function phone() { return innerWidth < 760; }

  /* ---------------- toast ---------------- */
  var tt;
  function toast(msg) {
    var t = $('.cc-toast'); if (!t) { t = document.createElement('div'); t.className = 'cc-toast'; t.setAttribute('role', 'status'); root.appendChild(t); }
    t.textContent = msg; requestAnimationFrame(function () { t.classList.add('in'); });
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('in'); }, 2600);
  }
  function fail(e) { console.warn('[cc]', e); toast((e && e.message) ? e.message : 'Something went wrong. Please try again.'); }

  /* ---------------- login ---------------- */
  function renderLogin(msg) {
    root.innerHTML = '<div class="cc-login"><form class="cc-login-c" novalidate>' +
      '<p class="cc-lbl">Funnal</p><h1>Content <em>Calendar</em></h1>' +
      '<p>Log in to plan, review and approve your posts.</p>' +
      '<label class="cc-field"><span>Email</span><input class="cc-in" name="email" type="email" autocomplete="username" required></label>' +
      '<label class="cc-field"><span>Password</span><input class="cc-in" name="pw" type="password" autocomplete="current-password" required></label>' +
      '<div class="cc-err" role="alert">' + esc(msg || '') + '</div>' +
      '<button class="cc-btn" type="submit">Log in</button>' +
      '<p class="cc-note">New here, or forgotten your password? Message Sam on WhatsApp and he’ll set you up.</p>' +
      '</form></div>';
    var f = $('form');
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('button', f), err = $('.cc-err', f);
      btn.disabled = true; err.textContent = '';
      try { var u = await api.signIn(f.email.value.trim(), f.pw.value); S.me = u; await start(); }
      catch (x) { err.textContent = /invalid/i.test(x.message || '') ? 'That email and password don’t match. Please try again.' : (x.message || 'Could not log in.'); btn.disabled = false; }
    });
    setTimeout(function () { try { f.email.focus(); } catch (e) {} }, 50);
  }

  /* ---------------- data ---------------- */
  function range() {
    var first = new Date(S.cursor), start = addDays(first, -((first.getDay() + 6) % 7));
    var last = new Date(first.getFullYear(), first.getMonth() + 1, 0), end = addDays(last, (7 - last.getDay()) % 7);
    return { first: first, start: start, end: end };
  }
  async function load() {
    if (!S.client) return;
    var r = range();
    try {
      var res = await Promise.all([api.posts(S.client.id, iso(addDays(r.start, -35)), iso(addDays(r.end, 35))), api.dates(S.client.id)]);
      S.posts = res[0]; S.dates = res[1];
      await loadUrls(S.posts);
    } catch (e) { fail(e); }
    renderMain();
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
    if (f.poster && p.poster !== f.poster) return false;
    if (f.status.length && f.status.indexOf(p.status) < 0) return false;
    return true;
  }
  function postsOn(d) { return S.posts.filter(function (p) { return p.post_date === d && visible(p); }); }
  function datesOn(d) {
    var out = [];
    if (S.filters.keyDates) { var k = keyDates(+d.slice(0, 4))[d]; if (k) out.push({ label: k }); }
    S.dates.forEach(function (x) { if (x.date === d) out.push({ label: x.label, id: x.id, own: true }); });
    return out;
  }

  /* ---------------- shell ---------------- */
  async function start() {
    var u = S.me;
    S.member = await api.me(u.email.toLowerCase());
    if (!S.member) { await api.signOut(); renderLogin('Your login isn’t linked to a calendar yet. Please message Sam.'); return; }
    S.clients = await api.clients();
    var saved; try { saved = localStorage.getItem('cc-client'); } catch (e) {}
    S.client = S.clients.find(function (c) { return c.id === saved; }) || S.clients.find(function (c) { return c.id === S.member.client_id; }) || S.clients[0] || null;
    renderShell();
    if (S.client) { subscribe(); await load(); }
  }
  function subscribe() {
    api.subscribe(S.client.id, async function (kind, e) {
      if (kind === 'posts') {
        var n = e.new, o = e.old;
        if (e.eventType === 'DELETE') S.posts = S.posts.filter(function (p) { return p.id !== o.id; });
        else { var i = S.posts.findIndex(function (p) { return p.id === n.id; }); if (i < 0) S.posts.push(n); else S.posts[i] = n; await loadUrls([n]); }
        renderMain();
        if (S.open && S.open.id === (n || o).id && !S.open._dirty && e.eventType !== 'DELETE') { S.open = Object.assign({}, n); renderDrawerBody(); }
      } else if (kind === 'dates') { S.dates = await api.dates(S.client.id); renderMain(); }
      else if (kind === 'comments' && S.open && e.new && e.new.post_id === S.open.id) loadComments();
      pulse();
    });
  }
  function pulse() { var s = $('.cc-sync'); if (s) { s.innerHTML = '<i></i>Updated just now'; } }

  function renderShell() {
    var multi = S.clients.length > 1;
    root.innerHTML =
      '<header class="cc-top"><div class="cc-title"><small>Content Calendar</small><h1>' +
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
      '<div class="cc-seg" role="tablist"><button data-v="month" role="tab">Month</button><button data-v="list" role="tab">List</button></div>' +
      '<button class="cc-chip" data-a="filters" aria-expanded="false">' + ICON.filter + 'Filter<span class="fc"></span></button>' +
      '<button class="cc-btn cc-addbtn" data-a="add">' + ICON.plus + 'Add post</button>' +
      '</div><div class="cc-filters cc-hide"></div><div class="cc-prog"></div><div class="cc-main"></div>';
    var sel = $('.cc-client-sel');
    if (sel) sel.addEventListener('change', async function () { S.client = S.clients.find(function (c) { return c.id === sel.value; }); try { localStorage.setItem('cc-client', S.client.id); } catch (e) {} subscribe(); await load(); });
    $('.cc-bar').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v) { S.view = b.dataset.v; try { localStorage.setItem('cc-view', S.view); } catch (x) {} renderMain(); return; }
      var a = b.dataset.a;
      if (a === 'prev' || a === 'next') { S.cursor = new Date(S.cursor.getFullYear(), S.cursor.getMonth() + (a === 'next' ? 1 : -1), 1); load(); }
      if (a === 'today') { var t = new Date(); S.cursor = new Date(t.getFullYear(), t.getMonth(), 1); S.sel = todayIso(); load(); }
      if (a === 'filters') { S.showFilters = !S.showFilters; renderFilters(); }
      if (a === 'add') openPost(null, phone() ? S.sel : (S.sel || todayIso()));
    });
    $('.cc-av').addEventListener('click', toggleMenu);
    renderFilters();
    if (!S.client) $('.cc-main').innerHTML = '<div class="cc-empty"><b>No calendar yet</b>' + (isAdmin() ? 'Add your first client from the menu.' : 'Sam is setting it up.') + '</div>';
  }

  function toggleMenu(e) {
    if (e) e.stopPropagation();
    var host = $('.cc-me'), m = $('.cc-menu', host);
    if (m) { m.remove(); $('.cc-av').setAttribute('aria-expanded', 'false'); return; }
    m = document.createElement('div'); m.className = 'cc-menu'; m.setAttribute('role', 'menu');
    m.innerHTML = '<div class="who"><b>' + esc(myName()) + '</b><br>' + esc(S.me.email) + '</div>' +
      (isAdmin() ? '<button data-m="clients">Clients and logins</button>' : '') +
      '<button data-m="pw">Change password</button><button data-m="help">How it works</button><button data-m="out">Log out</button>';
    host.appendChild(m); $('.cc-av').setAttribute('aria-expanded', 'true');
    m.addEventListener('click', async function (ev) {
      var b = ev.target.closest('button'); if (!b) return; m.remove();
      if (b.dataset.m === 'out') { await api.signOut(); S.member = null; renderLogin(); }
      if (b.dataset.m === 'pw') changePassword();
      if (b.dataset.m === 'help') help();
      if (b.dataset.m === 'clients') clientsPanel();
    });
    setTimeout(function () { document.addEventListener('click', function off(ev) { if (!ev.target.closest('.cc-menu')) { var mm = $('.cc-menu'); if (mm) mm.remove(); } document.removeEventListener('click', off); }); }, 0);
  }

  /* ---------------- filters + progress ---------------- */
  function renderFilters() {
    var box = $('.cc-filters'), btn = $('[data-a="filters"]'), f = S.filters, c = S.client || { platforms: [] };
    var n = f.platforms.length + f.status.length + (f.poster ? 1 : 0);
    $('.fc', btn).textContent = n ? ' · ' + n : '';
    btn.classList.toggle('on', S.showFilters || n > 0); btn.setAttribute('aria-expanded', S.showFilters);
    box.classList.toggle('cc-hide', !S.showFilters);
    if (!S.showFilters) return;
    var plats = Object.keys(PLATFORMS).filter(function (p) { return c.platforms.indexOf(p) >= 0 || S.posts.some(function (x) { return x.platforms.indexOf(p) >= 0; }); });
    box.innerHTML =
      '<div><span class="cc-lbl">Platform</span><div class="cc-chips">' + plats.map(function (p) { return '<button class="cc-chip' + (f.platforms.indexOf(p) >= 0 ? ' on' : '') + '" data-f="platforms" data-v="' + p + '">' + esc(PLATFORMS[p].n) + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="cc-lbl">Who posts</span><div class="cc-chips">' + ['funnal', 'client'].map(function (p) { return '<button class="cc-chip' + (f.poster === p ? ' on' : '') + '" data-f="poster" data-v="' + p + '">' + esc(posterName(p)) + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="cc-lbl">Status</span><div class="cc-chips">' + Object.keys(STATUS).map(function (s) { return '<button class="cc-chip' + (f.status.indexOf(s) >= 0 ? ' on' : '') + '" data-f="status" data-v="' + s + '"><span class="dot" style="color:var(--s-' + s + ')"></span>' + STATUS[s].n + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="cc-lbl">Show</span><div class="cc-chips"><button class="cc-chip' + (f.keyDates ? ' on' : '') + '" data-f="keyDates">Key dates</button>' + (n ? '<button class="cc-chip" data-f="clear">Clear filters</button>' : '') + '</div></div>';
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.dataset.f, v = b.dataset.v;
      if (k === 'platforms' || k === 'status') { var a = f[k], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); }
      if (k === 'poster') f.poster = f.poster === v ? '' : v;
      if (k === 'keyDates') f.keyDates = !f.keyDates;
      if (k === 'clear') { f.platforms = []; f.status = []; f.poster = ''; }
      renderFilters(); renderMain();
    };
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
    var pct = Math.min(100, Math.round(inBlock.length / per * 100));
    var review = S.posts.filter(function (p) { return p.status === 'review'; }).length;
    el.innerHTML = '<div><b>' + label + '</b> · ' + fmtDay(a, { day: 'numeric', month: 'short' }) + ' to ' + fmtDay(b, { day: 'numeric', month: 'short' }) + '<br><span>' + inBlock.length + ' of ' + per + ' posts planned</span></div>' +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + per + '" aria-valuenow="' + inBlock.length + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="cc-legend">' + Object.keys(STATUS).filter(function (s) { return counts[s]; }).map(function (s) { return '<span><i style="background:var(--s-' + s + ')"></i>' + counts[s] + ' ' + STATUS[s].n.toLowerCase() + '</span>'; }).join('') + '</div>' +
      (review ? '<button class="cc-btn sm" data-a="review">' + review + ' to review</button>' : '');
    var rb = $('[data-a="review"]', el);
    if (rb) rb.onclick = function () { S.filters.status = ['review']; S.view = 'list'; renderFilters(); var first = S.posts.find(function (p) { return p.status === 'review'; }); if (first) { var d = parse(first.post_date); S.cursor = new Date(d.getFullYear(), d.getMonth(), 1); } renderMain(); };
  }

  /* ---------------- main views ---------------- */
  function renderMain() {
    if (!S.client) return;
    $('.cc-month').textContent = MONTHS[S.cursor.getMonth()] + ' ' + S.cursor.getFullYear();
    $$('.cc-seg button').forEach(function (b) { var on = b.dataset.v === S.view; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    renderProgress();
    if (S.view === 'list') renderList(); else renderMonth();
  }

  function chip(p) {
    var t = p.post_time ? fmtTime(p.post_time) : '';
    return '<button class="cc-post ' + p.status + '" style="--st:var(--s-' + p.status + ')" data-id="' + p.id + '" draggable="true" title="' + esc(p.title || TYPES[p.post_type]) + ' · ' + esc(STATUS[p.status].n) + '">' +
      '<span class="t">' + esc(p.title || TYPES[p.post_type]) + '</span>' +
      '<span class="m"><span class="plats">' + p.platforms.map(plat).join('') + '</span>' + esc(TYPES[p.post_type]) + (t ? ' · ' + t : '') + ' · ' + esc(posterName(p.poster)) + '</span></button>';
  }

  function renderMonth() {
    var r = range(), html = '<div class="cc-grid" role="grid">' + DOW.map(function (d) { return '<div class="cc-dow" role="columnheader">' + d + '</div>'; }).join('');
    var tday = todayIso(), m = S.cursor.getMonth();
    for (var d = new Date(r.start); d <= r.end; d = addDays(d, 1)) {
      var k = iso(d), ps = postsOn(k), kd = datesOn(k), max = 3;
      html += '<div class="cc-day' + (d.getMonth() !== m ? ' out' : '') + (k === tday ? ' today' : '') + (k === S.sel ? ' sel' : '') + (kd.length ? ' kd' : '') + '" data-d="' + k + '" role="gridcell" tabindex="-1" aria-label="' + esc(fmtDay(k)) + (ps.length ? ', ' + ps.length + ' posts' : '') + '">' +
        '<div class="hd"><span class="n">' + d.getDate() + '</span><button class="add" data-add="' + k + '" aria-label="Add a post on ' + esc(fmtDay(k)) + '">' + ICON.plus + '</button></div>' +
        kd.map(function (x) { return '<div class="cc-kd' + (x.own ? ' own' : '') + '" title="' + esc(x.label) + '">' + ICON.flag + '<span>' + esc(x.label) + '</span>' + (x.own ? '<button class="x" data-deldate="' + x.id + '" aria-label="Remove key date">×</button>' : '') + '</div>'; }).join('') +
        ps.slice(0, max).map(chip).join('') +
        (ps.length > max ? '<button class="cc-more" data-more="' + k + '">+' + (ps.length - max) + ' more</button>' : '') +
        '<div class="cc-dots">' + ps.slice(0, 4).map(function (p) { return '<i style="--st:var(--s-' + p.status + ')"></i>'; }).join('') + '</div>' +
        '</div>';
    }
    html += '</div>';
    if (phone()) html += '<div class="cc-daypanel">' + dayList(S.sel, true) + '</div>';
    var main = $('.cc-main'); main.innerHTML = html;
    bindMonth(main);
  }

  function card(p) {
    var th = (p.media || []).find(function (x) { return /^image\//.test(x.type) && mediaUrl(x); });
    return '<button class="cc-card ' + p.status + '" style="--st:var(--s-' + p.status + ')" data-id="' + p.id + '">' +
      '<span class="time">' + (p.post_time ? fmtTime(p.post_time) : 'Any time') + '</span>' +
      '<span class="body"><span class="t">' + esc(p.title || TYPES[p.post_type]) + '</span>' +
      (p.caption ? '<span class="cap">' + esc(p.caption) + '</span>' : '') +
      '<span class="row">' + p.platforms.map(plat).join('') + '<span class="cc-pill">' + esc(TYPES[p.post_type]) + '</span>' + stPill(p.status) + '<span class="cc-pill">' + esc(posterName(p.poster)) + ' posts</span>' + ((p.media || []).length ? '<span class="cc-pill">' + p.media.length + ' file' + (p.media.length > 1 ? 's' : '') + '</span>' : '') + '</span></span>' +
      (th ? '<span class="cc-thumb" style="background-image:url(\'' + esc(mediaUrl(th)) + '\')"></span>' : '<span></span>') + '</button>';
  }
  function dayList(k, withAdd) {
    var ps = postsOn(k), kd = datesOn(k), t = k === todayIso();
    return '<div class="cc-lday"><h3>' + esc(fmtDay(k)) + (t ? '<span class="today">Today</span>' : '') + kd.map(function (x) { return '<small>' + esc(x.label) + '</small>'; }).join('') + '</h3>' +
      (ps.length ? ps.map(card).join('') : '<div class="cc-empty" style="padding:20px"><b style="font-size:15px">Nothing planned yet</b>Tap Add post to plan something for this day.</div>') +
      (withAdd ? '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="cc-btn ghost sm" data-add="' + k + '">' + ICON.plus + 'Add a post</button><button class="cc-btn ghost sm" data-kd="' + k + '">' + ICON.flag + 'Add a key date</button></div>' : '') + '</div>';
  }
  function renderList() {
    var r = range(), first = iso(r.first), last = iso(new Date(r.first.getFullYear(), r.first.getMonth() + 1, 0));
    var days = {}; S.posts.forEach(function (p) { if (p.post_date >= first && p.post_date <= last && visible(p)) (days[p.post_date] = days[p.post_date] || []).push(p); });
    var keys = Object.keys(days).sort();
    var main = $('.cc-main');
    main.innerHTML = keys.length ? '<div class="cc-list">' + keys.map(function (k) { return dayList(k, false); }).join('') + '</div>'
      : '<div class="cc-empty"><b>No posts in ' + MONTHS[S.cursor.getMonth()] + (S.filters.status.length || S.filters.platforms.length || S.filters.poster ? ' that match your filters' : ' yet') + '</b>Use Add post, or switch to Month and tap a day.</div>';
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
      if (phone()) { S.sel = day.dataset.d; renderMonth(); var dp = $('.cc-daypanel'); if (dp) dp.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      S.sel = day.dataset.d;
      if (postsOn(day.dataset.d).length) daySheet(day.dataset.d); else openPost(null, day.dataset.d);
    });
    var dp = $('.cc-daypanel', main); if (dp) bindCards(dp);
    // drag to move
    var dragId = null;
    grid.addEventListener('dragstart', function (e) { var c = e.target.closest('.cc-post'); if (!c) return; dragId = c.dataset.id; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} });
    grid.addEventListener('dragend', function () { $$('.dragging,.drop', grid).forEach(function (x) { x.classList.remove('dragging', 'drop'); }); dragId = null; });
    grid.addEventListener('dragover', function (e) { if (!dragId) return; var d = e.target.closest('.cc-day'); if (!d) return; e.preventDefault(); $$('.drop', grid).forEach(function (x) { if (x !== d) x.classList.remove('drop'); }); d.classList.add('drop'); });
    grid.addEventListener('drop', async function (e) {
      var d = e.target.closest('.cc-day'); if (!d || !dragId) return; e.preventDefault();
      var p = S.posts.find(function (x) { return x.id === dragId; }); if (!p || p.post_date === d.dataset.d) return;
      var old = p.post_date; p.post_date = d.dataset.d; renderMain();
      try { await api.savePost(strip(p)); toast('Moved to ' + fmtDay(p.post_date, { weekday: 'short', day: 'numeric', month: 'short' })); }
      catch (x) { p.post_date = old; renderMain(); fail(x); }
    });
  }

  /* ---------------- key dates ---------------- */
  function addKeyDate(d) {
    modal('<h2>Add a key date</h2><p class="cc-note">' + esc(fmtDay(d)) + '. Use it for things like markets, launches, sales or holidays, so posts can be planned around them.</p>' +
      '<label class="cc-field"><span>What’s happening?</span><input class="cc-in" name="label" maxlength="80" placeholder="For example: Christmas market stall"></label>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Add key date</button></div>',
      async function (m) {
        var v = $('[name="label"]', m).value.trim(); if (!v) return false;
        try { S.dates.push(await api.addDate({ client_id: S.client.id, date: d, label: v })); renderMain(); toast('Key date added'); } catch (e) { fail(e); return false; }
      });
  }
  async function delKeyDate(id) {
    if (!confirm('Remove this key date?')) return;
    try { await api.deleteDate(id); S.dates = S.dates.filter(function (x) { return x.id !== id; }); renderMain(); } catch (e) { fail(e); }
  }

  /* ---------------- modal + day sheet ---------------- */
  function modal(html, onOk) {
    closeModal();
    var sc = document.createElement('div'); sc.className = 'cc-scrim cc-mscrim';
    var m = document.createElement('div'); m.className = 'cc-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.innerHTML = html;
    root.appendChild(sc); root.appendChild(m);
    requestAnimationFrame(function () { sc.classList.add('in'); m.classList.add('in'); });
    sc.onclick = closeModal;
    m.addEventListener('click', async function (e) {
      if (e.target.closest('[data-close]')) { closeModal(); return; }
      var ok = e.target.closest('[data-ok]'); if (ok && onOk) { ok.disabled = true; var r = await onOk(m, ok); ok.disabled = false; if (r !== false) closeModal(); }
    });
    m.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { var ok = $('[data-ok]', m); if (ok) ok.click(); } });
    var first = $('input,textarea,button', m); if (first) setTimeout(function () { first.focus(); }, 60);
    return m;
  }
  function closeModal() { $$('.cc-modal,.cc-mscrim').forEach(function (x) { x.remove(); }); }
  function daySheet(k) {
    var m = modal('<div class="cc-inline"><h2>' + esc(fmtDay(k)) + '</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' + dayList(k, true).replace(/^<div class="cc-lday"><h3>.*?<\/h3>/, '<div class="cc-lday">'));
    m.addEventListener('click', function (e) {
      var c = e.target.closest('.cc-card'); if (c) { closeModal(); openPost(S.posts.find(function (p) { return p.id === c.dataset.id; })); return; }
      var a = e.target.closest('[data-add]'); if (a) { closeModal(); openPost(null, k); return; }
      var kd = e.target.closest('[data-kd]'); if (kd) { closeModal(); addKeyDate(k); }
    });
  }

  /* ---------------- post editor ---------------- */
  function strip(p) { var o = {}; ['id', 'client_id', 'post_date', 'post_time', 'platforms', 'post_type', 'poster', 'status', 'title', 'caption', 'hashtags', 'notes', 'links', 'media', 'approved_by', 'approved_at'].forEach(function (k) { o[k] = p[k]; }); o.media = (o.media || []).map(function (m) { return { path: m.path, name: m.name, type: m.type, size: m.size }; }); return o; }
  function openPost(p, date) {
    var isNew = !p;
    if (isNew) {
      var c = S.client;
      p = { id: uuid(), client_id: c.id, post_date: date || todayIso(), post_time: null, platforms: (c.platforms || []).slice(0, 1), post_type: 'post', poster: isAdmin() ? 'funnal' : 'client', status: 'idea', title: '', caption: '', hashtags: '', notes: '', links: [], media: [], approved_by: null, approved_at: null };
    }
    closeDrawer(true);
    S.open = Object.assign({}, p, { platforms: p.platforms.slice(), links: (p.links || []).slice(), media: (p.media || []).slice() });
    S.open._new = isNew; S.open._dirty = false; S.comments = [];
    var sc = document.createElement('div'); sc.className = 'cc-scrim cc-dscrim';
    var d = document.createElement('aside'); d.className = 'cc-drawer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', isNew ? 'New post' : 'Edit post');
    d.innerHTML = '<div class="cc-dh"><h2></h2><button class="cc-icon" data-x aria-label="Close">' + ICON.x + '</button></div><div class="cc-db"></div>' +
      '<div class="cc-df">' + (isNew ? '' : '<button class="cc-btn danger sm" data-del>Delete</button><button class="cc-btn ghost sm" data-dup>Duplicate</button>') + '<span class="grow"></span><button class="cc-btn ghost" data-x>Cancel</button><button class="cc-btn" data-save>' + (isNew ? 'Add to calendar' : 'Save') + '</button></div>';
    root.appendChild(sc); root.appendChild(d);
    requestAnimationFrame(function () { sc.classList.add('in'); d.classList.add('in'); });
    sc.onclick = function () { closeDrawer(); };
    d.addEventListener('click', drawerClick);
    d.addEventListener('input', drawerInput);
    d.addEventListener('change', drawerInput);
    d.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); save(); } });
    renderDrawerBody();
    if (!isNew) loadComments();
    setTimeout(function () { var t = $('[name="title"]', d); if (t && isNew) t.focus(); }, 380);
  }
  function closeDrawer(now) {
    if (!now && S.open && S.open._dirty && !confirm('You have unsaved changes. Close without saving?')) return;
    var d = $('.cc-drawer'), sc = $('.cc-dscrim');
    if (!d) { S.open = null; return; }
    if (now) { d.remove(); if (sc) sc.remove(); return; }
    d.classList.remove('in'); if (sc) sc.classList.remove('in');
    setTimeout(function () { d.remove(); if (sc) sc.remove(); }, 400);
    S.open = null;
  }
  function counts(p) {
    var cap = (p.caption || '') + (p.hashtags ? '\n\n' + p.hashtags : ''), len = cap.length, out = [];
    p.platforms.forEach(function (k) { var P = PLATFORMS[k]; if (!P) return; out.push('<span class="' + (len > P.max ? 'over' : '') + '">' + P.n + ' ' + len.toLocaleString() + ' / ' + P.max.toLocaleString() + '</span>'); });
    var tc = tagCount(p.hashtags) + tagCount(p.caption);
    if (p.platforms.indexOf('instagram') >= 0) out.push('<span class="' + (tc > 30 ? 'over' : '') + '">' + tc + ' / 30 hashtags</span>');
    return out.join('');
  }
  function renderDrawerBody() {
    var d = $('.cc-drawer'); if (!d || !S.open) return;
    var p = S.open, c = S.client, client = !isAdmin();
    $('.cc-dh h2', d).textContent = p._new ? 'New post' : (p.title || TYPES[p.post_type]);
    var allPlats = Object.keys(PLATFORMS).filter(function (k) { return p._allPlats || (c.platforms || []).indexOf(k) >= 0 || p.platforms.indexOf(k) >= 0; });
    var mediaHtml = (p.media || []).map(function (m, i) {
      var u = mediaUrl(m), img = /^image\//.test(m.type), vid = /^video\//.test(m.type);
      return '<div class="it">' + (u && img ? '<img src="' + esc(u) + '" alt="' + esc(m.name) + '" loading="lazy">' : u && vid ? '<video src="' + esc(u) + '" muted playsinline preload="metadata"></video>' : '<div class="it up" style="position:absolute;inset:0;padding:8px;text-align:center">' + esc(m.name) + '</div>') +
        (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(m.name) + '"></a>' : '') + '<button class="x" data-rmmedia="' + i + '" aria-label="Remove ' + esc(m.name) + '">×</button></div>';
    }).join('');
    var approvedLine = p.approved_at ? '<div class="cc-approved">' + ICON.check + 'Approved by ' + esc(p.approved_by || 'client') + ' on ' + new Date(p.approved_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</div>' : '';
    var approveBox = (!p._new && p.status === 'review') ? '<div class="cc-approve"><b>' + (client ? 'Happy with this post?' : 'Waiting for ' + esc(c.contact_name || 'the client') + ' to approve') + '</b>' +
      (client ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="cc-btn" data-approve>' + ICON.check + 'Approve</button><button class="cc-btn ghost" data-changes>Ask for changes</button></div>' : '<span class="cc-note">They can approve it from their calendar, or you can mark it Approved yourself.</span>') + '</div>' : '';
    $('.cc-db', d).innerHTML =
      approveBox + approvedLine +
      '<label class="cc-field"><span>What’s the post about?</span><input class="cc-in" name="title" maxlength="120" value="' + esc(p.title) + '" placeholder="For example: Winter wreath workshop"></label>' +
      '<div class="cc-2"><label class="cc-field"><span>Date</span><input class="cc-in" type="date" name="post_date" value="' + p.post_date + '" required></label>' +
      '<label class="cc-field"><span>Time (optional)</span><input class="cc-in" type="time" name="post_time" value="' + (p.post_time ? p.post_time.slice(0, 5) : '') + '"></label></div>' +
      '<div class="cc-field"><span>Platforms</span><div class="cc-chips">' + allPlats.map(function (k) { return '<button type="button" class="cc-chip' + (p.platforms.indexOf(k) >= 0 ? ' on' : '') + '" data-plat="' + k + '">' + plat(k) + PLATFORMS[k].n + '</button>'; }).join('') +
      (Object.keys(PLATFORMS).length > allPlats.length ? '<button type="button" class="cc-chip" data-moreplats>+ More</button>' : '') + '</div></div>' +
      '<div class="cc-field"><span>Type</span><div class="cc-chips">' + Object.keys(TYPES).map(function (k) { return '<button type="button" class="cc-chip' + (p.post_type === k ? ' on' : '') + '" data-type="' + k + '">' + TYPES[k] + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-field"><span>Who posts it?</span><div class="cc-chips">' + ['funnal', 'client'].map(function (k) { return '<button type="button" class="cc-chip' + (p.poster === k ? ' on' : '') + '" data-poster="' + k + '">' + esc(posterName(k)) + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-field"><span>Status</span><div class="cc-chips">' + Object.keys(STATUS).map(function (k) { return '<button type="button" class="cc-chip' + (p.status === k ? ' on' : '') + '" data-status="' + k + '" title="' + esc(STATUS[k].d) + '"><span class="dot" style="color:var(--s-' + k + ')"></span>' + STATUS[k].n + '</button>'; }).join('') + '</div><p class="cc-note" style="margin:0">' + esc(STATUS[p.status].d) + '</p></div>' +
      '<div class="cc-sep"></div>' +
      '<label class="cc-field"><span class="cc-inline">Caption <button type="button" class="cc-link" data-copy="caption">Copy caption</button></span><textarea class="cc-in" name="caption" rows="6" placeholder="Write the caption here, or leave it for later.">' + esc(p.caption) + '</textarea></label>' +
      '<label class="cc-field"><span class="cc-inline">Hashtags <button type="button" class="cc-link" data-copy="all">Copy caption and hashtags</button></span><input class="cc-in" name="hashtags" value="' + esc(p.hashtags) + '" placeholder="#flowers #holmfirth"></label>' +
      '<div class="cc-counts" aria-live="polite">' + counts(p) + '</div>' +
      '<div class="cc-field"><span>Photos and videos</span><label class="cc-drop" tabindex="0">' + ICON.img + '<b style="color:var(--c-ink)">Drop files here or tap to choose</b>Images and videos up to 100 MB<input type="file" accept="image/*,video/*" multiple class="cc-sr" data-files></label>' +
      (mediaHtml ? '<div class="cc-media">' + mediaHtml + '</div>' : '') + '</div>' +
      '<div class="cc-field"><span>Links (Google Drive, Canva and so on)</span><div class="cc-send"><input class="cc-in" name="newlink" placeholder="Paste a link"><button type="button" class="cc-btn ghost" data-addlink>Add</button></div>' +
      (p.links.length ? '<div class="cc-links">' + p.links.map(function (l, i) { return '<div class="l"><a href="' + esc(l) + '" target="_blank" rel="noopener">' + esc(l.replace(/^https?:\/\//, '')) + '</a><button type="button" data-rmlink="' + i + '" aria-label="Remove link">×</button></div>'; }).join('') + '</div>' : '') + '</div>' +
      '<label class="cc-field"><span>Notes</span><textarea class="cc-in" name="notes" rows="3" style="min-height:80px" placeholder="Ideas, shot list, music, anything else">' + esc(p.notes) + '</textarea></label>' +
      (p._new ? '' : '<div class="cc-sep"></div><div class="cc-field"><span>Comments</span><div class="cc-thread"></div><div class="cc-send"><textarea class="cc-in" name="comment" placeholder="Write a comment" rows="1"></textarea><button type="button" class="cc-btn" data-comment>Send</button></div></div>');
    renderComments();
    var drop = $('.cc-drop', d);
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files); });
  }
  function mark() { if (S.open) S.open._dirty = true; }
  function drawerInput(e) {
    var t = e.target, p = S.open; if (!p || !t.name) return;
    if (t.name === 'comment' || t.name === 'newlink') return;
    if (t.dataset.files !== undefined) return;
    if (t.name === 'post_time') p.post_time = t.value ? t.value + ':00' : null;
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
    if (ds.plat) { var i = p.platforms.indexOf(ds.plat); if (i < 0) p.platforms.push(ds.plat); else p.platforms.splice(i, 1); mark(); renderDrawerBody(); return; }
    if (ds.moreplats !== undefined) { p._allPlats = true; renderDrawerBody(); return; }
    if (ds.type) { p.post_type = ds.type; mark(); renderDrawerBody(); return; }
    if (ds.poster) { p.poster = ds.poster; mark(); renderDrawerBody(); return; }
    if (ds.status) { p.status = ds.status; if (ds.status === 'approved' && !p.approved_at) { p.approved_at = new Date().toISOString(); p.approved_by = myName(); } mark(); renderDrawerBody(); return; }
    if (ds.copy) { var txt = ds.copy === 'all' ? (p.caption + (p.hashtags ? '\n\n' + p.hashtags : '')) : p.caption; copy(txt); return; }
    if (ds.addlink !== undefined) { var inp = $('[name="newlink"]'), v = inp.value.trim(); if (!v) return; if (!/^https?:\/\//i.test(v)) v = 'https://' + v; p.links.push(v); mark(); renderDrawerBody(); return; }
    if (ds.rmlink) { p.links.splice(+ds.rmlink, 1); mark(); renderDrawerBody(); return; }
    if (ds.rmmedia) { var m = p.media.splice(+ds.rmmedia, 1)[0]; mark(); renderDrawerBody(); if (m && m.path && !p._new) { p._removed = (p._removed || []).concat(m.path); } return; }
    if (ds.approve !== undefined) { p.status = 'approved'; p.approved_at = new Date().toISOString(); p.approved_by = myName(); await save('Approved. Thank you!'); return; }
    if (ds.changes !== undefined) { var cm = $('[name="comment"]'); cm.focus(); cm.placeholder = 'What would you like changed?'; p.status = 'draft'; mark(); toast('Add a comment saying what to change, then press Send'); return; }
    if (ds.comment !== undefined) { sendComment(); return; }
    if (ds.delcomment) { try { await api.deleteComment(ds.delcomment); loadComments(); } catch (x) { fail(x); } return; }
    if (ds.del !== undefined) { if (!confirm('Delete this post? This can’t be undone.')) return; try { await api.deletePost(p.id); (p.media || []).forEach(function (m) { if (m.path) api.removeFile(m.path).catch(function () {}); }); S.posts = S.posts.filter(function (x) { return x.id !== p.id; }); S.open._dirty = false; closeDrawer(); renderMain(); toast('Post deleted'); } catch (x) { fail(x); } return; }
    if (ds.dup !== undefined) { var copyP = Object.assign({}, strip(p), { id: uuid(), status: p.status === 'posted' ? 'draft' : p.status, approved_at: null, approved_by: null, media: [], title: p.title ? p.title + ' (copy)' : '' }); try { var saved = await api.savePost(copyP); S.posts.push(saved); renderMain(); S.open._dirty = false; openPost(saved); toast('Duplicated. Change the date or details.'); } catch (x) { fail(x); } return; }
  }
  function copy(t) {
    if (!t) { toast('Nothing to copy yet'); return; }
    var done = function () { toast('Copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(); }); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Could not copy'); } a.remove(); }
  }
  async function uploadFiles(list) {
    var p = S.open; if (!p) return;
    var files = Array.prototype.slice.call(list).filter(function (f) { return /^(image|video)\//.test(f.type); });
    if (!files.length) { toast('Please choose images or videos'); return; }
    var big = files.find(function (f) { return f.size > 100 * 1024 * 1024; }); if (big) { toast(big.name + ' is over 100 MB. Please share it as a Drive link instead.'); return; }
    toast('Uploading ' + files.length + ' file' + (files.length > 1 ? 's' : '') + '…');
    for (var i = 0; i < files.length; i++) {
      try { var m = await api.upload(S.client.id, p.id, files[i]); p.media.push(m); mark(); } catch (e) { fail(e); }
    }
    await loadUrls([p]); renderDrawerBody(); toast('Uploaded. Remember to save.');
  }
  async function save(msg) {
    var p = S.open; if (!p) return;
    if (!p.post_date) { toast('Please choose a date'); return; }
    var btn = $('[data-save]'); if (btn) btn.disabled = true;
    try {
      var saved = await api.savePost(strip(p));
      (p._removed || []).forEach(function (path) { api.removeFile(path).catch(function () {}); });
      var i = S.posts.findIndex(function (x) { return x.id === saved.id; }); if (i < 0) S.posts.push(saved); else S.posts[i] = saved;
      S.open._dirty = false;
      var d = parse(saved.post_date); if (d.getMonth() !== S.cursor.getMonth() || d.getFullYear() !== S.cursor.getFullYear()) { S.cursor = new Date(d.getFullYear(), d.getMonth(), 1); load(); }
      closeDrawer(); renderMain(); toast(msg || (p._new ? 'Added to the calendar' : 'Saved'));
    } catch (e) { fail(e); if (btn) btn.disabled = false; }
  }
  async function loadComments() { if (!S.open || S.open._new) return; try { S.comments = await api.comments(S.open.id); renderComments(); } catch (e) { console.warn(e); } }
  function renderComments() {
    var t = $('.cc-thread'); if (!t) return;
    t.innerHTML = (S.comments || []).length ? S.comments.map(function (c) {
      var mine = S.me && c.author_email === S.me.email.toLowerCase();
      return '<div class="cc-msg' + (mine ? ' mine' : '') + '"><div class="by"><b>' + esc(c.author_name || c.author_email.split('@')[0]) + '</b>' + new Date(c.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) +
        (mine || isAdmin() ? '<button type="button" class="cc-link" style="font-size:11.5px;margin-left:auto" data-delcomment="' + c.id + '">Delete</button>' : '') + '</div><p>' + esc(c.body) + '</p></div>';
    }).join('') : '<span class="cc-note">No comments yet. Ask a question or leave feedback here.</span>';
  }
  async function sendComment() {
    var p = S.open, box = $('[name="comment"]'), v = box.value.trim(); if (!v) return;
    try {
      if (p._dirty) await api.savePost(strip(p)), p._dirty = false;
      var c = await api.addComment({ post_id: p.id, client_id: p.client_id, author_name: myName(), body: v });
      S.comments.push(c); box.value = ''; renderComments();
      if (p.status === 'draft' && !isAdmin()) toast('Thanks, Sam will update the post');
    } catch (e) { fail(e); }
  }

  /* ---------------- account, help, clients ---------------- */
  function changePassword() {
    modal('<h2>Change your password</h2><label class="cc-field"><span>New password</span><input class="cc-in" type="password" name="pw" autocomplete="new-password" minlength="8"></label><label class="cc-field"><span>Type it again</span><input class="cc-in" type="password" name="pw2" autocomplete="new-password"></label><div class="cc-err"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Save password</button></div>',
      async function (m) {
        var a = $('[name="pw"]', m).value, b = $('[name="pw2"]', m).value, err = $('.cc-err', m);
        if (a.length < 8) { err.textContent = 'Please use at least 8 characters.'; return false; }
        if (a !== b) { err.textContent = 'Those don’t match.'; return false; }
        try { await api.setPassword(a); toast('Password changed'); } catch (e) { err.textContent = e.message; return false; }
      });
  }
  function help() {
    modal('<div class="cc-inline"><h2>How it works</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' +
      '<p>We plan roughly a month ahead. Posts start as <b>Placeholders</b>, and we add the detail closer to the time.</p>' +
      '<div class="cc-chips">' + Object.keys(STATUS).map(function (s) { return stPill(s); }).join('') + '</div>' +
      '<p><b>Adding a post:</b> tap a day, or use Add post. Choose the platforms, the type of post, and who’s posting it.</p>' +
      '<p><b>Reviewing:</b> when a post is Ready for review, open it and tap Approve, or ask for changes in the comments.</p>' +
      '<p><b>Moving a post:</b> on a computer, drag it to another day. On a phone, open it and change the date.</p>' +
      '<p><b>Key dates</b> such as Mother’s Day are shown for you, and you can add your own, like markets or launches.</p>' +
      '<p class="cc-note">Shortcuts on a computer: N for a new post, T for today, and the arrow keys to change month.</p>');
  }
  async function clientsPanel() {
    var members = await api.members().catch(function () { return []; });
    function body() {
      return '<div class="cc-inline"><h2>Clients and logins</h2><button class="cc-icon" data-close aria-label="Close">' + ICON.x + '</button></div>' +
        S.clients.map(function (c) {
          var ms = members.filter(function (m) { return m.client_id === c.id; });
          return '<div class="cc-card" style="cursor:default;display:block;border-left-color:var(--c-rose)"><div class="cc-inline"><b style="color:var(--c-ink)">' + esc(c.name) + '</b><button class="cc-link" data-editc="' + c.id + '">Edit</button></div>' +
            '<div class="cc-note" style="margin:4px 0 8px">' + esc(c.posts_per_block) + ' posts every ' + esc(c.block_days) + ' days' + (c.block_start ? ', from ' + esc(fmtDay(c.block_start, { day: 'numeric', month: 'short', year: 'numeric' })) : '') + ' · ' + (c.platforms || []).map(function (p) { return PLATFORMS[p] ? PLATFORMS[p].n : p; }).join(', ') + '</div>' +
            ms.map(function (m) { return '<div class="cc-mrow" style="margin-top:6px"><span class="grow">' + esc(m.name || '') + ' · ' + esc(m.email) + '</span><button class="cc-link" data-rmm="' + esc(m.email) + '">Remove</button></div>'; }).join('') +
            '<div class="cc-send" style="margin-top:8px"><input class="cc-in" placeholder="Name" data-mname="' + c.id + '" style="max-width:140px"><input class="cc-in" placeholder="Email" type="email" data-memail="' + c.id + '"><button class="cc-btn ghost" data-addm="' + c.id + '">Add</button></div></div>';
        }).join('') +
        '<button class="cc-btn ghost" data-newc>' + ICON.plus + 'New client</button>' +
        '<p class="cc-note">Adding someone here gives their login access to that calendar. Then create their login in Supabase (Authentication, then Add user) and send them their password safely.</p>';
    }
    var m = modal(body());
    m.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      try {
        if (b.dataset.addm) { var id = b.dataset.addm, em = $('[data-memail="' + id + '"]', m).value.trim().toLowerCase(), nm = $('[data-mname="' + id + '"]', m).value.trim(); if (!em) return; await api.saveMember({ email: em, name: nm || null, role: 'client', client_id: id }); members = await api.members(); m.innerHTML = body(); toast('Added'); }
        if (b.dataset.rmm) { if (!confirm('Remove ' + b.dataset.rmm + ' from this calendar?')) return; await api.deleteMember(b.dataset.rmm); members = await api.members(); m.innerHTML = body(); }
        if (b.dataset.editc || b.dataset.newc !== undefined) editClient(b.dataset.editc);
      } catch (x) { fail(x); }
    });
  }
  function editClient(id) {
    var c = S.clients.find(function (x) { return x.id === id; }) || { name: '', contact_name: '', team_name: 'Sam', platforms: ['instagram', 'facebook'], posts_per_block: 12, block_days: 28, block_start: null };
    var plats = c.platforms.slice();
    var m = modal('<h2>' + (id ? 'Edit client' : 'New client') + '</h2>' +
      '<label class="cc-field"><span>Business name</span><input class="cc-in" name="name" value="' + esc(c.name) + '"></label>' +
      '<div class="cc-2"><label class="cc-field"><span>Client’s first name</span><input class="cc-in" name="contact_name" value="' + esc(c.contact_name || '') + '"></label><label class="cc-field"><span>Funnal contact</span><input class="cc-in" name="team_name" value="' + esc(c.team_name || 'Sam') + '"></label></div>' +
      '<div class="cc-field"><span>Platforms</span><div class="cc-chips">' + Object.keys(PLATFORMS).map(function (k) { return '<button class="cc-chip' + (plats.indexOf(k) >= 0 ? ' on' : '') + '" data-p="' + k + '">' + PLATFORMS[k].n + '</button>'; }).join('') + '</div></div>' +
      '<div class="cc-2"><label class="cc-field"><span>Posts per block</span><input class="cc-in" type="number" min="1" name="posts_per_block" value="' + c.posts_per_block + '"></label><label class="cc-field"><span>First block starts</span><input class="cc-in" type="date" name="block_start" value="' + (c.block_start || '') + '"></label></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="cc-btn ghost" data-close>Cancel</button><button class="cc-btn" data-ok>Save</button></div>',
      async function (mm) {
        var o = { name: $('[name="name"]', mm).value.trim(), contact_name: $('[name="contact_name"]', mm).value.trim() || null, team_name: $('[name="team_name"]', mm).value.trim() || 'Sam', platforms: plats, posts_per_block: +$('[name="posts_per_block"]', mm).value || 12, block_days: c.block_days || 28, block_start: $('[name="block_start"]', mm).value || null };
        if (!o.name) { toast('Please add a name'); return false; }
        if (id) o.id = id;
        try { var saved = await api.saveClient(o); var i = S.clients.findIndex(function (x) { return x.id === saved.id; }); if (i < 0) S.clients.push(saved); else S.clients[i] = saved; if (S.client && S.client.id === saved.id) S.client = saved; if (!S.client) S.client = saved; renderShell(); subscribe(); load(); toast('Saved'); } catch (e) { fail(e); return false; }
      });
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; var k = b.dataset.p, i = plats.indexOf(k); if (i < 0) plats.push(k); else plats.splice(i, 1); b.classList.toggle('on'); });
  }

  /* ---------------- keyboard ---------------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($('.cc-modal')) closeModal(); else if ($('.cc-drawer')) closeDrawer(); return; }
    if (!S.client || $('.cc-drawer') || $('.cc-modal') || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openPost(null, S.sel || todayIso()); }
    if (e.key === 't' || e.key === 'T') { var b = $('[data-a="today"]'); if (b) b.click(); }
    if (e.key === 'ArrowLeft') { var l = $('[data-a="prev"]'); if (l) l.click(); }
    if (e.key === 'ArrowRight') { var r = $('[data-a="next"]'); if (r) r.click(); }
  });
  window.addEventListener('beforeunload', function (e) { if (S.open && S.open._dirty) { e.preventDefault(); e.returnValue = ''; } });
  var lastPhone = phone();
  window.addEventListener('resize', function () { var p = phone(); if (p !== lastPhone) { lastPhone = p; if (S.client && $('.cc-main')) renderMain(); } });

  /* ---------------- boot ---------------- */
  (async function boot() {
    if (!api) { root.innerHTML = '<div class="cc-empty"><b>The calendar couldn’t load</b>Please refresh the page.</div>'; return; }
    root.innerHTML = '<div class="cc-empty" style="background:transparent">Loading…</div>';
    try { var u = await api.user(); if (u) { S.me = u; await start(); } else renderLogin(); }
    catch (e) { console.warn(e); renderLogin(); }
  })();
})();
