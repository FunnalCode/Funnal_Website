// Website enquiries into the client pipeline (26 Dec 2026).
// Webflow calls this each time a form on funnal.co.uk is sent (webhook: form_submission). It adds one card to hl_prospects.
// - Real people always tick the privacy box and have a category. Bots post neither, so they never reach the pipeline (Sam still gets the email).
// - Someone already in the pipeline (same email) gets a note on their card instead of a second card.
// - The card's id comes from the submission's id, so if Webflow sends the same one twice nothing is doubled.
// It never returns anything about a prospect. Nothing personal belongs in this file: the repo is public.
const SITE = '64b161c27205c935da21722a', FORM = 'b6ee2e7d-c0c2-41e0-b5b7-98021e7afeb3', MAX_HOUR = 30;

export const clean = (v: unknown, n: number) => String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, n);

export function parse(p: any) {
  const d = (p && (p.data || p.formResponse)) || {};
  const name = clean(d.Name, 120), email = clean(d.Email, 200).toLowerCase(), cat = clean(d.Category, 1500), msg = clean(d.Message, 4000);
  if (!p || p.siteId !== SITE || (p.formElementId && p.formElementId !== FORM)) return { skip: 'other form' };
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { skip: 'no name or email' };
  if (!/^(yes|true|on)$/i.test(clean(d['Agreed to privacy policy'], 10)) || !cat) return { skip: 'looks automated' };
  const pack = /^Package builder\./.test(cat);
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
