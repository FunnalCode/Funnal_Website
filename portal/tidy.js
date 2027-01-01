/* Keeps the portal calm. Runs beside portal.js (its own script tag, just before it) and only rearranges what portal.js has drawn.
   Funnal's page for a client: every section folds into one short line, one open at a time.
   A client's home: two things to do at a time, and on a phone no tiles that repeat the buttons along the bottom. */
(function () {
  'use strict';
  var root = document.getElementById('cp-root'); if (!root || !window.MutationObserver) return;
  var css = document.createElement('style'); css.textContent = [
    '#cp-root .cp-eh{flex-wrap:wrap;row-gap:16px}#cp-root .cp-eh>div{flex:1 1 220px}',
    '@media(max-width:860px){#cp-root .cp-eh{gap:14px 10px}#cp-root .cp-eh>div{flex:1 0 calc(100% - 90px);max-width:calc(100% - 78px)}#cp-root .cp-eh>div .cp-lk{text-align:left}#cp-root .cp-eh .cp-btn{flex:1 1 0;min-width:0}}',
    '#cp-root .cp-eg>div{gap:2px;grid-template-columns:minmax(0,1fr)}#cp-root .cp-fd{padding:0;min-width:0;border-radius:8px;transition:background-color .2s}#cp-root .cp-eg>div>.cp-fd:first-child{border-top-left-radius:24px;border-top-right-radius:24px}#cp-root .cp-eg>div>.cp-fd:last-child{border-bottom-left-radius:24px;border-bottom-right-radius:24px}',
    '@media(max-width:860px){#cp-root .cp-eg{gap:2px}#cp-root .cp-eg>div:first-child>.cp-fd:last-child{border-bottom-left-radius:8px;border-bottom-right-radius:8px}#cp-root .cp-eg>div:last-child>.cp-fd:first-child{border-top-left-radius:8px;border-top-right-radius:8px}}',
    '#cp-root .cp-fd>.cp-ch{display:block;margin:0}#cp-root .cp-fd>.cp-ch h2{font-size:16px}',
    '#cp-root .cp-fo{display:flex;align-items:center;gap:14px;width:100%;min-height:68px;padding:12px 20px;text-align:left;border-radius:inherit;color:var(--ink)}#cp-root .cp-fo>span{flex:1;min-width:0}#cp-root .cp-fo small{display:block;font-size:13.5px;font-weight:400;letter-spacing:0;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}',
    '#cp-root .cp-fo em{width:9px;height:9px;border-radius:9px;background:var(--red);flex:none}#cp-root .cp-fo svg{width:18px;height:18px;color:var(--mu);transition:transform .45s var(--e)}#cp-root .cp-fd.op .cp-fo svg{transform:rotate(180deg)}',
    '@media(hover:hover){#cp-root .cp-fd:not(.op):hover{background:var(--card2)}}#cp-root .cp-fo:active{opacity:.7}#cp-root .cp-fo:focus-visible{outline-offset:-3px}',
    '.cp-fb{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .45s var(--e),visibility 0s .45s}.cp-fb>div{min-height:0;overflow:hidden;padding:0 20px;opacity:0;transition:opacity .25s}.cp-fb>div::after{content:"";display:block;height:20px}.cp-fd.op>.cp-fb{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .45s var(--e)}.cp-fd.op>.cp-fb>div{opacity:1;transition:opacity .4s .1s}',
    '#cp-root .cp-fb .cp-in{margin-top:3px;width:calc(100% - 6px);margin-left:3px}#cp-root .cp-fb>div>.cp-lk{min-height:48px}#cp-root .cp-fb .mv.no{display:none}',
    '#cp-root .cp-step.cp-off{display:none}#cp-root .cp-mr{display:flex;justify-content:center;width:100%;min-height:44px;align-items:center;margin-top:6px;color:var(--ink);font-weight:600;font-size:14px;border-radius:14px;background:var(--surf)}',
    '@media(max-width:860px){#cp-root .cp-tile.cp-rep,#cp-root .cp-sh.cp-rep{display:none}#cp-root .cp-tiles.td .cp-tile{grid-column:auto;min-height:132px}#cp-root .cp-tiles.td .cp-tile.wd{grid-column:1/-1;min-height:108px}#cp-root .cp-tile>.cp-dots,#cp-root .cp-tile>.cp-bar{position:static}}',
    '@media(prefers-reduced-motion:reduce){.cp-fb,.cp-fb>div,#cp-root .cp-fo svg{transition:none!important}}'
  ].join(''); document.head.appendChild(css);
  var DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var open = {}, more = false, at = '';
  function all(s, n) { return [].slice.call(n.querySelectorAll(s)); }
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function many(n, w) { return n ? n + ' ' + w + (n === 1 ? '' : 's') : 'None yet'; }
  // one plain line for what's inside, so most of the time there's no need to open it
  function sum(t, c) {
    var r = all('.cp-rows>li', c), b = r.map(function (x) { return txt(x.querySelector('b')); }), s = r.map(function (x) { return txt(x.querySelector('small')); }), hint = txt(c.querySelector('p.cp-mu'));
    if (t === 'Their spaces') return all('.cp-chip.on', c).length + ' switched on';
    if (t === 'Getting started') return r.length ? s.filter(function (x) { return /^Done/.test(x); }).length + ' of ' + r.length + ' done' : 'None yet';
    if (t === 'Changes') { var q = all('.cp-rq', c).length; return q ? q + ' on the go' : 'Nothing waiting'; }
    if (t === 'A note from us') return (c.querySelector('textarea') || {}).value || 'Nothing written yet';
    if (t === 'Projects') return b.length ? b.map(function (x, i) { return x + ': ' + s[i].toLowerCase(); }).join(', ') : 'None yet';
    if (t === 'Documents') return many(r.length, 'file');
    if (t === 'Payments') return b.length ? s[0].split(',')[0] + (b.length > 1 ? ', and ' + (b.length - 1) + ' more' : '') : 'None yet';
    if (t === 'Links and contacts') { var n = s.filter(function (x) { return x === 'Not added'; }).length; return n ? n + ' still to add' : 'All added'; }
    if (t === 'Who can log in') return b.join(', ') || (/Loading/.test(hint) ? hint : 'Nobody yet');
    return hint;
  }
  function label(c) { var f = c.querySelector('.cp-fo'); if (!f) return; var t = c.dataset.t, v = sum(t, c), s = f.querySelector('small'); if (s.textContent !== v) s.textContent = v; var hot = t === 'Changes' && !!c.querySelector('.cp-rq'), e = f.querySelector('em'); if (e.hidden === hot) e.hidden = !hot; }
  function set(c, on) { c.classList.toggle('op', on); c.querySelector('.cp-fo').setAttribute('aria-expanded', on); }
  function fold(c, i) {
    var ch = c.querySelector(':scope>.cp-ch'), h = ch && ch.querySelector('h2'); if (!h) return; var t = txt(h), add = ch.querySelector('.cp-lk'), b = document.createElement('div'), inn = document.createElement('div');
    while (ch.nextSibling) inn.appendChild(ch.nextSibling); b.className = 'cp-fb'; b.id = 'cp-fb' + i; b.appendChild(inn); c.appendChild(b); c.dataset.t = t; c.classList.add('cp-fd');
    if (add) { var ul = inn.querySelector(':scope>.cp-rows'); inn.insertBefore(add, ul ? ul.nextSibling : inn.firstChild); }
    h.innerHTML = '<button type="button" class="cp-fo" aria-expanded="false" aria-controls="' + b.id + '"><span></span><em hidden></em>' + DOWN + '</button>'; var sp = h.querySelector('span'); sp.textContent = t; sp.appendChild(document.createElement('small'));
    all('.cp-rows>li', inn).forEach(function (l) { var m = l.querySelector('.mv'); if (m && /^Done/.test(txt(l.querySelector('small')))) m.classList.add('no'); });
    label(c); if (open[at] === t) set(c, true);
    h.firstChild.onclick = function () {
      var on = !c.classList.contains('op'); all('.cp-fd.op', root).forEach(function (x) { if (x !== c) set(x, false); }); set(c, on); open[at] = on ? t : '';
      if (on) setTimeout(function () { var y = c.getBoundingClientRect().top; if (c.isConnected && (y < 70 || y > innerHeight * .6)) window.scrollBy({ top: y - 84, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 460);
    };
    var ta = inn.querySelector('textarea'); if (ta) ta.addEventListener('input', function () { label(c); });
  }
  function home(m) {
    var st = m.querySelector('.cp-two .cp-steps'), li = st ? all(':scope>.cp-step', st) : [];
    if (li.length > 3 && !more && !st.dataset.td) {
      st.dataset.td = 1; li.forEach(function (x, i) { if (i > 1) x.classList.add('cp-off'); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cp-mr'; b.textContent = 'Show ' + (li.length - 2) + ' more'; st.parentNode.insertBefore(b, st.nextSibling);
      b.onclick = function () { more = true; li.forEach(function (x) { x.classList.remove('cp-off'); }); b.remove(); var k = li[2].querySelector('a,button'); if (k) k.focus({ preventScroll: true }); };
    }
    var g = m.querySelector('.cp-tiles:not(.td)'), bar = all('.cp-tabs>a', root).map(function (a) { return a.getAttribute('href'); }); if (!g || !bar.length) return; g.classList.add('td');
    var left = all('.cp-tile', g).filter(function (a) { var h = a.getAttribute('href'), rep = bar.indexOf(h) >= 0 || (/\/payments$/.test(h) && !!m.querySelector('.cp-next')); a.classList.toggle('cp-rep', rep); return !rep; });
    if (left.length % 2) left[left.length - 1].classList.add('wd');
    if (!left.length && g.previousElementSibling && g.previousElementSibling.classList.contains('cp-sh')) g.previousElementSibling.classList.add('cp-rep');
  }
  function tidy() {
    var m = document.getElementById('cp-main'); if (!m) return; var h = location.hash.split('?')[0]; if (h !== at) { at = h; more = false; }
    if (m.querySelector('.cp-eg')) all('.cp-eg .cp-ed', m).forEach(function (c, i) { if (c.classList.contains('cp-fd')) label(c); else fold(c, i); });
    else if (m.querySelector('.cp-hero')) home(m);
  }
  new MutationObserver(tidy).observe(root, { childList: true, subtree: true }); tidy();
})();
