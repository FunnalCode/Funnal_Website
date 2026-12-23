// The working example CRMs: one system, three businesses. Opened from /crm-systems and used as the whole of /crm-systems-demo.
// Everything is made up and stays in the browser: nothing is saved or sent.
(function () {
  if (window.FnlCRM) return;
  var d = document, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var me = d.currentScript && d.currentScript.src, BASE = me ? me.replace(/[^/]*$/, '') : '/';
  var P = {
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', pipe: '<rect x="4" y="4" width="4.5" height="16" rx="1.6"/><rect x="10" y="4" width="4.5" height="11" rx="1.6"/><rect x="16" y="4" width="4.5" height="7" rx="1.6"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.500 3v4"/>', inbox: '<path d="M4 13 6.500 5h11L20 13v5a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18z"/><path d="M4 13h4.500l1.500 2.500h4L15.500 13H20"/>',
    tables: '<circle cx="12" cy="12" r="4"/><path d="M12 3.500v1.500M12 19v1.500M3.500 12H5M19 12h1.500M6 6l1 1M17 17l1 1M18 6l-1 1M7 17l-1 1"/>', cube: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>', body: '<circle cx="12" cy="5" r="2.200"/><path d="M5 10.500c4 1 10 1 14 0M12 9.500v5l-3 6M12 14.500l3 6"/>',
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>', ph: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/>', ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.600"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', brush: '<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2-.8-1.600.3-3 2-3H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10z"/><circle cx="7.800" cy="11" r=".8"/><circle cx="11" cy="7.500" r=".8"/><circle cx="15.500" cy="8.500" r=".8"/>', send: '<path d="M5 12h13M12 6l6 6-6 6"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'
  };
  var ic = function (k) { return '<svg class="ca-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + '</svg>'; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var gbp = function (n) { return '\u00a3' + Math.round(n).toLocaleString('en-GB'); };
  var ini = function (s) { return s.split(/[ .&]+/).filter(function (w) { return w && !/^(the|your)$/i.test(w); }).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join('') || 'Y'; };
  var first = function (s) { return s.replace(/^The /, '').split(/ (?!&)/)[0]; };
  var CH = { web: 'Website form', ig: 'Instagram', ph: 'Missed call', mail: 'Email' };
  var YR = new Date().getFullYear() + 1, MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var sats = function (m) { var o = [], t = new Date(YR, m, 1); while (t.getMonth() === m) { if (t.getDay() === 6) o.push(t.getDate()); t.setDate(t.getDate() + 1); } return o; };
  var aug = sats(7)[1] + ' August';

  // colour sets: accent, then the three silk colours behind the glass
  var C = [
    ['Rose', '#F3B6AE', [[.13, .035, .075], [.44, .13, .22], [.95, .62, .58]]], ['Sky', '#8CCBE6', [[.03, .07, .12], [.10, .27, .42], [.45, .78, .90]]], ['Mint', '#A6E0BE', [[.025, .085, .07], [.09, .32, .25], [.66, .90, .70]]],
    ['Gold', '#F2CB74', [[.09, .06, .03], [.36, .23, .08], [.95, .75, .40]]], ['Lilac', '#CDBBF2', [[.06, .045, .13], [.24, .17, .44], [.76, .66, .95]]], ['Stone', '#E6DDD0', [[.07, .07, .075], [.25, .245, .25], [.86, .82, .76]]]
  ];
  // name, detail, value, stage, channel, thread, two suggested replies, what they say next
  var S = [
    { key: 'venues', t: 'Venues', h: 'Venues and events', hs: 'Dates, viewings and table plans', n: 'Your Venue', col: 0, p: ['#EBCB9B', '#C9A7C7', '#FFF6F2'], who: 'Amelia', st: ['Enquiry', 'Viewing', 'Offer', 'Booked'], k: ['New enquiries', 'Offers out', 'Booked'], cal: 'Dates', tool: 'Table plan', ti: 'tables', q: 'offer', out: 'Send the offer', yes: 'Accept and hold our date',
      ne: ['Jordan', 'Wedding, 80 guests', 7600, ['Is Saturday ' + aug + ' free?', 'Could we come for a viewing?', 'Do you do 80 guests?'], 'thanks for getting in touch! Want to come and see it? Tap a time and it\u2019s yours.', ['Thu 10:00', 'Fri 2:30', 'Sat 11:00']],
      l: [['Amy & Tom', 'Summer wedding', 6800, 0, 'web', 'Hi! Is Saturday ' + aug + ' still free? We\u2019re around 90 guests.', ['It is! Shall I hold it for you?', 'Would you like to come for a viewing?'], 'Yes please! We\u2019re so excited.'], ['Priya & Dan', 'Barn, 120 guests', 9200, 0, 'ig', 'We love the barn. Can it take 120 seated?', ['It can, with room to dance.', 'Shall I send you a table plan?'], 'Perfect. Can you send us a plan?'], ['Hughes party', '60th birthday', 2400, 1, 'ph', 'Missed call. Voicemail: \u201cJust checking about the bar for Mum\u2019s 60th.\u201d', ['Sorry we missed you. The bar is included.', 'When\u2019s a good time to call back?'], 'Any time after 4 is great.'], ['Ellie & Jo', 'Winter wedding', 7450, 1, 'mail', 'Thank you for showing us round! Could we see a winter menu?', ['Of course, it\u2019s on its way.', 'Shall I pop it in your offer?'], 'Yes, that would be lovely.'], ['Grace & Sam', 'Marquee', 8300, 2, 'web'], ['Kay & Liam', 'Micro wedding', 3900, 2, 'ig'], ['Northline Ltd', 'Away day', 3100, 3, 'mail']] },
    { key: 'trades', t: 'Trades', h: 'Trades and makers', hs: 'Surveys, quotes and jobs', n: 'Your Workshop', col: 1, p: ['#F2C063', '#F08D6B', '#F4F8FA'], who: 'Jack', st: ['Lead', 'Survey', 'Quoted', 'Won'], k: ['New leads', 'Quotes out', 'Won'], cal: 'Job board', tool: 'Job designer', ti: 'cube', q: 'quote', out: 'Send the quote', yes: 'Accept the quote',
      cols: ['Team Oak', 'Team Ash', 'Workshop'], rows: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], kinds: ['Fitting', 'Survey', 'Making', 'Delivery'], ev: [[0, 0, 2, 0, 'Oakfield Rd'], [0, 3, 2, 3, 'Mill Lofts'], [1, 1, 1, 1, 'Dev P.'], [1, 3, 1, 1, 'Mrs Shaw'], [2, 0, 3, 2, 'J. Barker'], [2, 4, 1, 2, 'Lane End Farm']],
      ne: ['Jordan', 'Garden room', 15800, ['Could you quote for a garden room?', 'How soon could you start?', 'Do you fit new kitchens?'], 'thanks for getting in touch! Tap a survey time that suits and we\u2019ll see you there.', ['Thu 8:30', 'Fri 1:00', 'Mon 9:00']],
      l: [['Sarah M.', 'Garden room', 18400, 0, 'web', 'Hello, could you quote for a garden room? About 5m by 3m.', ['Yes! When suits for a quick survey?', 'I can design it now and send a price.'], 'Brilliant. Thursday morning works.'], ['Oakfield Rd', 'New kitchen', 12600, 0, 'ph', 'Missed call, 22 seconds. No voicemail.', ['Sorry we missed you. How can we help?', 'When\u2019s a good time to call back?'], 'Hi! It\u2019s about fitting a new kitchen.'], ['Dev P.', 'Oak staircase', 5200, 1, 'ig', 'That oak staircase on your page. Could you do one like it for us?', ['We\u2019d love to. Can you send a photo?', 'Shall we pop round to measure up?'], 'Yes please, any day after 3.'], ['Lane End Farm', 'Barn doors', 7900, 1, 'mail', 'Could the barn doors be painted sage green?', ['Any colour you like.', 'Yes. Shall I add that to the quote?'], 'Great, add it on please.'], ['Mill Lofts', 'Six windows', 9300, 2, 'mail'], ['Mrs Shaw', 'Fitted shelves', 1850, 2, 'web'], ['J. Barker', 'Porch', 4100, 3, 'web']] },
    { key: 'clinics', t: 'Clinics', h: 'Clinics and wellbeing', hs: 'Diaries, care plans and reminders', n: 'Your Clinic', col: 2, p: ['#F3DDA2', '#9CC7D8', '#F4FBF6'], who: 'Nadia', st: ['Enquiry', 'Call back', 'Plan sent', 'Booked'], k: ['New enquiries', 'Plans out', 'Booked in'], cal: 'Diary', tool: 'Care plan', ti: 'body', q: 'plan', out: 'Send the plan', yes: 'Book my sessions',
      cols: ['Nadia', 'Owen', 'Studio'], rows: ['9:00', '9:45', '10:30', '11:15', '12:00', '2:15', '3:00', '3:45'], kinds: ['First visit', 'Follow-up', 'Class', 'Review'], ev: [[0, 0, 1, 1, 'Joe T.'], [0, 1, 1, 0, 'Beth W.'], [0, 4, 1, 3, 'Rob F.'], [1, 0, 2, 0, 'Marcus L.'], [1, 3, 1, 1, 'Anya K.'], [1, 6, 1, 1, 'Mrs Lowe'], [2, 1, 2, 2, 'Pilates, 8 people'], [2, 5, 2, 2, 'Back class, 6 people']], wait: ['Isla P.', 'Tom H.', 'Ruth A.'],
      ne: ['Jordan', 'First visit', 62, ['Do you have anything this Thursday?', 'Can you help with a sore knee?', 'How much is a first visit?'], 'thanks for getting in touch! Shall we have a quick call first? Tap a time.', ['Today 4:30', 'Thu 10:30', 'Thu 2:15']],
      l: [['Hannah R.', 'First visit', 62, 0, 'web', 'Do you have anything free this Thursday?', ['10:30 or 2:15 are open. Which suits?', 'Yes! Shall I book you in?'], '10:30 please!'], ['Marcus L.', 'Six-session plan', 350, 0, 'ig', 'Is it better to come weekly or every other week?', ['We\u2019ll work that out at your first visit.', 'Let me send you a plan to look at.'], 'That would help, thank you.'], ['Beth W.', 'First visit', 62, 1, 'ph', 'Missed call. Voicemail: \u201cCould I move my appointment?\u201d', ['Of course. What day is better?', 'Sorry we missed you. Shall we call you?'], 'Any morning next week.'], ['The Coopers', 'Family plan', 780, 1, 'mail', 'Can all four of us come on the same day?', ['Yes, back to back with Owen.', 'We can. Saturday or after school?'], 'After school is perfect.'], ['Anya K.', 'Membership', 420, 2, 'mail'], ['Rob F.', 'Eight-session plan', 446, 2, 'web'], ['Joe T.', 'Follow-up', 48, 3, 'web']] }
  ];
  var uid = 0;
  function fresh(s, i) {
    var o = { i: i, w: null, lead: null, chat: 0, pend: null, sent: 0 };
    o.leads = s.l.map(function (x, j) {
      return { id: ++uid, name: x[0], what: x[1], val: x[2], st: x[3], ch: x[4], ago: ['now', '4m', '18m', '1h', '2d', '3d', '5d'][j], un: !!x[5] && j < 3, msg: x[5] ? [[0, x[5]]] : [[0, 'Thanks, that all looks great.']], sug: x[6] || ['Thank you! Any questions, just shout.'], nx: x[7] || 'Will do!', log: x[3] > 1 ? ['Opened your ' + s.q, 'Sent the ' + s.q, 'First enquiry'] : x[3] ? ['Replied in 40 seconds', 'First enquiry'] : [{ web: 'Came in from your website', ig: 'Came in on Instagram', ph: 'Missed call logged', mail: 'Came in by email' }[x[4]]], q: null };
    });
    if (s.ev) o.ev = s.ev.map(function (e) { return { id: ++uid, c: e[0], r: e[1], h: e[2], k: e[3], who: e[4] }; });
    else {
      o.dates = {}; var names = ['Rosa & Will', 'Kim & Alex', 'Fern & Joe', 'Nina & Raj', 'Beth & Cal', 'Lou & Max', 'Isla & Ben', 'Mia & Theo', 'Cara & Lee', 'Zoe & Finn'], n = 0;
      MO.forEach(function (_, m) { sats(m).forEach(function (a, j) { var z = (m * 7 + j * 5) % 11, hi = m > 3 && m < 9; if (m === 7 && j === 1) return; if (z < (hi ? 6 : 2)) o.dates[m + '-' + a] = [2, names[n++ % 10]]; else if (z === 7) o.dates[m + '-' + a] = [1, names[n++ % 10]]; }); });
    }
    o.tool = i === 0 ? { g: 90, long: 0, dance: 1, eve: 1, bar: 0 } : i === 1 ? { w: 5, d: 3, clad: 0, bi: 1, sky: 0, heat: 1 } : { spot: 'Knee', pain: 6, n: 6, home: 1 };
    return o;
  }

  var root, win, view, bar, side, sheet, toastEl, T = {}, si = 0, vi = 'today', brand = { n: '', c: -1 }, guide = { s: 0, off: 0 }, full = false, back = null, runSilk = null, tmr = [], pushed = false;
  var s = function () { return S[si]; }, t = function () { return T[si] || (T[si] = fresh(S[si], si)); };
  var col = function () { return C[brand.c < 0 ? s().col : brand.c]; }, pal = function (k) { return k ? s().p[k - 1] : col()[1]; }, nm = function () { return brand.n || s().n; };
  var L = function (id) { return t().leads.filter(function (l) { return l.id === +id; })[0]; };
  var later = function (f, ms) { var w = si, x = setTimeout(function () { if (root && si === w) f(); }, still ? Math.min(ms, 300) : ms); tmr.push(x); return x; };
  var TABS = function () { return [['today', 'Today', 'home'], ['pipe', 'Pipeline', 'pipe'], ['cal', s().cal, 'cal'], ['inbox', 'Inbox', 'inbox'], ['tool', s().tool, s().ti]]; };

  /* ---------- screens ---------- */
  var sum = function (k) { return t().leads.reduce(function (a, l) { return a + (l.st === k ? l.val : 0); }, 0); };
  var V = {
    today: function () {
      var w = t(), b = s(), wait = w.leads.filter(function (l) { return l.un || l.st < 2; }).slice(0, 5), h = new Date().getHours();
      var wk = [6, 9, 8, 12, 10, 14, 17, 13, 18, 21, 19, 23 + w.sent], mx = Math.max.apply(0, wk);
      return '<header class="ca-hi"><h2>' + (h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening') + ', ' + b.who + '</h2><p>' + w.leads.filter(function (l) { return l.un; }).length + ' waiting for a reply</p></header><div class="ca-kp">' +
        [[b.k[0], w.leads.filter(function (l) { return !l.st; }).length, 0], [b.k[1], sum(2), 1], [b.k[2], sum(3), 2]].map(function (x, i) { return '<button type="button" class="ca-g" data-do="go" data-a="pipe" style="--i:' + i + '"><span>' + x[0] + '</span><b' + (i ? ' data-m' : '') + ' data-n="' + x[1] + '">' + (i ? gbp(x[1]) : x[1]) + '</b></button>'; }).join('') + '</div><div class="ca-two">' +
        '<section class="ca-g ca-wait" style="--i:3"><h3>Waiting on you</h3>' + wait.map(function (l) { return '<button type="button" data-do="lead" data-a="' + l.id + '"><i style="background:' + pal(l.st) + '">' + esc(ini(l.name)) + '</i><em>' + esc(l.name) + '<small>' + esc(l.what) + '</small></em><b>' + gbp(l.val) + '</b></button>'; }).join('') + '</section>' +
        '<section class="ca-g ca-wk" style="--i:4"><h3>Enquiries, last 12 weeks</h3><div>' + wk.map(function (n, i) { return '<i tabindex="-1" style="--h:' + n / mx + ';--i:' + i + '"' + (i === 11 ? ' class="on"' : '') + '><b>' + n + '</b></i>'; }).join('') + '</div></section></div>';
    },
    pipe: function () {
      return '<div class="ca-pl">' + s().st.map(function (n, k) {
        var a = t().leads.filter(function (l) { return l.st === k; });
        return '<section class="ca-co" data-drop="s' + k + '"><h3><i style="background:' + pal(k) + '"></i>' + n + '<span>' + gbp(sum(k)) + '</span></h3><div>' + a.map(card).join('') + '</div></section>';
      }).join('') + '</div>';
    },
    cal: function () {
      var w = t(), b = s(), p = w.pend && L(w.pend), top = '<div class="ca-ct"><h2>' + (p ? 'Pick a ' + (b.ev ? 'time' : 'date') + ' for ' + esc(p.name) : b.ev ? (si === 1 ? 'This week' : 'Today\u2019s diary') : 'Saturdays in ' + YR) + '</h2><p>' + (p ? 'Tap any free space.' : b.ev ? 'Drag to move. Tap a space to book.' : 'Tap a free date to hold it.') + '</p></div>';
      if (!b.ev) return top + '<div class="ca-yr' + (p ? ' ca-pick' : '') + '">' + MO.map(function (m, i) {
        return '<section class="ca-g" style="--i:' + (i % 4) + '"><h3>' + m + '</h3><div>' + sats(i).map(function (a) { var k = i + '-' + a, x = w.dates[k]; return '<button type="button" data-do="date" data-a="' + k + '" class="d' + (x ? x[0] : 0) + '" aria-label="' + a + ' ' + m + ', ' + (x ? (x[0] > 1 ? 'booked, ' : 'held, ') + esc(x[1]) : 'free') + '">' + a + '</button>'; }).join('') + '</div></section>';
      }).join('') + '</div><p class="ca-key"><i class="d2"></i>Booked<i class="d1"></i>Held<i class="d0"></i>Free</p>';
      return top + '<div class="ca-cal' + (p ? ' ca-pick' : '') + '" style="--c:' + b.cols.length + ';--r:' + b.rows.length + '"><span></span>' + b.cols.map(function (c, i) { return '<h3 style="grid-column:' + (i + 2) + '">' + c + '</h3>'; }).join('') +
        b.rows.map(function (r, j) { return '<span class="ca-ti" style="grid-row:' + (j + 2) + '">' + r + '</span>' + b.cols.map(function (c, i) { return '<button type="button" class="ca-sl" data-do="slot" data-a="' + i + '-' + j + '" data-drop="c' + i + '-' + j + '" style="grid-column:' + (i + 2) + ';grid-row:' + (j + 2) + '" aria-label="' + c + ', ' + r + ', free"></button>'; }).join(''); }).join('') +
        w.ev.map(function (e) { return '<button type="button" class="ca-ev" data-do="ev" data-a="' + e.id + '" data-drag="e' + e.id + '" data-id="e' + e.id + '" style="grid-column:' + (e.c + 2) + ';grid-row:' + (e.r + 2) + '/span ' + e.h + ';background:' + pal(e.k) + '"><b>' + esc(e.who) + '</b><span>' + b.kinds[e.k] + '</span></button>'; }).join('') + '</div>';
    },
    inbox: function () {
      var w = t(), l = w.leads.filter(function (x) { return x.id === w.chat; })[0] || w.leads[0]; w.chat = l.id; if (!w.list) l.un = false;
      return '<div class="ca-in' + (w.list ? ' ca-list' : '') + '"><div class="ca-li">' + w.leads.map(function (x) { var m = x.msg[x.msg.length - 1]; return '<button type="button" data-do="chat" data-a="' + x.id + '" class="ca-g" aria-pressed="' + (x === l) + '"><i>' + ic(x.ch) + '</i><em>' + esc(x.name) + '<small>' + (m[0] ? 'You: ' : '') + esc(m[1]) + '</small></em>' + (x.un ? '<u aria-label="Unread"></u>' : '') + '</button>'; }).join('') + '</div><section class="ca-g ca-th"><header><button type="button" class="ca-bk" data-do="list" aria-label="All messages">' + ic('send') + '</button><i>' + esc(ini(l.name)) + '</i><em>' + esc(l.name) + '<small>' + CH[l.ch] + '</small></em><button type="button" class="ca-b2" data-do="lead" data-a="' + l.id + '">Open lead</button></header><div class="ca-ms" aria-live="polite">' + l.msg.map(function (m) { return '<p class="' + (m[0] ? 'r' : 'q') + '">' + esc(m[1]) + (m[2] ? '<small>' + m[2] + '</small>' : '') + '</p>'; }).join('') + (l.ty ? '<p class="q ca-ty" aria-label="Typing"><i></i><i></i><i></i></p>' : '') + '</div>' +
        '<div class="ca-sg">' + l.sug.map(function (x, i) { return '<button type="button" data-do="say" data-a="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div><form class="ca-fm"><input data-f="msg" name="m" maxlength="160" autocomplete="off" placeholder="Write a reply" aria-label="Write a reply to ' + esc(l.name) + '"><button aria-label="Send">' + ic('send') + '</button></form></section></div>';
    },
    tool: function () { return TOOL[si](); }
  };
  function card(l) { return '<button type="button" class="ca-cd" data-do="lead" data-a="' + l.id + '" data-drag="l' + l.id + '" data-id="l' + l.id + '" style="background:' + pal(l.st) + '"><b>' + esc(l.name) + '</b><span>' + esc(l.what) + '</span><em>' + gbp(l.val) + '<i>' + ic(l.ch) + l.ago + '</i></em></button>'; }

  /* ---------- the builder for each business ---------- */
  var CL = [['Cedar', '#C98B5B', '#A96F43', '#8E5A34'], ['Charcoal', '#4A5157', '#373D42', '#2A2F33'], ['Sage', '#9DB09A', '#829680', '#6B7E69']];
  var SP = { Neck: [100, 74, '4'], Shoulder: [59, 104, '6'], Back: [100, 158, '6'], Wrist: [33, 226, '4'], Hip: [80, 214, '6'], Knee: [79, 300, '6'], Ankle: [77, 382, '4'] };
  function lines() {
    var o = t().tool;
    if (si === 0) return [['Venue hire, all day', 3500], ['Dinner for ' + o.g, o.g * 46]].concat(o.eve ? [['Evening food', o.g * 12]] : [], o.dance ? [['Dance floor and lights', 480]] : [], o.bar ? [['Welcome drinks', o.g * 7]] : []);
    if (si === 1) return [['Garden room, ' + o.w + ' \u00d7 ' + o.d + 'm', 3900 + Math.round(o.w * o.d * 64) * 10], [CL[o.clad][0] + ' cladding', Math.round((o.w + o.d) * 11) * 10]].concat(o.bi ? [['Bifold doors', 1650]] : [], o.sky ? [['Roof light', 720]] : [], o.heat ? [['Heating and electrics', 1180]] : []);
    return [['First visit', 62], [(o.n - 1) + ' follow-up sessions', (o.n - 1) * 48]].concat(o.home ? [['Exercises to do at home', 0]] : []);
  }
  var total = function () { return lines().reduce(function (a, x) { return a + x[1]; }, 0); };
  var rng = function (k, l, a, b, st, u) { var v = t().tool[k]; return '<label class="ca-rg"><span>' + l + '<b data-v="' + k + '">' + v + u + '</b></span><input type="range" data-k="' + k + '" data-u="' + u + '" min="' + a + '" max="' + b + '" step="' + st + '" value="' + v + '" style="--v:' + (v - a) / (b - a) + '"></label>'; };
  var tog = function (k, l) { return '<button type="button" class="ca-tg" role="switch" aria-checked="' + !!t().tool[k] + '" data-do="tog" data-a="' + k + '" data-f="g' + k + '">' + l + '<i></i></button>'; };
  var pick = function (k, a) { return '<div class="ca-pk" role="group">' + a.map(function (x, i) { return '<button type="button" data-do="pick" data-a="' + k + ',' + i + '" data-f="p' + k + i + '" aria-pressed="' + (t().tool[k] === i) + '">' + (x[1] ? '<i style="background:' + x[1] + '"></i>' : '') + x[0] + '</button>'; }).join('') + '</div>'; };
  function toolWrap(art, ctl) {
    var w = t(), to = L(w.tl) || w.leads.filter(function (l) { return l.st < 2; })[0] || w.leads[0]; w.tl = to.id;
    return '<div class="ca-tw"><section class="ca-g ca-art">' + art + '</section><section class="ca-g ca-ctl"><label class="ca-for"><span>For</span><select data-f="for" aria-label="Who is it for?">' + w.leads.map(function (l) { return '<option value="' + l.id + '"' + (l === to ? ' selected' : '') + '>' + esc(l.name) + '</option>'; }).join('') + '</select></label>' + ctl + '<div class="ca-tot"><ul>' + bill(lines()) + '</ul><p><span>Total</span><b>' + gbp(total()) + '</b></p><button type="button" class="ca-b1" data-do="quote">' + s().out + ic('send') + '</button></div></section></div>';
  }
  var bill = function (a) { return a.map(function (x) { return '<li><span>' + x[0] + '</span><b>' + (x[1] ? gbp(x[1]) : 'Included') + '</b></li>'; }).join(''); };
  var TOOL = [
    function () {
      var z = ''; for (var i = 0; i < 15; i++) { z += '<div class="ca-tb"><i></i>'; for (var j = 0; j < 10; j++) z += '<u></u>'; z += '</div>'; }
      return toolWrap('<div class="ca-plan" role="img" aria-label="Table plan"><div class="ca-room"><span class="ca-dance">Dance floor</span><span class="ca-top">Top table</span>' + z + '</div></div><p class="ca-cap"></p>', rng('g', 'Guests', 20, 150, 5, '') + pick('long', [['Round tables'], ['Long tables']]) + tog('dance', 'Dance floor') + tog('eve', 'Evening food') + tog('bar', 'Welcome drinks'));
    },
    function () { return toolWrap('<div class="ca-iso"></div><p class="ca-cap"></p>', rng('w', 'Width', 3, 8, .5, 'm') + rng('d', 'Depth', 2.5, 5, .5, 'm') + pick('clad', CL) + tog('bi', 'Bifold doors') + tog('sky', 'Roof light') + tog('heat', 'Heating')); },
    function () {
      return toolWrap('<div class="ca-care"><svg class="ca-body" viewBox="0 0 200 420" role="group" aria-label="Tap where it hurts"><g class="b"><circle cx="100" cy="38" r="25"/><path d="M100 60v24" stroke-width="22"/><path d="M68 104h64l-7 66 5 46H70l5-46z" stroke-width="22"/><path d="M58 106 44 168 34 226M142 106l14 62 10 58" stroke-width="20"/><path d="M82 214 79 300l-3 86M118 214l3 86 3 86" stroke-width="27"/><path d="M75 396H64M125 396h11" stroke-width="16"/></g>' + Object.keys(SP).map(function (k) { return '<g class="h" role="button" tabindex="0" data-do="spot" data-a="' + k + '" data-f="s' + k + '" aria-label="' + k + '" aria-pressed="' + (t().tool.spot === k) + '"><circle class="z" cx="' + SP[k][0] + '" cy="' + SP[k][1] + '" r="20"/><circle class="o" cx="' + SP[k][0] + '" cy="' + SP[k][1] + '" r="14"/><circle cx="' + SP[k][0] + '" cy="' + SP[k][1] + '" r="6.500"/></g>'; }).join('') + '</svg><div class="ca-rec"><h3></h3><svg viewBox="0 0 320 190" aria-hidden="true"></svg><p class="ca-cap"></p></div></div>', rng('pain', 'How sore today', 1, 10, 1, '/10') + rng('n', 'Sessions', 3, 10, 1, '') + tog('home', 'Exercises to do at home'));
    }
  ];
  function iso(o, sm) {
    var k = 40, cx = 300, cy = 172, H = 2.5, cl = CL[o.clad], co = .866, W = o.w, D = o.d;
    var p = function (x, y, z) { x -= W / 2; y -= D / 2; return ((x - y) * co * k + cx).toFixed(1) + ' ' + ((x + y) * .5 * k - z * k + cy + 62).toFixed(1); };
    var poly = function (a, f, e) { return '<path d="M' + a.map(function (q) { return p(q[0], q[1], q[2]); }).join('L') + 'Z" fill="' + f + '"' + (e || '') + '/>'; };
    var g = '', x, i, n;
    g += poly([[-1.1, -1.1, 0], [W + 1.1, -1.1, 0], [W + 1.1, D + 1.7, 0], [-1.1, D + 1.7, 0]], 'rgba(255,255,255,.07)');
    g += poly([[-.2, D, .02], [W + .2, D, .02], [W + .2, D + 1.2, .02], [-.2, D + 1.2, .02]], '#D9C3A3'); for (x = .2; x < 1.2; x += .2) g += '<path d="M' + p(-.2, D + x, .03) + 'L' + p(W + .2, D + x, .03) + '" stroke="#B79F7C" stroke-width="1"/>';
    // the two walls we can see: front (long side) and right end
    g += poly([[W, 0, 0], [W, D, 0], [W, D, H], [W, 0, H]], cl[2]) + poly([[0, D, 0], [W, D, 0], [W, D, H], [0, D, H]], cl[1]);
    for (x = .25; x < W; x += .25) g += '<path d="M' + p(x, D, 0) + 'L' + p(x, D, H) + '" stroke="' + cl[2] + '" stroke-width="1.2"/>'; for (x = .25; x < D; x += .25) g += '<path d="M' + p(W, x, 0) + 'L' + p(W, x, H) + '" stroke="' + cl[3] + '" stroke-width="1.2"/>';
    var a = o.bi ? W * .16 : W * .56, b = o.bi ? W * .84 : W * .56 + 1; n = o.bi ? Math.max(3, Math.round((b - a) / .9)) : 1;
    g += poly([[a - .07, D, 0], [b + .07, D, 0], [b + .07, D, 2.17], [a - .07, D, 2.17]], '#20282d'); for (i = 0; i < n; i++) { x = (b - a) / n; g += poly([[a + i * x + .04, D, .08], [a + (i + 1) * x - .04, D, .08], [a + (i + 1) * x - .04, D, 2.1], [a + i * x + .04, D, 2.1]], o.heat ? '#FFE3AE' : '#CFE6EE'); }
    if (!o.bi) g += poly([[W * .12, D, .9], [W * .42, D, .9], [W * .42, D, 2.05], [W * .12, D, 2.05]], '#20282d') + poly([[W * .12 + .07, D, .97], [W * .42 - .07, D, .97], [W * .42 - .07, D, 1.98], [W * .12 + .07, D, 1.98]], o.heat ? '#FFE3AE' : '#CFE6EE');
    g += poly([[W, D * .3, 1], [W, D * .7, 1], [W, D * .7, 2], [W, D * .3, 2]], '#20282d') + poly([[W, D * .3 + .07, 1.07], [W, D * .7 - .07, 1.07], [W, D * .7 - .07, 1.93], [W, D * .3 + .07, 1.93]], o.heat ? '#F4CF92' : '#A9CBD8');
    var r = .28, h1 = H + .24; g += poly([[W + r, -r, H], [W + r, D + r, H], [W + r, D + r, h1], [W + r, -r, h1]], '#262d31') + poly([[-r, D + r, H], [W + r, D + r, H], [W + r, D + r, h1], [-r, D + r, h1]], '#343c41') + poly([[-r, -r, h1], [W + r, -r, h1], [W + r, D + r, h1], [-r, D + r, h1]], '#59646b');
    if (o.sky) g += poly([[W * .34, D * .3, h1 + .1], [W * .66, D * .3, h1 + .1], [W * .66, D * .7, h1 + .1], [W * .34, D * .7, h1 + .1]], '#E9F6FB') + '<path d="M' + p(W * .5, D * .3, h1 + .1) + 'L' + p(W * .5, D * .7, h1 + .1) + '" stroke="#59646b" stroke-width="3"/>';
    // someone standing on the deck, for scale
    var f = p(W * .92, D + .8, 0).split(' '), fx = +f[0], fy = +f[1]; g += '<path d="M' + fx + ' ' + (fy - 5) + 'v' + (-1.1 * k + 5) + '" stroke="#fff" stroke-width="11" stroke-linecap="round"/><circle cx="' + fx + '" cy="' + (fy - 1.52 * k) + '" r="6.500" fill="#fff"/>';
    if (!sm) { var m = function (q, w, l, up) { var A = p(q[0][0], q[0][1], 0).split(' '), B = p(q[1][0], q[1][1], 0).split(' '); return '<path d="M' + A.join(' ') + 'L' + B.join(' ') + '" stroke="var(--a)" stroke-width="2" stroke-dasharray="4 5"/><text x="' + ((+A[0] + +B[0]) / 2) + '" y="' + ((+A[1] + +B[1]) / 2 + 24) + '" text-anchor="' + up + '">' + l + '</text>'; }; g += m([[-.2, D + 1.6], [W + .2, D + 1.6]], 0, W + 'm', 'end') + m([[W + .8, 0], [W + .8, D]], 0, D + 'm', 'start'); }
    return '<svg viewBox="30 0 540 400" role="img" aria-label="Garden room, ' + W + ' by ' + D + ' metres">' + g + '</svg>';
  }
  function paint() { // redraw only what the sliders and switches change
    var o = t().tool, q = function (x) { return view.querySelector(x); }; if (vi !== 'tool' || !q('.ca-tw')) return;
    q('.ca-tot ul').innerHTML = bill(lines()); var b = q('.ca-tot p b'); b.textContent = gbp(total());
    if (si === 0) {
      var n = Math.ceil(o.g / 10), W = 94 - (o.dance ? 27 : 0), H = 46, cols = Math.ceil(Math.sqrt(n * W / H * (o.long ? .5 : 1))), rows = Math.ceil(n / cols), left = o.g;
      q('.ca-room').classList.toggle('dn', !!o.dance);
      Array.prototype.forEach.call(view.querySelectorAll('.ca-tb'), function (e, i) {
        var on = i < n, r = Math.floor(i / cols), inr = r === rows - 1 ? n - cols * (rows - 1) : cols, c = i % cols, seats = Math.min(10, Math.max(0, left)); left -= 10;
        e.className = 'ca-tb' + (o.long ? ' lg' : '') + (on ? ' on' : ''); if (on) { e.style.left = 3 + W * (c + .5 + (cols - inr) / 2) / cols + 'em'; e.style.top = 15 + H * (r + .5) / rows + 'em'; }
        Array.prototype.forEach.call(e.querySelectorAll('u'), function (u, j) { var an = j / 10 * 6.283, x = o.long ? (Math.floor(j / 2) - 2) * 2.3 : Math.cos(an) * 4.5, y = o.long ? (j % 2 ? 2.7 : -2.7) : Math.sin(an) * 4.5; u.style.transform = 'translate(' + x + 'em,' + y + 'em) scale(' + (j < seats ? 1 : 0) + ')'; });
      });
      q('.ca-cap').textContent = n + (o.long ? ' long' : ' round') + ' tables, ' + o.g + ' seats';
    } else if (si === 1) { q('.ca-iso').innerHTML = iso(o); q('.ca-cap').textContent = o.w * o.d + 'm\u00b2 inside. The price updates as you design.'; }
    else {
      Array.prototype.forEach.call(view.querySelectorAll('.h'), function (h) { h.setAttribute('aria-pressed', h.getAttribute('data-a') === o.spot); });
      q('.ca-rec h3').textContent = o.spot + ' plan'; var y = function (v) { return 18 + (10 - v) * 14.500; }, pts = [], i, e = Math.max(1, o.pain - o.n * (o.home ? .95 : .7)); for (i = 0; i <= o.n; i++) pts.push([14 + 292 * i / o.n, y(e + (o.pain - e) * Math.pow(1 - i / o.n, 1.6))]);
      var ln = pts.reduce(function (a, c, i) { if (!i) return 'M' + c.join(' '); var p0 = pts[i - 1], m = (p0[0] + c[0]) / 2; return a + 'C' + m + ' ' + p0[1] + ' ' + m + ' ' + c[1] + ' ' + c.join(' '); }, '');
      q('.ca-rec svg').innerHTML = '<defs><linearGradient id="caf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a)" stop-opacity=".45"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient></defs><path d="' + ln + 'V176H14Z" fill="url(#caf)"/><path d="' + ln + '" fill="none" stroke="var(--a)" stroke-width="3.500" stroke-linecap="round"/>' + pts.map(function (c, i) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (i === o.n ? 7 : 4) + '" fill="' + (i === o.n ? 'var(--a)' : '#fff') + '"/>'; }).join('');
      q('.ca-cap').textContent = 'A sample plan, week by week, for ' + o.n + ' sessions.';
    }
  }

  /* ---------- drawing ---------- */
  function rects() { var o = {}; Array.prototype.forEach.call(view.querySelectorAll('[data-id]'), function (e) { o[e.getAttribute('data-id')] = e.getBoundingClientRect(); }); return o; }
  function render(kind) { // kind: 'in' (new screen) or 'flip' (things moved)
    var f = d.activeElement && root.contains(d.activeElement) && d.activeElement.getAttribute('data-f'), was = kind === 'flip' && !still ? rects() : null, sc = view.querySelector('.ca-pl'), x = sc ? sc.scrollLeft : 0, y = view.scrollTop;
    view.className = 'ca-v v-' + vi + (kind === 'in' ? ' in' : ''); view.innerHTML = V[vi](); if (vi === 'tool') paint();
    var ms = view.querySelector('.ca-ms'); if (ms) ms.scrollTop = 9999;
    sc = view.querySelector('.ca-pl'); if (sc && kind !== 'in') sc.scrollLeft = x; view.scrollTop = kind === 'in' ? 0 : y;
    if (f) { var e = view.querySelector('[data-f="' + f + '"]'); if (e) e.focus({ preventScroll: true }); }
    if (was) Array.prototype.forEach.call(view.querySelectorAll('[data-id]'), function (e) {
      var a = was[e.getAttribute('data-id')], b = e.getBoundingClientRect(); if (!e.animate) return;
      if (!a) e.animate([{ opacity: 0, transform: 'translateY(-26px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,1.300,.4,1)' });
      else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 2) e.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1)' });
    });
    if (kind === 'in' && vi === 'today' && !still) Array.prototype.forEach.call(view.querySelectorAll('[data-n]'), function (e) { var to = +e.getAttribute('data-n'), m = e.hasAttribute('data-m'), t0 = performance.now(); (function go(n) { var k = 1 - Math.pow(1 - Math.max(0, Math.min(1, (n - t0) / 900)), 4); e.textContent = m ? gbp(to * k) : Math.round(to * k); if (k < 1 && e.isConnected) requestAnimationFrame(go); })(t0); });
    chrome();
  }
  function chrome() {
    var c = col(), rgb = function (v) { return 'rgb(' + v.map(function (x) { return Math.round(x * 255); }) + ')'; };
    root.style.setProperty('--a', c[1]); root.style.setProperty('--d', rgb(c[2][0])); root.style.setProperty('--m', rgb(c[2][1]));
    win.querySelector('.ca-lo').textContent = ini(nm()); win.querySelector('.ca-nm').textContent = nm();
    Array.prototype.forEach.call(root.querySelectorAll('.ca-sk button'), function (b, i) { b.setAttribute('aria-pressed', i === si); });
    var un = t().leads.filter(function (l) { return l.un; }).length;
    win.querySelector('.ca-nv').innerHTML = TABS().map(function (x) { return '<button type="button" data-do="go" data-a="' + x[0] + '" data-f="n' + x[0] + '"' + (x[0] === vi ? ' aria-current="page"' : '') + '>' + ic(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === 'inbox' && un ? '<u>' + un + '</u>' : '') + '</button>'; }).join('');
    var G = [['Be the customer. Send yourself an enquiry.', 'Send one', 'new'], ['Now price it up.', 'Open the ' + s().tool.toLowerCase(), 'gtool'], ['See what your customer sees, and say yes.', 'Show me', 'gsee'], ['Last one. Put it in the ' + s().cal.toLowerCase() + '.', 'Book it in', 'gbook'], ['Enquiry to booked. Want one like this?', 'Get your own', 'own']]; if (guide.s === 1 && vi === 'tool') G[1] = ['Play with it, then send it.', s().out, 'quote']; var g = G[guide.s];
    bar.hidden = !!guide.off; bar.innerHTML = '<span aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<i' + (i < guide.s ? ' class="on"' : i === guide.s ? ' class="at"' : '') + '></i>'; }).join('') + '</span><p>' + g[0] + '</p><button type="button" class="ca-b1" data-do="' + g[2] + '">' + g[1] + '</button><button type="button" class="ca-ib" data-do="nogd" aria-label="Hide the tips">' + ic('x') + '</button>';
  }
  var step = function (n) { if (guide.s === n) guide.s++; };
  function go(v) { if (vi === v && v !== 'inbox') { render(); return; } vi = v; shut(); render('in'); }
  var toastT; function toast(msg, act, lab) { clearTimeout(toastT); toastEl.innerHTML = ic('ok') + '<span>' + esc(msg) + '</span>' + (act ? '<button type="button">' + lab + '</button>' : ''); if (act) toastEl.querySelector('button').onclick = function () { toastEl.classList.remove('on'); act(); }; toastEl.classList.add('on'); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, act ? 5200 : 3400); }
  function party() {
    if (still || !d.body.animate) return; var r = win.getBoundingClientRect();
    for (var i = 0; i < 46; i++) { var e = d.createElement('i'), an = Math.random() * 6.283, sp = 120 + Math.random() * 320, w = 7 + Math.random() * 8; e.className = 'ca-cf'; e.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height * .42) + 'px;width:' + w + 'px;height:' + w * (Math.random() > .5 ? 1 : .45) + 'px;background:' + pal(i % 4) + ';border-radius:' + (i % 3 ? 3 : 99) + 'px'; root.appendChild(e); (function (e) { e.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + Math.cos(an) * sp + 'px,' + (Math.sin(an) * sp * .8 - 90) + 'px) rotate(' + (200 + sp) + 'deg)', opacity: 1, offset: .45, easing: 'cubic-bezier(.3,0,.8,.6)' }, { transform: 'translate(' + Math.cos(an) * sp * 1.2 + 'px,' + (Math.sin(an) * sp * .8 + 360) + 'px) rotate(' + (500 + sp) + 'deg)', opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = function () { e.remove(); }; })(e); }
  }
  function move(l, k, quiet) { var o = l.st; if (o === k) return; l.st = k; l.ago = 'now'; l.log.unshift('Moved to ' + s().st[k]); t().leads.splice(t().leads.indexOf(l), 1); t().leads.unshift(l); render('flip'); if (k === 3) party(); if (!quiet) toast(l.name + ' moved to ' + s().st[k], function () { l.st = o; l.log.shift(); render('flip'); if (side.dataset.t === 'lead') lead(l); }, 'Undo'); }

  /* ---------- side panel: a lead, a booking, or the customer's phone ---------- */
  function openSide(kind, html, label) { var on = side.classList.contains('on') && side.dataset.t === kind; side.dataset.t = kind; side.setAttribute('aria-label', label); side.innerHTML = '<button type="button" class="ca-ib ca-sx" data-do="shut" aria-label="Close">' + ic('x') + '</button>' + html; side.hidden = false; root.classList.toggle('ca-hasph', kind === 'phone'); void side.offsetWidth; side.classList.add('on'); if (!on) { var b = side.querySelector('.ca-sx'); b.focus({ preventScroll: true }); } }
  function shut() { t().see = null; if (!side.classList.contains('on')) return; side.classList.remove('on'); root.classList.remove('ca-hasph'); setTimeout(function () { if (!side.classList.contains('on')) { side.hidden = true; side.innerHTML = ''; } }, still ? 0 : 380); }
  function lead(l) {
    t().lead = l.id; var b = s();
    openSide('lead', '<div class="ca-ld"><i style="background:' + pal(l.st) + '">' + esc(ini(l.name)) + '</i><h2>' + esc(l.name) + '</h2><p>' + esc(l.what) + '</p><strong>' + gbp(l.val) + '</strong><div class="ca-stp" role="group" aria-label="Move to">' + b.st.map(function (n, k) { return '<button type="button" data-do="mv" data-a="' + l.id + ',' + k + '" data-f="m' + k + '" aria-pressed="' + (k === l.st) + '" class="' + (k <= l.st ? 'on' : '') + '"><i></i>' + n + '</button>'; }).join('') + '</div><div class="ca-ac"><button type="button" class="ca-b2" data-do="chat" data-a="' + l.id + '">' + ic('inbox') + 'Message</button><button type="button" class="ca-b2" data-do="price" data-a="' + l.id + '">' + ic(b.ti) + b.tool + '</button><button type="button" class="ca-b2" data-do="book" data-a="' + l.id + '">' + ic('cal') + 'Book in</button>' + (l.q ? '<button type="button" class="ca-b2" data-do="see" data-a="' + l.id + '">' + ic('eye') + 'Their view</button>' : '') + '</div><form class="ca-fm ca-nt"><input data-f="note" name="m" maxlength="120" autocomplete="off" placeholder="Add a note" aria-label="Add a note"><button aria-label="Add">' + ic('plus') + '</button></form><ol class="ca-lg">' + l.log.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>', l.name);
  }
  var shell = function (body, foot) { return '<div class="ca-phw"><p class="ca-pt">Your customer\u2019s phone</p><div class="ca-ph"><div class="ca-pb"><span class="ca-isl"></span>' + body + '</div>' + (foot || '') + '</div></div>'; };
  function phoneNew() {
    var n = s().ne; openSide('phone', shell('<header class="ca-ph-h"><i class="ca-lo">' + esc(ini(nm())) + '</i><b>' + esc(nm()) + '</b></header><form class="ca-ef"><h2>Say hello</h2><label>Your name<input name="n" maxlength="24" value="' + n[0] + '" autocomplete="off"></label><fieldset><legend>Your message</legend>' + n[3].map(function (x, i) { return '<label><input type="radio" name="q" value="' + i + '"' + (i ? '' : ' checked') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</fieldset><button class="ca-b1">Send</button></form>'), 'Send a test enquiry');
  }
  function phoneSent(name, q) {
    var n = s().ne, l = { id: ++uid, name: name, what: n[1], val: n[2], st: 0, ch: 'web', ago: 'now', un: true, msg: [[0, q]], sug: ['Hi ' + name + ', lovely to hear from you.', 'Shall I send you a ' + s().q + '?'], nx: 'Yes please, that would be great.', log: ['Came in from your website'], q: null };
    var body = function (x) { return shell('<header class="ca-ph-h"><i class="ca-lo">' + esc(ini(nm())) + '</i><b>' + esc(nm()) + '</b></header><div class="ca-ms"><p class="r">' + esc(q) + '</p>' + x + '</div>', '<button type="button" class="ca-b1 ca-pf" data-do="lead" data-a="' + l.id + '">See it in the CRM</button>'); };
    openSide('phone', body('<p class="q ca-ty"><i></i><i></i><i></i></p>'), 'Enquiry sent');
    later(function () { t().leads.unshift(l); t().sent++; t().tl = l.id; t().last = l.id; step(0); if (vi !== 'pipe') { vi = 'pipe'; render('in'); } render('flip'); var c = view.querySelector('[data-id="l' + l.id + '"]'); if (c) c.classList.add('ca-new'); toast('New enquiry from ' + name); }, 900);
    later(function () { var r = 'Hi ' + name + ', ' + n[4]; l.msg.push([1, r, 'Sent by itself']); l.log.unshift('Instant reply sent'); if (side.dataset.t === 'phone' && side.classList.contains('on')) openSide('phone', body('<p class="q">' + esc(r) + '</p><div class="ca-tm">' + n[5].map(function (x) { return '<button type="button" data-do="time" data-a="' + l.id + ',' + x + '">' + x + '</button>'; }).join('') + '</div>'), 'Enquiry sent'); }, 2500);
  }
  function phoneQuote(l) {
    var q = l.q, b = s(); t().see = l.id;
    openSide('phone', shell('<header class="ca-ph-h"><i class="ca-lo">' + esc(ini(nm())) + '</i><b>' + esc(nm()) + '</b></header><div class="ca-qt"><h2>' + (q.ok ? 'You\u2019re all set, ' + esc(first(l.name)) + '.' : 'Hi ' + esc(first(l.name)) + ', here\u2019s your ' + b.q + '.') + '</h2>' + (q.ok ? '<div class="ca-tick">' + ic('ok') + '</div><p>We\u2019ve let the team know. Your confirmation is on its way.</p>' : '<p class="ca-qtt"><span>Total</span><b>' + gbp(q.tot) + '</b></p>' + (q.art ? '<div class="ca-qa">' + q.art + '</div>' : '') + '<ul>' + bill(q.li) + '</ul>') + '</div>', q.ok ? '<button type="button" class="ca-b1 ca-pf" data-do="book" data-a="' + l.id + '">Now book it in</button>' : '<button type="button" class="ca-b1 ca-pf" data-do="yes" data-a="' + l.id + '">' + b.yes + '</button>'), 'What your customer sees');
    if (!q.seen) { q.seen = 1; later(function () { l.log.unshift('Opened your ' + b.q); toast(l.name + ' just opened your ' + b.q); }, 900); }
  }
  function evPanel(e) {
    var b = s(); openSide('ev', '<div class="ca-ld"><i style="background:' + pal(e.k) + '">' + esc(ini(e.who)) + '</i><h2>' + esc(e.who) + '</h2><p>' + b.kinds[e.k] + '</p><strong>' + b.rows[e.r] + (e.h > 1 && si === 1 ? ' to ' + b.rows[e.r + e.h - 1] : '') + ', ' + b.cols[e.c] + '</strong><p class="ca-hp">' + (b.wait ? 'If they cancel, the space is offered to your waiting list straight away.' : 'Move it on the board and the customer gets a message with the new day.') + '</p><button type="button" class="ca-b2" data-do="cancel" data-a="' + e.id + '">' + (b.wait ? 'They\u2019ve cancelled' : 'Take it off the board') + '</button></div>', e.who);
  }
  function brandPanel() {
    openSide('brand', '<div class="ca-ld ca-br"><h2>Make it yours</h2><p>Type your name, pick a colour.</p><label>Business name<input data-f="bn" name="bn" maxlength="26" value="' + esc(brand.n) + '" placeholder="' + s().n + '" autocomplete="organization"></label><div class="ca-sw" role="group" aria-label="Colour">' + C.map(function (c, i) { return '<button type="button" data-do="col" data-a="' + i + '" data-f="c' + i + '" aria-pressed="' + (c === col()) + '" style="--s:' + c[1] + '"><i></i>' + c[0] + '</button>'; }).join('') + '</div><button type="button" class="ca-b2" data-do="copy">' + ic('link') + 'Copy a link to this</button></div>', 'Make it yours');
  }
  var addr = function () { return 'https://www.funnal.co.uk/crm-systems-demo?b=' + s().key + (brand.n ? '&n=' + encodeURIComponent(brand.n) : '') + (brand.c >= 0 ? '&c=' + brand.c : ''); };
  var free = function (c, r, h, id) { return c >= 0 && r + h <= s().rows.length && !t().ev.some(function (e) { return e.id !== id && e.c === c && e.r < r + h && r < e.r + e.h; }); };
  function booked(l, txt) { t().pend = null; l.log.unshift('Booked for ' + txt); var was = l.st; if (l.st < 3) { l.st = 3; } step(3); render('flip'); if (was < 3 || guide.s === 4) party(); toast(l.name + ' booked for ' + txt); }

  /* ---------- what each button does ---------- */
  var A = {
    go: function (a) { if (a === 'inbox') t().list = innerWidth < 760; go(a); }, 'new': function () { phoneNew(); }, shut: function () { shut(); }, lead: function (a) { var l = L(a); if (l) lead(l); }, list: function () { t().list = true; render(); },
    mv: function (a) { a = a.split(','); var l = L(a[0]); if (vi !== 'pipe') { vi = 'pipe'; render('in'); } move(l, +a[1]); var f = +a[1]; lead(l); var e = side.querySelector('[data-f="m' + f + '"]'); if (e) e.focus({ preventScroll: true }); },
    chat: function (a) { t().chat = +a; t().list = false; L(a).un = false; if (vi === 'inbox') { shut(); render(); } else go('inbox'); }, say: function (a) { say(L(t().chat).sug[+a]); },
    price: function (a) { t().tl = +a; go('tool'); }, book: function (a) { t().pend = +a; go('cal'); }, see: function (a) { phoneQuote(L(a)); },
    tog: function (a) { var o = t().tool; o[a] = o[a] ? 0 : 1; var b = view.querySelector('[data-f="g' + a + '"]'); b.setAttribute('aria-checked', !!o[a]); paint(); },
    pick: function (a) { a = a.split(','); t().tool[a[0]] = +a[1]; Array.prototype.forEach.call(view.querySelectorAll('.ca-pk button'), function (b, i) { b.setAttribute('aria-pressed', i === +a[1]); }); paint(); },
    spot: function (a) { var o = t().tool; o.spot = a; o.n = +SP[a][2]; render(); },
    quote: function () {
      var l = L(t().tl), o = t().tool, art = si === 1 ? iso(o, 1) : si === 0 ? '<div class="ca-plan">' + view.querySelector('.ca-room').outerHTML + '</div>' : view.querySelector('.ca-rec svg').outerHTML.replace(/caf/g, 'cag');
      l.q = { li: lines(), tot: total(), art: art }; l.val = l.q.tot; l.what = si === 0 ? 'Celebration, ' + o.g + ' guests' : si === 1 ? 'Garden room, ' + o.w + ' \u00d7 ' + o.d + 'm' : o.spot + ', ' + o.n + ' sessions';
      l.log.unshift('Sent the ' + s().q); l.st = 2; t().last = l.id; step(1); vi = 'pipe'; render('in'); phoneQuote(l);
    },
    yes: function (a) { var l = L(a); l.q.ok = 1; step(2); if (vi !== 'pipe') { vi = 'pipe'; render('in'); } l.log.unshift('Accepted your ' + s().q); move(l, 3, 1); toast(l.name + ' said yes. ' + gbp(l.q.tot) + ' ' + s().st[3].toLowerCase()); phoneQuote(l); },
    slot: function (a) { a = a.split('-'); var w = t(), l = L(w.pend); if (!l) { l = w.leads.filter(function (x) { return x.st < 3 && !w.ev.some(function (e) { return e.who === x.name; }); })[0] || w.leads[0]; } w.ev.push({ id: ++uid, c: +a[0], r: +a[1], h: 1, k: si === 1 ? 0 : 0, who: l.name }); booked(l, s().rows[a[1]] + (si === 1 ? ' with ' : ', ') + s().cols[a[0]]); },
    date: function (a) { var w = t(), x = w.dates[a], n = a.split('-'), dt = n[1] + ' ' + MO[n[0]]; if (x) { toast(dt + ': ' + (x[0] > 1 ? 'booked, ' : 'held for ') + x[1]); return; } var l = L(w.pend); if (l) { w.dates[a] = [2, l.name]; booked(l, dt); } else { l = w.leads.filter(function (y) { return y.st < 3; })[0] || w.leads[0]; w.dates[a] = [1, l.name]; l.log.unshift('Holding ' + dt); render(); toast(dt + ' held for ' + l.name, function () { delete w.dates[a]; render(); }, 'Undo'); } var b = view.querySelector('[data-a="' + a + '"]'); if (b) b.classList.add('pop'); },
    time: function (a) { a = a.split(','); var l = L(a[0]), m = side.querySelector('.ca-tm'), k = s().st[1]; l.msg.push([0, a[1] + ' please'], [1, 'Lovely, you\u2019re booked in for ' + a[1] + '.', 'Sent by itself']); m.outerHTML = '<p class="r">' + a[1] + ' please</p><p class="q">Lovely, you\u2019re booked in for ' + a[1] + '.</p>'; move(l, 1, 1); l.log[0] = k + ' booked, ' + a[1]; toast(l.name + ' picked ' + a[1]); },
    ev: function (a) { evPanel(t().ev.filter(function (e) { return e.id === +a; })[0]); },
    cancel: function (a) { var w = t(), e = w.ev.filter(function (x) { return x.id === +a; })[0]; w.ev.splice(w.ev.indexOf(e), 1); shut(); render('flip'); if (!s().wait) { toast(e.who + ' taken off the board', function () { if (free(e.c, e.r, e.h)) w.ev.push(e); render('flip'); }, 'Undo'); return; } toast('Space offered to ' + w.leads.length + ' people waiting'); var n = s().wait[(w.wn = (w.wn || 0) + 1) % 3]; later(function () { if (!free(e.c, e.r, e.h)) return; w.ev.push({ id: ++uid, c: e.c, r: e.r, h: e.h, k: e.k, who: n }); if (vi === 'cal') render('flip'); toast(n + ' took the space. Diary full again.'); }, 2600); },
    brand: function () { brandPanel(); }, col: function (a) { brand.c = +a; render(); brandPanel(); var e = side.querySelector('[data-f="c' + a + '"]'); if (e) e.focus(); },
    copy: function () { var u = addr(), ok = function () { toast('Link copied'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { prompt('Copy this link', u); }); else prompt('Copy this link', u); },
    biz: function (a) { sw(+a); }, nogd: function () { guide.off = 1; chrome(); },
    gtool: function () { if (L(t().last)) t().tl = t().last; go('tool'); }, gsee: function () { var l = L(t().last); if (l && l.q) phoneQuote(l); else go('tool'); }, gbook: function () { t().pend = t().last || t().leads[0].id; go('cal'); }, own: function () { location.href = '/contact'; }, close: function () { close(); },
    start: function (a) { var i = sheet.querySelector('input'); brand.n = i.value.trim(); si = +a; vi = 'today'; sheet.classList.add('off'); setTimeout(function () { sheet.hidden = true; }, still ? 0 : 500); render('in'); win.classList.add('up'); }
  };
  function say(x) { var l = L(t().chat); x = x.trim(); if (!x || !l) return; l.msg.push([1, x]); l.log.unshift('You replied'); l.sug = l.sug.filter(function (y) { return y !== x; }); if (!l.sug.length) l.sug = ['Shall I book you in?']; var nx = l.nx; render(); if (!nx) return; l.nx = ''; later(function () { l.ty = 1; if (vi === 'inbox') render(); }, 700); later(function () { l.ty = 0; l.msg.push([0, nx]); if (vi === 'inbox') render(); else { l.un = true; chrome(); toast('New message from ' + l.name); } }, 2300); }
  function sw(i) { if (i === si) return; tmr.forEach(clearTimeout); tmr = []; shut(); si = i; guide.s = 0; if (T[i]) { T[i].leads.forEach(function (l) { l.ty = 0; }); } if (!still && win.animate) win.animate([{ transform: 'scale(.975)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1)' }); render('in'); }

  /* ---------- dragging: mouse straight away, touch after a short hold ---------- */
  var dr = null, skip = 0;
  function down(e) { var c = e.target.closest && e.target.closest('[data-drag]'); if (!c || e.button) return; dr = { el: c, x: e.clientX, y: e.clientY, id: e.pointerId, on: 0 }; if (e.pointerType !== 'mouse') dr.t = setTimeout(function () { if (dr && !dr.on) lift(); }, 240); }
  function lift() { var r = dr.el.getBoundingClientRect(), g = dr.el.cloneNode(true); dr.on = 1; g.removeAttribute('data-id'); g.className += ' ca-gh'; g.style.cssText += ';left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; root.appendChild(g); dr.g = g; dr.el.classList.add('ca-lift'); root.classList.add('ca-dragging'); if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) { } }
  function mv(e) {
    if (!dr || e.pointerId !== dr.id) return; var x = e.clientX - dr.x, y = e.clientY - dr.y;
    if (!dr.on) { if (Math.abs(x) + Math.abs(y) < 7) return; if (e.pointerType === 'mouse') lift(); else { clearTimeout(dr.t); dr = null; return; } }
    dr.g.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + Math.max(-5, Math.min(5, x / 30)) + 'deg) scale(1.03)';
    var u = d.elementFromPoint(e.clientX, e.clientY), z = u && u.closest('[data-drop]'); if (z !== dr.z) { if (dr.z) dr.z.classList.remove('ca-over'); if (z) z.classList.add('ca-over'); dr.z = z; }
    var pl = view.querySelector('.ca-pl'); if (pl) { var r = pl.getBoundingClientRect(); if (e.clientX > r.right - 36) pl.scrollLeft += 9; else if (e.clientX < r.left + 36) pl.scrollLeft -= 9; }
  }
  function up(e) {
    if (!dr || e.pointerId !== dr.id) return; clearTimeout(dr.t); var q = dr; dr = null; if (!q.on) return; skip = performance.now();
    var k = q.el.getAttribute('data-drag'), z = e.type === 'pointerup' && q.z && q.z.getAttribute('data-drop'), r = q.g.getBoundingClientRect(); q.g.remove(); root.classList.remove('ca-dragging'); q.el.classList.remove('ca-lift'); if (q.z) q.z.classList.remove('ca-over');
    var land = function () { var n = view.querySelector('[data-id="' + k + '"]'); if (!n || !n.animate || still) return; var b = n.getBoundingClientRect(); n.getAnimations && n.getAnimations().forEach(function (a) { a.cancel(); }); n.animate([{ transform: 'translate(' + (r.left - b.left) + 'px,' + (r.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.200,.4,1)' }); };
    if (k[0] === 'l' && z && z[0] === 's') { move(L(k.slice(1)), +z.slice(1)); land(); }
    else if (k[0] === 'e' && z && z[0] === 'c') { var a = z.slice(1).split('-'), v = t().ev.filter(function (x) { return x.id === +k.slice(1); })[0], c0 = v.c, r0 = v.r; if (+a[0] === c0 && +a[1] === r0) land(); else if (free(+a[0], +a[1], v.h, v.id)) { v.c = +a[0]; v.r = +a[1]; render('flip'); land(); toast(v.who + ' moved to ' + s().rows[v.r] + '. They\u2019ve been told.', function () { v.c = c0; v.r = r0; render('flip'); }, 'Undo'); } else { land(); toast('That clashes, so nothing moved'); } }
    else land();
  }

  // the same flowing silk as the page behind
  function silk(cv) {
    var gl = !still && cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return function () { };
    var sh = function (ty, x) { var o = gl.createShader(ty); gl.shaderSource(o, x); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform float t,r;uniform vec3 A,B,C;void main(){vec2 p=(v-.5)*vec2(r,1.)*2.2;p=mat2(.82,-.57,.57,.82)*p;for(float i=1.;i<4.;i++){p.x+=.55/i*sin(i*1.5*p.y+t*.22+i*1.7);p.y+=.38/i*cos(i*1.3*p.x+t*.17+i);}float f=sin(p.x*1.6+p.y*2.4);float g=pow(.5+.5*f,2.);float h=pow(.5+.5*sin(p.y*4.2+p.x*1.1),9.);vec3 c=mix(A,B,g);c+=C*h*.24*g;c*=.72+.4*(1.-length(v-.5));gl_FragColor=vec4(c,1.);}'));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return function () { };
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['t', 'r', 'A', 'B', 'C'].forEach(function (u) { U[u] = gl.getUniformLocation(p, u); }); var cur = col()[2].map(function (c) { return c.slice(); }), on = true, last = 0;
    requestAnimationFrame(function fr(now) {
      if (!on) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return; } requestAnimationFrame(fr); if (now - last < 40 || d.hidden) return; last = now;
      var w = Math.min(460, cv.clientWidth), h = Math.round(w * cv.clientHeight / Math.max(1, cv.clientWidth)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      col()[2].forEach(function (c, i) { c.forEach(function (x, j) { cur[i][j] += (x - cur[i][j]) * .07; }); });
      gl.uniform1f(U.t, now / 1000); gl.uniform1f(U.r, w / h); gl.uniform3fv(U.A, cur[0]); gl.uniform3fv(U.B, cur[1]); gl.uniform3fv(U.C, cur[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!cv.style.opacity) cv.style.opacity = 1;
    });
    return function () { on = false; };
  }

  function css(cb) { if (d.getElementById('ca-css')) return cb(); var l = d.createElement('link'), done = 0, f = function () { if (!done) { done = 1; cb(); } }; l.id = 'ca-css'; l.rel = 'stylesheet'; l.href = BASE + 'crm-app.min.css'; l.onload = l.onerror = f; setTimeout(f, 4000); d.head.appendChild(l); }
  function open(o) { o = o || {}; if (root) return; css(function () { if (!root) build(o); }); }
  function build(o) {
    full = !!o.page; var q = o.b; si = Math.max(0, S.map(function (x) { return x.key; }).indexOf(q)); vi = o.v || 'today'; brand = { n: (o.n || '').slice(0, 26), c: o.c >= 0 && o.c < C.length ? +o.c : -1 }; T = {}; guide = { s: 0, off: 0 }; back = d.activeElement;
    var ask = full && !q; root = d.createElement('div'); root.className = 'ca'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Example CRM');
    root.innerHTML = '<canvas aria-hidden="true"></canvas><div class="ca-out"><div class="ca-top0"><b>Example CRM</b><div class="ca-sk" role="group" aria-label="Type of business">' + S.map(function (x, i) { return '<button type="button" data-do="biz" data-a="' + i + '">' + x.t + '</button>'; }).join('') + '</div><button type="button" class="ca-mk" data-do="brand" aria-label="Make it yours">' + ic('brush') + '<span>Make it yours</span></button><button type="button" class="ca-ib" data-do="close" aria-label="' + (full ? 'Leave the demo' : 'Close') + '">' + ic('x') + '</button></div>' +
      '<div class="ca-mid"><div class="ca-w"><div class="ca-hd"><i class="ca-lo" aria-hidden="true"></i><b class="ca-nm"></b><nav class="ca-nv" aria-label="CRM screens"></nav><button type="button" class="ca-b1" data-do="new" aria-label="Send a test enquiry">' + ic('plus') + '<span>Test enquiry</span></button></div><div class="ca-gd"></div><div class="ca-v"></div><div class="ca-to" role="status"></div></div><aside class="ca-side" hidden></aside></div></div>' +
      '<div class="ca-start"' + (ask ? '' : ' hidden') + '><h1>What do you do?</h1><p>Pick one and have a play. It\u2019s a working system, full of made-up customers.</p><label>Your business name<input maxlength="26" placeholder="Optional" autocomplete="organization"></label><div>' + S.map(function (x, i) { return '<button type="button" data-do="start" data-a="' + i + '" style="--s:' + C[x.col][1] + ';--i:' + i + '">' + ic(x.ti) + '<b>' + x.h + '</b><span>' + x.hs + '</span></button>'; }).join('') + '</div></div>';
    d.body.appendChild(root); win = root.querySelector('.ca-w'); view = root.querySelector('.ca-v'); bar = root.querySelector('.ca-gd'); side = root.querySelector('.ca-side'); toastEl = root.querySelector('.ca-to'); sheet = root.querySelector('.ca-start');
    Array.prototype.forEach.call(d.body.children, function (e) { if (e !== root && !e.inert) { e.inert = true; e.setAttribute('data-ca', ''); } }); d.documentElement.classList.add('ca-open');
    root.addEventListener('click', function (e) { if (performance.now() - skip < 90) { e.preventDefault(); return; } var b = e.target.closest('[data-do]'); if (b) A[b.getAttribute('data-do')](b.getAttribute('data-a')); });
    root.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-do]')) { e.preventDefault(); A[e.target.getAttribute('data-do')](e.target.getAttribute('data-a')); } if (e.key === 'Escape') { if (side.classList.contains('on')) shut(); else if (!full) close(); } });
    root.addEventListener('input', function (e) { var x = e.target; if (x.type === 'range') { t().tool[x.dataset.k] = +x.value; x.style.setProperty('--v', (x.value - x.min) / (x.max - x.min)); view.querySelector('[data-v="' + x.dataset.k + '"]').textContent = x.value + x.dataset.u; paint(); } else if (x.name === 'bn') { brand.n = x.value.trim(); chrome(); } });
    root.addEventListener('change', function (e) { if (e.target.dataset.f === 'for') t().tl = +e.target.value; });
    root.addEventListener('submit', function (e) { e.preventDefault(); var f = e.target; if (f.classList.contains('ca-ef')) phoneSent(f.elements.n.value.trim() || 'Jordan', s().ne[3][+f.elements.q.value]); else if (f.classList.contains('ca-nt')) { var v = f.elements.m.value.trim(), l = L(t().lead); if (v) { l.log.unshift('Note: ' + v); lead(l); side.querySelector('[data-f=note]').focus(); } } else say(f.elements.m.value); });
    root.addEventListener('pointerdown', down); root.addEventListener('pointermove', mv); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); root.addEventListener('touchmove', function (e) { if (dr && dr.on) e.preventDefault(); }, { passive: false }); root.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-drag]')) e.preventDefault(); });
    render('in'); runSilk = silk(root.querySelector('canvas')); if (!ask) win.classList.add('up');
    if (o.from && !still && root.animate) { var r = o.from; root.animate([{ clipPath: 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, innerWidth - r.right) + 'px ' + Math.max(0, innerHeight - r.bottom) + 'px ' + Math.max(0, r.left) + 'px round 32px)' }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: 620, easing: 'cubic-bezier(.3,.9,.2,1)' }); }
    if (!full) { history.pushState({ ca: 1 }, ''); pushed = true; }
    root.tabIndex = -1; root.focus({ preventScroll: true });
  }
  function close(pop) { if (full) { location.href = '/crm-systems'; return; } if (!root) return; if (!pop && pushed) { history.back(); return; } pushed = false; tmr.forEach(clearTimeout); tmr = []; runSilk(); var r = root; root = null; d.documentElement.classList.remove('ca-open'); Array.prototype.forEach.call(d.querySelectorAll('[data-ca]'), function (e) { e.inert = false; e.removeAttribute('data-ca'); }); if (still || !r.animate) r.remove(); else r.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { r.remove(); }; if (back && back.focus) back.focus({ preventScroll: true }); }
  window.addEventListener('popstate', function () { if (root && !full) close(true); });
  window.FnlCRM = { open: open };
  if (/^\/crm-systems-demo\/?$/.test(location.pathname) || window.FNL_CRM_PAGE) { var go0 = function () { var u = new URLSearchParams(location.search); open({ page: 1, b: u.get('b'), n: u.get('n'), c: u.has('c') ? parseInt(u.get('c'), 10) : -1 }); }; if (d.body) go0(); else d.addEventListener('DOMContentLoaded', go0); }
})();
