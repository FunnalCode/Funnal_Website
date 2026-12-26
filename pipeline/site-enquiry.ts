// Website enquiries into the client pipeline (26 Dec 2026).
// Webflow calls this each time a form on funnal.co.uk is sent (webhook: form_submission). It adds one card to hl_prospects.
// - Real people always tick the privacy box and have a category. Bots post neither, so they never reach the pipeline.
// - Random letters, anything posted without using the page, and clear sales pitches are left out too. Nothing here stops the email.
// - Someone already in the pipeline (same email) gets a note on their card instead of a second card.
// - The card's id comes from the submission's id, so if Webflow sends the same one twice nothing is doubled.
// It never returns anything about a prospect. Nothing personal belongs in this file: the repo is public.
const SITE = '64b161c27205c935da21722a', FORM = 'b6ee2e7d-c0c2-41e0-b5b7-98021e7afeb3', MAX_HOUR = 30;

export const clean = (v: unknown, n: number) => String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, n);

// one long run of letters, like pPtcFbTPFZcRjGQWHiVYbIjd
export const gibberish = (t: string) => /^[A-Za-z0-9]{12,}$/.test(t) && ((t.match(/[a-z][A-Z]/g) || []).length > 2 || /\d{5}/.test(t) || !/[aeiouy]/i.test(t));

// People selling to Funnal. Each sign adds up and it takes 3 points, so one phrase a real customer might use is never enough.
const SIGNS: [number, RegExp][] = [
  [3, /unsubscribe|intimate photos|\bcasino\b|airbnb hosts|commission[- ]only|free shipping|\d% off\b/i],
  [3, /white[- ]?label|guest posts?\b|back ?links?\b|link[- ]building|classified (sites|boards|ads?)/i],
  [2, /lending money|soft loans?|interest rate|investment company|raising capital|company database/i],
  [2, /\b(tinyurl|bit\.ly|t\.me|vercel\.app|workers\.dev)\b/i],
  [2, /\bSEO (services?|strateg\w+|improvements?|opportunit\w+|analysis|audit|solutions?|issues?)\b/i],
  [2, /\byour (web ?site|site|pages|business|listing)\b[^.?!]{0,90}\b(rank\w*|google|traffic|visibility|optimi[sz]\w+)\b/i],
  [2, /\b(could|can) handle (your )?(overflow|extra)|backup \w+ support|scale delivery|behind the scenes with/i],
  [2, /\b(we|i|our (team|agency|company|platform)) (can |could )?(help|support|work with) (brands|agencies|marketing agencies|companies like yours|you (work|get|grow|reach|rank|scale))\b/i],
  [2, /\bagenc(y|ies)\b[^.?!]{0,60}\b(partner(ship)?s?|select group|outsourc\w+)\b|select group of agencies/i],
  [1, /\b(came across|review(ed|ing)|looking (at|over|through)|stumbled (on|upon)|noticed) (your|funnal)/i],
  [1, /\byour (customers|clients|team|agency|competitors|inbox)\b/i],
  [1, /\binterested\?|would you like (me|us) to|want me to|would you like to see|worth a (quick )?(chat|call)\?/i],
  [1, /\b(cold emails?|lead lists?|lead generation|outreach|prospect(ing| research))\b/i],
  [1, /\bget more customers\b|spending money|get(ting)? you more/i],
];
// a customer talks about their own business or asks us for something, and that outweighs a few sales words
const BUYER = /\b(my|our) (web ?site|site|shop|business|brand(ing)?|instagram|facebook|socials|clients ask)\b|\b(we|i)('re|\u2019re|'m|\u2019m| are| am) (looking for (a|an|some|help|ways)|after an?)\b|\b(we|i)('d|\u2019d| would) (like|love) (a|an|some|branding|help with)\b|\b(we|i) (really )?need (a|an|some|someone|help|your|branding)\b|\b(do you|can you) (do|offer|make|build|design|help (us|me)|improve (our|my))\b|\bhow much\b|what would it cost/i;
export const pitch = (t: string) => SIGNS.reduce((n, x) => n + (x[1].test(t) ? x[0] : 0), 0) - (BUYER.test(t) ? 3 : 0);

export function parse(p: any) {
  const d = (p && (p.data || p.formResponse)) || {};
  const name = clean(d.Name, 120), email = clean(d.Email, 200).toLowerCase(), cat = clean(d.Category, 1500), msg = clean(d.Message, 4000);
  if (!p || p.siteId !== SITE || (p.formElementId && p.formElementId !== FORM)) return { skip: 'other form' };
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { skip: 'no name or email' };
  // posted straight to Webflow without the page: the form's hidden button comes along as "0", and Webflow can't say which form it was
  if ('0' in d || p.formId === null || p.pageId === null) return { skip: 'did not use the page' };
  if (!/^(yes|true|on)$/i.test(clean(d['Agreed to privacy policy'], 10)) || !cat) return { skip: 'looks automated' };
  if (gibberish(msg) || gibberish(name)) return { skip: 'random letters' };
  const pack = /^Package builder\./.test(cat);
  if (!pack && pitch(msg) >= 3) return { skip: 'reads like a sales pitch' }; // the email still reaches Sam
  // the Packages page sends: Package builder. Plan: … . Add-ons: … . Wants to: … . Business: … . Website or Instagram: … . Start: … .
  const part = (k: string, next: string[]) => {
    const i = cat.indexOf(k + ': '); if (i < 0) return '';
    let s = cat.slice(i + k.length + 2), e = s.length;
    next.forEach((x) => { const j = s.indexOf(' ' + x + ': '); if (j >= 0 && j < e) e = j; });
    return s.slice(0, e).replace(/\.$/, '').trim();
  };
  const L = ['Plan', 'Add-ons', 'Wants to', 'Business', 'Website or Instagram', 'Start'];
  const g = (k: string) => pack ? part(k, L.slice(L.indexOf(k) + 1)) : '';
  const biz = clean(g('Business'), 160), site = clean(g('Website or Instagram'), 200), none = (s: string) => s && s !== 'none' ? s : '';
  const plan = none(g('Plan')), add = none(g('Add-ons')), want = none(g('Wants to')), start = g('Start');
  const look = pack ? plan + ', ' + add : cat, products: string[] = [];
  ([[/website/i, 'Websites'], [/crm/i, 'CRM System'], [/branding/i, 'Branding'], [/social/i, 'Social Media Management'], [/email/i, 'Email & SMS'], [/advert/i, 'Paid Adverts']] as [RegExp, string][])
    .forEach((x) => { if (x[0].test(look)) products.push(x[1]); });
  let insta = '', website = '';
  if (site) {
    const m = site.match(/instagram\.com\/([\w.]+)/i);
    if (m) insta = m[1]; else if (/^@?[\w.]+$/.test(site) && (site[0] === '@' || site.indexOf('.') < 0)) insta = site.replace(/^@/, '');
    else if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(site)) website = /^https?:/i.test(site) ? site : 'https://' + site;
  }
  const notes = [msg, plan && 'Wants: ' + plan, add && 'Add-ons: ' + add, want && 'Hopes to: ' + want, start && 'Start: ' + start,
    site && !insta && !website && 'Online: ' + site, !pack && 'Asked about: ' + cat].filter(Boolean).join('\n');
  return { row: { name, email, business: biz || name, insta, website, products, notes, page: pack ? 'Packages' : 'Contact' } };
}

