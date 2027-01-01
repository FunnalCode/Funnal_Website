(function (w, d) {
  var LIVE = false, real = /(^|\.)funnal\.co\.uk$/.test(location.hostname); // false: preview only, the live site is left exactly as it is
  if (real && !LIVE) return;
  var id = 'G-KXFQJQ4SLS', p = location.pathname.replace(/\/+$/, '') || '/', g = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  w['ga-disable-' + id] = true;
  if (/^\/crew/.test(p) && g('cc-auth')) { try { localStorage.setItem('fnl-team', '1'); } catch (e) {} }
  var main = /^\/($|(website|crm-systems|branding|social-media-management|packages|about|blog|contact|privacy-policy|cookie-policy)$|(post|work|topics)\/)/.test(p);
  if (w.top !== w || !(main || p === '/crm-systems-demo')) return;
  var c = g('fnl-ck').split('|'), age = (Date.now() - (+c[1] || 0)) / 864e5, v = (c[0] === 'yes' && age < 365) || (c[0] === 'no' && age < 182) ? c[0] : '';
  var ck = w.__ck = { id: id, v: v, ask: main, live: real, team: g('fnl-team') === '1' || /\|team$/.test(g('fn-who')) };
  if (v === 'yes' && ck.live && !ck.team) w['ga-disable-' + id] = false;
  var s = d.createElement('script'); s.defer = true; s.src = '__SRC__'; d.head.appendChild(s);
})(window, document);
