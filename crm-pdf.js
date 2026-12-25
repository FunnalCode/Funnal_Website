/* Funnal example CRMs: the printed side. Builds a real A4 PDF in the browser (own fonts, logo, photo and colours for each
   business) and the same page as a picture to preview. Nothing is uploaded. Loaded only when somebody opens a quote. */
(function () {
  var d = document, me = d.currentScript && d.currentScript.src, BASE = me ? me.replace(/[^/]*$/, '') : '/';
  var FAM = { venues: ['Ca Cormorant', 500, 'Ca DM Sans'], trades: ['Ca Mona', 600, 'Ca Mona'], wellness: ['Ca Figtree', 500, 'Ca Figtree'], shops: ['Ca Cormorant', 400, 'Ca Inter'], solo: ['Ca Urbanist', 300, 'Ca Urbanist'] };
  var W = 595.28, H = 841.89, M = 48, fonts = {}, pics = {};

  /* ---------- colour ---------- */
  var rgb = function (h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var hex = function (c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); };
  var mix = function (a, b, k) { a = rgb(a); b = rgb(b); return hex(a.map(function (v, i) { return v + (b[i] - v) * k; })); };

  /* ---------- fonts and photos, fetched once ---------- */
  function font(key) {
    return fonts[key] || (fonts[key] = fetch(BASE + 'assets/pdf/' + key + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (f) {
      Object.keys(f).forEach(function (k) { var s = atob(f[k].b), a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); f[k].bytes = a; f[k].b = 0; }); return f;
    }).catch(function (e) { delete fonts[key]; throw e; }));
  }
  function load(url) {
    return pics[url] || (pics[url] = new Promise(function (ok) { var i = new Image(), t = setTimeout(function () { ok(null); delete pics[url]; }, 9000); i.crossOrigin = 'anonymous'; i.onload = function () { clearTimeout(t); ok(i); }; i.onerror = function () { clearTimeout(t); ok(null); delete pics[url]; }; i.src = url; }));
  }
  function jpeg(w, h, draw) { // paint something, keep it as a photo the PDF can hold
    var c = d.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; draw(x, w, h);
    return new Promise(function (ok) { c.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok({ c: c, w: w, h: h, bytes: new Uint8Array(a) }); }); }, 'image/jpeg', .9); });
  }
  function cover(x, im, a, b, w, h) { if (!im) { x.fillStyle = '#c9c6c0'; x.fillRect(a, b, w, h); return; } var k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, a, b, w, h); }
  function fade(x, a, b, c, e, st) { var g = x.createLinearGradient(a, b, c, e); st.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function grade(x, w, h, sat, con) { try { var p = x.getImageData(0, 0, w, h), q = p.data, i, l; for (i = 0; i < q.length; i += 4) { l = q[i] * .3 + q[i + 1] * .59 + q[i + 2] * .11; q[i] = (l + (q[i] - l) * sat - 128) * con + 128; q[i + 1] = (l + (q[i + 1] - l) * sat - 128) * con + 128; q[i + 2] = (l + (q[i + 2] - l) * sat - 128) * con + 128; } x.putImageData(p, 0, 0); } catch (e) { } }

  /* ---------- a page is a list of marks, drawn twice: once as PDF, once as the preview ---------- */
  function Page(F, w, h) { this.F = F; this.w = w; this.h = h; this.pages = [[]]; this.ims = []; }
  Page.prototype = {
    put: function (o) { this.pages[this.pages.length - 1].push(o); }, next: function () { this.pages.push([]); },
    clean: function (s, f) { var c = this.F[f].c; return Array.from(String(s)).map(function (ch) { if (c[ch]) return ch; var b = ch.normalize('NFD')[0]; return c[b] ? b : ''; }).join(''); },
    wide: function (s, f, z, tr) { var F = this.F[f], n = 0, i; s = this.clean(s, f); for (i = 0; i < s.length; i++) n += F.c[s[i]][1] + (F.k[s[i] + s[i + 1]] || 0); return n * z / F.u + (tr || 0) * z * s.length; },
    wrap: function (s, f, z, max, tr) { var me = this, out = [], cur = ''; String(s).split(' ').forEach(function (w) { while (me.wide(w, f, z, tr) > max && w.length > 1) { var n = w.length; while (n > 1 && me.wide(w.slice(0, n), f, z, tr) > max) n--; if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, n)); w = w.slice(n); } var t = cur ? cur + ' ' + w : w; if (me.wide(t, f, z, tr) > max) { out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out; },
    t: function (x, y, s, f, z, c, al, tr) { s = this.clean(s, f); var n = al ? this.wide(s, f, z, tr) : 0; this.put({ k: 't', x: x - (al === 'r' ? n : al === 'c' ? n / 2 : 0), y: y, s: s, f: f, z: z, c: c, tr: tr || 0 }); },
    box: function (x, y, w, h, c, r) { this.put({ k: 'b', x: x, y: y, w: w, h: h, c: c, r: r || 0 }); },
    line: function (x, y, x2, y2, c, w) { this.put({ k: 'l', x: x, y: y, x2: x2, y2: y2, c: c, w: w || .6 }); },
    pic: function (im, x, y, w, h, r) { if (this.ims.indexOf(im) < 0) this.ims.push(im); this.put({ k: 'i', im: im, x: x, y: y, w: w, h: h, r: r || 0 }); },
    curve: function (pts, c, w, shut) { this.put({ k: 'm', p: [{ p: pts, z: !!shut }], x: 0, y: 0, z: 1, c: c, w: w || 0, cap: 1, fill: !w }); },
    word: function (d, x, y, h, c) { var z = h / d[2]; this.put({ k: 'm', p: d.p || (d.p = shapes([{ d: d[0] }])), x: x, y: y, z: z, c: c, w: 0, fill: 1 }); return d[1] * z; }, // a name that's drawn rather than typed
    mark: function (m, x, y, z, c) { this.put({ k: 'm', p: shapes(m.d), x: x, y: y, z: z / 48, c: c, w: m.w, cap: m.cap, fill: !m.w }); }
  };
  function shapes(list) { // the logo's lines as points: straight edges exactly, curves sampled finely
    var out = []; list.forEach(function (q) {
      (q.r ? ['M' + (q.x - q.r) + ' ' + q.y + 'a' + q.r + ' ' + q.r + ' 0 1 1 ' + 2 * q.r + ' 0a' + q.r + ' ' + q.r + ' 0 1 1 ' + -2 * q.r + ' 0z'] : q.d.split(/(?=M)/)).forEach(function (s) {
        var pts = [], end = /z\s*$/i.test(s), x = 0, y = 0;
        if (/^[MLHVhvlz\d\s.,-]+$/.test(s)) { (s.match(/[a-zA-Z][^a-zA-Z]*/g) || []).forEach(function (c) { var n = (c.slice(1).match(/-?\d*\.?\d+/g) || []).map(Number), k = c[0], i; if (k === 'M' || k === 'L') for (i = 0; i < n.length; i += 2) pts.push([x = n[i], y = n[i + 1]]); else if (k === 'l') for (i = 0; i < n.length; i += 2) pts.push([x += n[i], y += n[i + 1]]); else n.forEach(function (v) { if (k === 'H') x = v; if (k === 'h') x += v; if (k === 'V') y = v; if (k === 'v') y += v; pts.push([x, y]); }); }); }
        else { var e = d.createElementNS('http://www.w3.org/2000/svg', 'path'), L, i, p; e.setAttribute('d', s); L = e.getTotalLength(); for (i = 0; i <= L * 5; i++) { p = e.getPointAtLength(Math.min(L, i / 5)); pts.push([p.x, p.y]); } p = e.getPointAtLength(L); pts.push([p.x, p.y]); }
        if (pts.length) out.push({ p: pts, z: end });
      });
    }); return out;
  }

  /* ---------- as a PDF ---------- */
  function pdf(P, title, by) {
    var F = P.F, out = [], len = 0, at = [], n = function (v) { return (Math.round(v * 1000) / 1000).toString(); }, enc = function (s) { var a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
    var raw = function (a) { if (typeof a === 'string') a = enc(a); out.push(a); len += a.length; }, obj = function (i, s, bin) { at[i] = len; raw(i + ' 0 obj\n'); if (bin) { raw('<<' + s + '/Length ' + bin.length + '>>\nstream\n'); raw(bin); raw('\nendstream'); } else raw(s); raw('\nendobj\n'); };
    var u16 = function (s) { var o = 'FEFF'; for (var i = 0; i < s.length; i++) o += ('000' + s.charCodeAt(i).toString(16)).slice(-4); return '<' + o + '>'; }, x4 = function (v) { return ('000' + v.toString(16)).slice(-4); };
    var ks = Object.keys(F), id = 4, fid = {}, iid = [], pid = [], cid = []; ks.forEach(function (k) { fid[k] = id; id += 5; }); P.ims.forEach(function (_, i) { iid[i] = id++; }); P.pages.forEach(function (_, i) { pid[i] = id++; cid[i] = id++; });
    var paint = function (c, s) { return rgb(c).map(function (v) { return n(v / 255); }).join(' ') + (s ? ' RG ' : ' rg '); };
    var round = function (o) { var x = o.x, y = P.h - o.y - o.h, w = o.w, h = o.h, r = Math.min(o.r, w / 2, h / 2), k = r * .5523; return r ? n(x + r) + ' ' + n(y) + ' m ' + n(x + w - r) + ' ' + n(y) + ' l ' + [x + w - r + k, y, x + w, y + r - k, x + w, y + r].map(n).join(' ') + ' c ' + n(x + w) + ' ' + n(y + h - r) + ' l ' + [x + w, y + h - r + k, x + w - r + k, y + h, x + w - r, y + h].map(n).join(' ') + ' c ' + n(x + r) + ' ' + n(y + h) + ' l ' + [x + r - k, y + h, x, y + h - r + k, x, y + h - r].map(n).join(' ') + ' c ' + n(x) + ' ' + n(y + r) + ' l ' + [x, y + r - k, x + r - k, y, x + r, y].map(n).join(' ') + ' c h ' : [x, y, w, h].map(n).join(' ') + ' re '; };
    raw('%PDF-1.5\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(en-GB)/ViewerPreferences<</DisplayDocTitle true>>>>'); obj(2, '<</Type/Pages/Count ' + pid.length + '/Kids[' + pid.map(function (p) { return p + ' 0 R'; }).join(' ') + ']>>'); obj(3, '<</Title ' + u16(title) + '/Author ' + u16(by) + '/Creator ' + u16('Funnal') + '>>');
    ks.forEach(function (k) {
      var f = F[k], i = fid[k], e = function (v) { return Math.round(v * 1000 / f.u); }, nme = '/FNLCRM+' + f.n, ws = [], uni = [], seen = {}; Object.keys(f.c).forEach(function (c) { if (seen[f.c[c][0]]) return; seen[f.c[c][0]] = 1; ws.push(f.c[c][0] + '[' + e(f.c[c][1]) + ']'); uni.push('<' + x4(f.c[c][0]) + '><' + x4(c.charCodeAt(0)) + '>'); });
      var cm = '/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000><FFFF> endcodespacerange\n'; for (var j = 0; j < uni.length; j += 100) { var a = uni.slice(j, j + 100); cm += a.length + ' beginbfchar\n' + a.join('\n') + '\nendbfchar\n'; } cm += 'endcmap CMapName currentdict /CMap defineresource pop end end';
      obj(i, '<</Type/Font/Subtype/Type0/BaseFont' + nme + '/Encoding/Identity-H/DescendantFonts[' + (i + 1) + ' 0 R]/ToUnicode ' + (i + 4) + ' 0 R>>');
      obj(i + 1, '<</Type/Font/Subtype/CIDFontType2/BaseFont' + nme + '/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ' + (i + 2) + ' 0 R/CIDToGIDMap/Identity/DW 500/W[' + ws.join(' ') + ']>>');
      obj(i + 2, '<</Type/FontDescriptor/FontName' + nme + '/Flags 4/FontBBox[' + f.x.map(e).join(' ') + ']/ItalicAngle 0/Ascent ' + e(f.a) + '/Descent ' + e(f.d) + '/CapHeight 700/StemV 80/FontFile2 ' + (i + 3) + ' 0 R>>'); obj(i + 3, '/Length1 ' + f.bytes.length, f.bytes); obj(i + 4, '', enc(cm));
    });
    P.ims.forEach(function (im, i) { obj(iid[i], '/Type/XObject/Subtype/Image/Width ' + im.w + '/Height ' + im.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode', im.bytes); });
    P.pages.forEach(function (ops, i) {
      var s = ''; ops.forEach(function (o) {
        if (o.k === 'b') s += paint(o.c) + round(o) + 'f\n';
        else if (o.k === 'l') s += paint(o.c, 1) + n(o.w) + ' w ' + n(o.x) + ' ' + n(P.h - o.y) + ' m ' + n(o.x2) + ' ' + n(P.h - o.y2) + ' l S\n';
        else if (o.k === 'i') s += 'q ' + round(o) + 'W n ' + [o.w, 0, 0, o.h, o.x, P.h - o.y - o.h].map(n).join(' ') + ' cm /I' + P.ims.indexOf(o.im) + ' Do Q\n';
        else if (o.k === 'm') s += 'q ' + paint(o.c, !o.fill) + (o.fill ? '' : n(o.w * o.z) + ' w ' + (o.cap ? '1 J 1 j ' : '0 J 0 j ')) + o.p.map(function (q) { return q.p.map(function (p, j) { return n(o.x + p[0] * o.z) + ' ' + n(P.h - o.y - p[1] * o.z) + (j ? ' l' : ' m'); }).join(' ') + (q.z ? ' h' : ''); }).join(' ') + (o.fill ? ' f*' : ' S') + ' Q\n';
        else if (o.s) { var f = F[o.f], t = '<', j; for (j = 0; j < o.s.length; j++) { t += x4(f.c[o.s[j]][0]); var kn = f.k[o.s[j] + o.s[j + 1]]; if (kn) t += '>' + n(-kn * 1000 / f.u) + '<'; } s += 'BT /' + o.f + ' ' + n(o.z) + ' Tf ' + n(o.tr * o.z) + ' Tc ' + paint(o.c) + n(o.x) + ' ' + n(P.h - o.y) + ' Td [' + t + '>] TJ ET\n'; }
      });
      obj(pid[i], '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + n(P.w) + ' ' + n(P.h) + ']/Resources<</Font<<' + ks.map(function (k) { return '/' + k + ' ' + fid[k] + ' 0 R'; }).join('') + '>>/XObject<<' + iid.map(function (v, j) { return '/I' + j + ' ' + v + ' 0 R'; }).join('') + '>>>>/Contents ' + cid[i] + ' 0 R>>'); obj(cid[i], '', enc(s));
    });
    var xr = len; raw('xref\n0 ' + id + '\n0000000000 65535 f \n'); for (var i = 1; i < id; i++) raw(('000000000' + at[i]).slice(-10) + ' 00000 n \n'); raw('trailer\n<</Size ' + id + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + xr + '\n%%EOF\n');
    return new Blob(out, { type: 'application/pdf' });
  }

  /* ---------- as a picture ---------- */
  function shot(P, key, i, vw) {
    var r1 = window.devicePixelRatio || 1, c = d.createElement('canvas'), k = vw ? Math.min(3, vw * r1 * (r1 < 2 ? 2 : 1) / P.w) : 2, x = c.getContext('2d'), fm = FAM[key]; c.width = P.w * k; c.height = P.h * k; x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, P.w, P.h);
    var rr = function (o) { var r = Math.min(o.r, o.w / 2, o.h / 2); x.beginPath(); x.moveTo(o.x + r, o.y); x.arcTo(o.x + o.w, o.y, o.x + o.w, o.y + o.h, r); x.arcTo(o.x + o.w, o.y + o.h, o.x, o.y + o.h, r); x.arcTo(o.x, o.y + o.h, o.x, o.y, r); x.arcTo(o.x, o.y, o.x + o.w, o.y, r); x.closePath(); };
    P.pages[i].forEach(function (o) {
      x.save();
      if (o.k === 'b') { x.fillStyle = o.c; rr(o); x.fill(); } else if (o.k === 'l') { x.strokeStyle = o.c; x.lineWidth = o.w; x.beginPath(); x.moveTo(o.x, o.y); x.lineTo(o.x2, o.y2); x.stroke(); } else if (o.k === 'i') { rr(o); x.clip(); x.drawImage(o.im.c, o.x, o.y, o.w, o.h); }
      else if (o.k === 'm') { x.beginPath(); o.p.forEach(function (q) { q.p.forEach(function (p, j) { x[j ? 'lineTo' : 'moveTo'](o.x + p[0] * o.z, o.y + p[1] * o.z); }); if (q.z) x.closePath(); }); if (o.fill) { x.fillStyle = o.c; x.fill('evenodd'); } else { x.strokeStyle = o.c; x.lineWidth = o.w * o.z; if (o.cap) x.lineCap = x.lineJoin = 'round'; x.stroke(); } }
      else { x.fillStyle = o.c; x.font = (o.f === 'd' ? fm[1] : o.f === 's' ? 600 : 400) + ' ' + o.z + 'px "' + (o.f === 'd' ? fm[0] : fm[2]) + '",sans-serif'; if ('letterSpacing' in x) x.letterSpacing = o.tr * o.z + 'px'; x.fillText(o.s, o.x, o.y); }
      x.restore();
    }); return c;
  }

  /* ---------- the parts every quote shares ---------- */
  function head(P, q, x, y, x2, c, soft, z) { // logo, name, address; the number and date on the right
    if (q.ini) P.t(x, y + z * .66, q.ini, 'd', z * .82, c); else P.mark(q.mark, x, y - z * .1, z, c); var tx = x + (q.ini ? P.wide(q.ini, 'd', z * .82) : z) + 11, big = z * .62; if (q.word) P.word(q.word, tx, y - z * .06, z * .42, c); else P.t(tx, y + (q.at ? z * .37 : z * .62), q.name, 'd', big, c, 0, q.key === 'venues' || q.key === 'shops' ? 0 : -.02); if (q.at) P.t(tx, y + z * .37 + 14, q.at, 'r', 8.6, soft);
    P.t(x2, y + z * .37, q.no, 's', 9.4, c, 'r'); P.t(x2, y + z * .37 + 14, q.date, 'r', 8.6, soft, 'r');
  }
  function rows(P, q, y, o) { // the price list; runs on to a second page if somebody adds a lot of extras
    var x = o.x || M, x2 = o.x2 || W - M, st = o.step || 31; q.rows.forEach(function (r, i) {
      var ls = P.wrap(r[0], 'r', 10.6, x2 - x - 120); if (y + st + (ls.length - 1) * 14 > H - 96) { P.next(); head(P, q, M, 44, W - M, o.ink, o.soft, 26); y = 104; }
      ls.forEach(function (l, j) { P.t(x, y + st * .62 + j * 14, l, 'r', 10.6, o.ink); }); P.t(x2, y + st * .62, r[1], 'r', 10.6, r[1] === 'Included' ? o.soft : o.ink, 'r'); y += st + (ls.length - 1) * 14; if (!(o.last && i === q.rows.length - 1)) P.line(x, y, x2, y, o.rule, o.lw || .6);
    }); return y;
  }
  var room = function (P, q, y, need, o) { if (y + need > H - 60) { P.next(); head(P, q, M, 44, W - M, o.ink, o.soft, 26); return 112; } return y; };
  function sum(P, q, y, o) { P.t(o.x || M, y, q.total[0], 's', 11, o.ink); P.t(o.x2 || W - M, y + 3, q.total[1], 'd', o.z || 27, o.top || o.ink, 'r', o.tr || 0); return y; }
  function sign(P, q, y, o) { // somewhere to sign, when there's space left on the page
    var b = H - 104; if (y > b - 34) return; var w = (W - 2 * M - 26) * .64; P.line(M, b, M + w, b, o.ink, .6); P.line(M + w + 26, b, W - M, b, o.ink, .6); P.t(M, b + 13, 'Signed, ' + q.who, 'r', 8.6, o.soft); P.t(M + w + 26, b + 13, 'Date', 'r', 8.6, o.soft);
  }
  function foot(P, q, o) { P.pages.forEach(function (p, i) { var keep = P.pages; P.pages = keep.slice(0, i + 1); P.t(M, H - 36, q.name + (q.at ? ', ' + (q.key === 'shops' ? q.at.toLowerCase() : q.at) : ''), 'r', 8.2, o.soft); P.t(W - M, H - 36, (keep.length > 1 ? 'Page ' + (i + 1) + ' of ' + keep.length + '. ' : '') + 'An example by Funnal, with made-up prices.', 'r', 8.2, o.soft, 'r'); P.pages = keep; }); }
  function pays(P, q, y, o) { // two parts, side by side, under a thin rule
    var w = (W - 2 * M - 26) / 2; q.pay.forEach(function (p, i) { var x = M + i * (w + 26); P.line(x, y, x + w, y, o.ink, .8); P.t(x, y + 19, p[0], 'r', 9.2, o.soft); P.t(x, y + 46, p[1], o.pf || 'd', o.pz || 20, o.ink, 0, o.tr || 0); }); return y + 62;
  }
  var fit = function (P, s, z, max, tr) { while (z > 18 && P.wide(s, 'd', z, tr) > max) z -= 1; return z; };

  /* ---------- five businesses, five looks ---------- */
  var LOOK = {
    venues: function (P, q) { // the house at dusk across the top, the couple's names over it
      var o = { ink: mix(q.bg, '#000000', .1), soft: mix(q.bg, '#ffffff', .42), rule: mix(q.bg, '#ffffff', .86), z: 38, pz: 27, tr: -.01 }, dk = function (a) { return 'rgba(' + rgb(q.bg).join() + ',' + a + ')'; }, h = 326;
      return load(q.pic(1600, 880)).then(function (im) { return jpeg(1600, Math.round(1600 * h / W), function (x, w, hh) { cover(x, im, 0, 0, w, hh); x.globalCompositeOperation = 'color'; x.globalAlpha = .55; x.fillStyle = mix(q.bg, q.acc, .4); x.fillRect(0, 0, w, hh); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = dk(.24); x.fillRect(0, 0, w, hh); x.fillStyle = fade(x, 0, 0, 0, hh, [[0, dk(.8)], [.36, dk(.1)], [.5, dk(.14)], [1, dk(.94)]]); x.fillRect(0, 0, w, hh); }); }).then(function (im) {
        P.pic(im, 0, 0, W, h); head(P, q, M, 40, W - M, '#f8f6ef', mix(q.acc, '#ffffff', .4), 38); var z = fit(P, q.title, 56, W - 2 * M); P.t(M, h - 62, q.title, 'd', z, '#f8f6ef', 0, -.015); P.t(M, h - 30, q.sub, 'r', 11.4, mix(q.acc, '#ffffff', .5));
        var y = rows(P, q, h + 22, o); y = room(P, q, y, 150, o); y = sum(P, q, y + 34, o); y = pays(P, q, y + 32, o); P.t(M, y + 14, q.valid, 'r', 9.4, o.soft); sign(P, q, y + 14, o); foot(P, q, o);
      });
    },
    trades: function (P, q) { // a painted band, the job in a wide photo, the total in the same paint
      var g = q.bg, o = { ink: '#14251e', soft: '#59665f', rule: '#d9dfdb', z: 26, pz: 19, tr: -.03 }, h = 188;
      return load(q.pic(1600, 720)).then(function (im) { return jpeg(1600, Math.round(1600 * 176 / (W - 2 * M)), function (x, w, hh) { cover(x, im, 0, 0, w, hh); }); }).then(function (im) {
        P.box(0, 0, W, h + 62, g); head(P, q, M, 40, W - M, '#ffffff', mix(q.acc, '#ffffff', .45), 30); P.t(M, 126, q.title, 'd', fit(P, q.title, 36, W - 2 * M, -.03), '#ffffff', 0, -.03); P.t(M, 148, q.sub, 'r', 11.2, mix(q.acc, '#ffffff', .55));
        P.pic(im, M, 172, W - 2 * M, 176, 8); var y = rows(P, q, 364, o); y = room(P, q, y, 158, o); P.box(M, y + 14, W - 2 * M, 54, g, 8); P.t(M + 18, y + 45, q.total[0], 's', 11, '#ffffff'); P.t(W - M - 18, y + 50, q.total[1], 'd', 26, '#ffffff', 'r', -.03);
        y = pays(P, q, y + 88, o); P.t(M, y + 12, q.valid, 'r', 9.4, o.soft); sign(P, q, y + 12, o); foot(P, q, o);
      });
    },
    wellness: function (P, q) { // soft and centred, everything rounded
      var deep = mix(q.acc, '#07323a', .88), tint = mix(q.acc, '#ffffff', .82), o = { ink: '#16343a', soft: '#567076', rule: mix(q.acc, '#ffffff', .55), x: M + 24, x2: W - M - 24 }, w = W - 2 * M;
      return load(q.pic(1500, 660)).then(function (im) { return jpeg(1500, Math.round(1500 * 214 / w), function (x, a, b) { cover(x, im, 0, 0, a, b); }); }).then(function (im) {
        head(P, q, M, 40, W - M, deep, o.soft, 32); P.pic(im, M, 96, w, 214, 34); P.t(W / 2, 356, q.title, 'd', fit(P, q.title, 34, w, -.03), deep, 'c', -.03); P.t(W / 2, 378, q.sub, 'r', 11.4, o.soft, 'c');
        var n = q.rows.length, bh = n * 34 + 66, y = 402; if (y + bh < H - 130) P.box(M, y, w, bh, tint, 28); o.step = 34; y = rows(P, q, y + 8, o); y = room(P, q, y, 120, o); P.t(o.x, y + 33, q.total[0], 's', 11.4, deep); P.t(o.x2, y + 37, q.total[1], 'd', 27, deep, 'r', -.03); y += 74;
        var pw = (w - 12) / q.pay.length; if (q.pay.length > 1) pw = (w - 12) / 2; else pw = w; q.pay.forEach(function (p, i) { var x = M + i * (pw + 12); P.box(x, y, pw, 62, '#ffffff', 28); P.put({ k: 'b', x: x, y: y, w: pw, h: 62, c: i ? tint : deep, r: 28 }); P.t(x + 24, y + 25, p[0], 'r', 9.4, i ? o.soft : '#ffffff'); P.t(x + 24, y + 46, p[1], 'd', 18, i ? deep : '#ffffff', 0, -.02); });
        P.t(W / 2, y + 88, q.valid, 'r', 9.4, o.soft, 'c'); foot(P, q, o);
      });
    },
    shops: function (P, q) { // a celadon panel with the piece beside it, then hairlines and space
      var g = deep(q.acc), o = { ink: '#171f1c', soft: '#565d58', rule: '#d9dcd5', z: 25, top: '#171f1c', pz: 20, lw: .5 }, h = 252, ph = 292;
      return load(q.pic(1000, 1000)).then(function (im) { return jpeg(1060, Math.round(1060 * h / ph), function (x, w, hh) { cover(x, im, 0, 0, w, hh); }); }).then(function (im) {
        P.box(0, 0, W, 5, g); head(P, q, M, 40, W - M, o.ink, o.soft, 36); P.box(0, 98, W, h, q.acc); P.pic(im, W - ph, 98, ph, h); var z = 46, ls = P.wrap(q.title, 'd', z, W - ph - M - 22, -.017); if (ls.length > 2) { z = 34; ls = P.wrap(q.title, 'd', z, W - ph - M - 22, -.017); } var su = P.wrap(q.sub, 'r', 10.6, W - ph - M - 30);
        ls.forEach(function (l, i) { P.t(M, 98 + h - 34 - su.length * 15 - (ls.length - 1 - i) * z * .96, l, 'd', z, o.ink, 0, -.017); }); su.forEach(function (l, i) { P.t(M, 98 + h - 24 - (su.length - 1 - i) * 15, l, 'r', 10.6, '#37423c'); });
        var y = rows(P, q, 98 + h + 16, o); y = room(P, q, y, 170, o); P.box(M, y + 12, W - 2 * M, 48, q.acc); P.t(M + 16, y + 40, q.total[0], 's', 11, o.ink); P.t(W - M - 16, y + 44.500, q.total[1], 's', 21, o.ink, 'r', -.02);
        y = pays(P, q, y + 84, { ink: o.ink, soft: o.soft, pz: 16, pf: 's', tr: -.02 }); P.t(M, y + 12, q.valid, 'r', 9.4, o.soft); sign(P, q, y + 12, o); foot(P, q, o);
      });
    },
    solo: function (P, q) { // one calm rounded panel, very light type
      var o = { ink: '#2b3646', soft: '#66717f', rule: '#dde2e8', z: 32, pz: 23, tr: -.03 }, px = 24, pw = W - 48, ph = 278;
      return load(q.pic(900, 900)).then(function (im) { return jpeg(1640, Math.round(1640 * ph / pw), function (x, w, hh) { x.fillStyle = fade(x, 0, 0, 0, hh, [[0, '#5b6c84'], [1, '#48576e']]); x.fillRect(0, 0, w, hh); var g = x.createRadialGradient(w, hh, 0, w, hh, w * .7), c = rgb(q.acc).join(','); g.addColorStop(0, 'rgba(' + c + ',.42)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.fillRect(0, 0, w, hh); }).then(function (a) { return jpeg(900, 780, function (x, w, hh) { cover(x, im, 0, 0, w, hh); }).then(function (b) { return [a, b]; }); }); }).then(function (im) {
        P.pic(im[0], px, px, pw, ph, 30); head(P, q, M, 48, W - M, '#ffffff', '#dfe6ef', 30); P.pic(im[1], W - M - 196, 108, 196, 170, 22); var ls = P.wrap(q.title, 'd', 42, 270, -.035), z = 42; if (ls.length > 2) { z = 32; ls = P.wrap(q.title, 'd', z, 270, -.035); } ls.forEach(function (l, i) { P.t(M, 246 - (ls.length - 1 - i) * z * 1.02, l, 'd', z, '#ffffff', 0, -.035); }); P.wrap(q.sub, 'r', 11, 270).slice(0, 2).forEach(function (l, i) { P.t(M, 270 + i * 14, l, 'r', 11, '#e6ecf3'); });
        var y = rows(P, q, px + ph + 20, o); y = room(P, q, y, 150, o); y = sum(P, q, y + 36, o); y = pays(P, q, y + 34, o); P.t(M, y + 14, q.valid, 'r', 9.4, o.soft); sign(P, q, y + 14, o); foot(P, q, o);
      });
    }
  };
  // the darker partner of a brand colour, for lines and small type
  function deep(c) { return { '#c2e2d0': '#245341', '#f1d3cb': '#7c3a33', '#cbdae6': '#2f4c66', '#ebd9b4': '#6c4c14' }[String(c).toLowerCase()] || mix(c, '#101815', .72); }
  /* the shop's sales on one page: the number, the line, then what sold and when */
  function report(P, q) {
    var g = deep(q.acc), ink = '#171f1c', soft = '#565d58', rule = '#d9dcd5', w = W - 2 * M, y, i, n = q.c.length - 1, hi = Math.max(q.c[n], q.l[n], 1) * 1.04, cx = M, cy = 262, ch = 150, X = function (j) { return cx + w * j / n; }, Y = function (v) { return cy + ch - ch * v / hi; }, pt = function (a) { return a.map(function (v, j) { return [X(j), Y(v)]; }); };
    P.box(0, 0, W, 5, g); q.no = q.date; q.date = q.sub; head(P, q, M, 40, W - M, ink, soft, 36);
    P.t(M, 134, q.title, 'd', 40, ink, 0, -.017); P.t(M, 188, q.tot, 's', 42, ink, 0, -.04); P.t(M, 212, q.up, 's', 10.8, g);
    P.line(W - M - 146, 208.500, W - M - 130, 208.500, g, 1.6); P.t(W - M - 124, 212, 'This year', 'r', 9.4, soft); P.line(W - M - 65, 208.500, W - M - 49, 208.500, '#9aa69f', 1.2); P.t(W - M, 212, 'Last year', 'r', 9.4, soft, 'r');
    q.tk.forEach(function (k) { if (k[0] >= hi) return; P.line(cx, Y(k[0]), cx + w, Y(k[0]), '#e6e8e2', .5); }); P.curve(pt(q.c).concat([[cx + w, cy + ch], [cx, cy + ch]]), mix(q.acc, '#ffffff', .5), 0, 1); P.line(cx, cy + ch, cx + w, cy + ch, rule, .7); P.curve(pt(q.l), '#9aa69f', 1.1); P.curve(pt(q.c), g, 1.8);
    q.tk.forEach(function (k) { if (k[0] < hi) P.t(cx, Y(k[0]) - 4, k[1], 'r', 8.4, soft); }); P.t(cx, cy + ch + 15, q.from, 'r', 9, soft); P.t(cx + w, cy + ch + 15, q.to, 'r', 9, soft, 'r');
    y = cy + ch + 34; P.box(M, y, w, 58, q.acc); q.nums.forEach(function (x, j) { P.t(M + 16 + j * w / 3, y + 23, x[0], 'r', 9.4, '#37423c'); P.t(M + 16 + j * w / 3, y + 45, x[1], 's', 17, ink, 0, -.02); });
    y += 88; var c2 = M + w * .56, w1 = w * .5, w2 = w * .44, h2 = function (x, t) { P.t(x, y, t, 's', 10.6, ink); }; h2(M, 'What sold'); h2(c2, 'Month by month'); y += 9;
    var a = y; q.ps.slice(0, 11).forEach(function (r) { P.line(M, a, M + w1, a, rule, .5); P.t(M, a + 14.500, r[0], 'r', 9.8, ink); P.t(M + w1 - 88, a + 14.500, r[1], 'r', 9.8, soft, 'r'); P.t(M + w1, a + 14.500, r[2], 'r', 9.8, ink, 'r'); a += 21; }); P.line(M, a, M + w1, a, rule, .5);
    var b = y, top = Math.max.apply(0, q.ms.map(function (x) { return x[1]; })) || 1; q.ms.forEach(function (r) { P.line(c2, b, c2 + w2, b, rule, .5); P.t(c2, b + 11, r[0], 'r', 8.8, ink); P.box(c2 + 58, b + 5.200, Math.max(.5, (w2 - 58 - 62) * r[1] / top), 5, r[1] === top ? g : q.acc); P.t(c2 + w2, b + 11, r[2], 'r', 8.8, ink, 'r'); b += 15.400; }); P.line(c2, b, c2 + w2, b, rule, .5); P.t(c2, b + 21, 'Where sales came from', 's', 10.6, ink);
    y = b + 36; q.cs.forEach(function (r, j) { P.t(c2 + j * w2 / 3, y, r[0], 'r', 8.4, soft); P.t(c2 + j * w2 / 3, y + 13, r[1], 's', 9.4, ink); });
    foot(P, q, { soft: soft });
  }

  /* a 4 by 6 inch parcel label, with a barcode that scans */
  var C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn', O: 'wnnnwnnwn', R: 'wnnnnnwwn' };
  function label(P, q) {
    var w = P.w, m = 22, x, k, tot = 0, code = '*' + q.code + '*', u; for (k = 0; k < code.length; k++) tot += 9 + 3 * 1.5 + 1; // three wide bars in each letter
    P.box(0, 0, w, 74, q.acc); if (q.ini) P.t(m, 47, q.ini, 'd', 27, '#171f1c'); else P.mark(q.mark, m, 18, 38, '#171f1c'); if (q.word) P.word(q.word, m + 48, 27, 20, '#171f1c'); else P.t(m + (q.ini ? P.wide(q.ini, 'd', 27) : 38) + 11, 46, q.name, 'd', 27, '#171f1c');
    P.t(m, 104, 'Deliver to', 'r', 9.4, '#565d58'); var ls = P.wrap(q.to, 'd', 38, w - 2 * m), y = 142; ls.forEach(function (l, i) { P.t(m, y + i * 36, l, 'd', 38, '#171f1c', 0, -.015); }); y += (ls.length - 1) * 36; P.t(m, y + 25, q.city, 'r', 15, '#171f1c');
    y = 236; P.line(m, y, w - m, y, '#171f1c', .8); [['Order', q.num], ['Sent', q.date], ['Service', 'Insured, signed for']].forEach(function (r, i) { P.t(m, y + 21 + i * 19, r[0], 'r', 10, '#565d58'); P.t(w - m, y + 21 + i * 19, r[1], 's', 10, '#171f1c', 'r'); }); P.line(m, y + 72, w - m, y + 72, '#171f1c', .8);
    u = (w - 2 * m) / tot; x = m; code.split('').forEach(function (c) { C39[c].split('').forEach(function (b, i) { var bw = b === 'w' ? u * 2.5 : u; if (i % 2 === 0) P.box(x, 322, bw, 62, '#000000'); x += bw; }); x += u; });
    P.t(w / 2, 402, q.code, 's', 11, '#171f1c', 'c', .12); P.t(w / 2, 420, 'An example by Funnal. Not a real parcel.', 'r', 7.6, '#565d58', 'c');
  }

  function make(q) {
    return font(q.key).then(function (F) {
      var fm = FAM[q.key], P = new Page(F, q.label ? 288 : W, q.label ? 432 : H), wait = d.fonts && d.fonts.load ? Promise.all([d.fonts.load(fm[1] + ' 20px "' + fm[0] + '"'), d.fonts.load('400 12px "' + fm[2] + '"'), d.fonts.load('600 12px "' + fm[2] + '"')]).catch(function () { }) : 0;
      return Promise.all([q.label ? label(P, q) : q.report ? report(P, q) : LOOK[q.key](P, q), wait]).then(function () {
        var b = pdf(P, q.file, q.name); return { blob: b, name: q.file.replace(/&/g, 'and').replace(/[^\p{L}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim() + '.pdf', pages: P.pages.map(function (_, i) { return shot(P, q.key, i, q.vw); }) };
      });
    });
  }
  window.FnlPdf = { make: make, warm: function (key, url) { font(key).catch(function () { }); if (url) load(url); } };
})();