const cardId = async (s: string) => {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('funnal-enquiry:' + s))).slice(0, 16);
  b[6] = (b[6] & 15) | 128; b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
};

export async function handle(req: Request, env: (k: string) => string | undefined, call = fetch) {
  const say = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (req.method !== 'POST') return say({ ok: false }, 405);
  const raw = await req.text(); if (raw.length > 60000) return say({ ok: false }, 413);
  let b: any; try { b = JSON.parse(raw); } catch (_) { return say({ ok: false }, 400); }
  if (!b || b.triggerType !== 'form_submission') return say({ ok: true, skipped: true });
  const p = b.payload || {}, sub = clean(p.id, 40), r = parse(p);
  if (!r.row || !/^[a-f0-9]{24}$/.test(sub)) { console.log('skipped:', r.skip || 'no submission id'); return say({ ok: true, skipped: true }); }
  const key = env('SUPABASE_SERVICE_ROLE_KEY')!, base = env('SUPABASE_URL') + '/rest/v1/';
  const db = async (path: string, method = 'GET', body?: unknown, prefer?: string) => {
    const x = await call(base + path, { method, headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (!x.ok) throw new Error(method + ' ' + path.split('?')[0] + ' ' + x.status); // no personal details in the logs
    const t = await x.text(); return t ? JSON.parse(t) : [];
  };
  try {
    const id = await cardId(sub), q = r.row, hour = new Date(Date.now() - 36e5).toISOString(), today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
    // already dealt with?
    if ((await db('hl_prospect_events?select=id&limit=1&by=eq.website&detail->>sub=eq.' + sub)).length || (await db('hl_prospects?select=id&limit=1&id=eq.' + id)).length) return say({ ok: true });
    if ((await db('hl_prospect_events?select=id&limit=' + MAX_HOUR + '&by=eq.website&at=gte.' + encodeURIComponent(hour))).length >= MAX_HOUR) { console.log('too many this hour'); return say({ ok: true, skipped: true }); }
    const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' });
    const same = await db('hl_prospects?select=id,notes,products,stage&limit=1&order=updated_at.desc&email=ilike.' + encodeURIComponent(q.email.replace(/[\\%_*]/g, '\\$&')));
    if (same.length) {
      const c = same[0], notes = ('Website enquiry, ' + day + ':\n' + q.notes + (c.notes ? '\n\n' + c.notes : '')).slice(0, 12000);
      await db('hl_prospects?id=eq.' + c.id, 'PATCH', { notes, review: 'Sent another enquiry through the website (' + q.page + ' page).', products: Array.from(new Set([...(c.products || []), ...q.products])), updated_by: 'website' }, 'return=minimal');
      await db('hl_prospect_events', 'POST', { prospect_id: c.id, by: 'website', kind: 'edit', detail: { fields: ['notes'], via: 'website', page: q.page, sub } }, 'return=minimal');
      return say({ ok: true });
    }
    const top = await db('hl_prospects?select=sort&stage=eq.video_needed&order=sort.asc&limit=1');
    await db('hl_prospects', 'POST', {
      id, business: q.business, contact: q.name, email: q.email, insta: q.insta || null, website: q.website || null, stage: 'video_needed', owner: 'sam', products: q.products, notes: q.notes,
      source: 'Website, ' + q.page + ' page', review: 'New website enquiry. Reply to them, then make their video.', next_due: today, next_action: 'Reply to their enquiry', sort: (top.length ? +top[0].sort : 1) - 1, updated_by: 'website',
    }, 'return=minimal');
    await db('hl_prospect_events', 'POST', { prospect_id: id, by: 'website', kind: 'created', detail: { stage: 'video_needed', via: 'website', page: q.page, sub } }, 'return=minimal');
    return say({ ok: true });
  } catch (e) { console.error('enquiry not saved:', (e as Error).message); return say({ ok: false }, 500); } // Webflow tries again
}
if (typeof Deno !== 'undefined') Deno.serve((req: Request) => handle(req, (k) => Deno.env.get(k)));
