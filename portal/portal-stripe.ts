// Who has paid, read from Stripe (Supabase edge function "portal-stripe"). It only ever reads: every call to Stripe is a GET, and it refuses a
// key that could do more. Sam and James see every client. A client sees only their own payments, once their portal and Payments space are open.
// No names, amounts or ids in the logs: the repo is public.
const SITES = /^https:\/\/((www\.)?funnal\.co\.uk|funnal-467644\.webflow\.io)$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const NEED = ['customers', 'invoices', 'subscriptions', 'charges'];
class Oops extends Error { constructor(public status: number, public what: string) { super('stripe ' + what + ' ' + status); } }
const day = (s: number) => new Date(s * 1000).toISOString().slice(0, 10);
const link = (u: unknown) => typeof u === 'string' && /^https:\/\/([a-z0-9-]+\.)*stripe\.com\//.test(u) ? u : null;
const tidy = (s: unknown) => String(s || '').replace(/^\d+\s*[×x]\s*/, '').replace(/\s*\(at .*\)\s*$/, '').slice(0, 90);

// what is wrong with the key itself, before asking Stripe
export function keyState(k: string) { return !k ? 'missing' : /^sk_/.test(k) ? 'full' : /^pk_/.test(k) ? 'public' : /^rk_(live|test)_[A-Za-z0-9]{10,}$/.test(k) ? '' : 'shape'; }

// Stripe's records for one customer, boiled down to what a person wants to know
export function sum(inv: any[], ch: any[], subs: any[], now = Date.now()) {
  const of = (i: any) => ch.filter((c) => c.invoice === i.id || (i.charge && c.id === i.charge)), used = new Set<string>(), list: any[] = [];
  for (const i of inv) {
    const mine = of(i); mine.forEach((c) => used.add(c.id)); if (i.status === 'draft' || i.status === 'void' || !(i.total > 0)) continue;
    const back = mine.reduce((n, c) => n + (c.amount_refunded || 0), 0), paid = i.status === 'paid';
    const state = paid ? (back >= i.total ? 'refunded' : 'paid') : mine.some((c) => c.status === 'pending') ? 'clearing'
      : i.status === 'uncollectible' ? 'late' : i.collection_method === 'charge_automatically' && i.attempt_count > 0 ? 'failed' : i.due_date && i.due_date * 1000 < now ? 'late' : 'open';
    list.push({ on: day(paid ? i.status_transitions?.paid_at || i.created : i.created), due: !paid && i.due_date ? day(i.due_date) : null, amount: (paid ? i.total : i.amount_remaining ?? i.total) / 100, cur: i.currency, state, back: state === 'paid' && back ? back / 100 : 0, label: tidy(i.lines?.data?.[0]?.description || i.description) || 'Invoice', url: link(i.hosted_invoice_url) });
  }
  for (const c of ch) { if (used.has(c.id) || c.invoice || !['succeeded', 'pending'].includes(c.status) || !(c.amount > 0)) continue; const all = c.amount_refunded >= c.amount; list.push({ on: day(c.created), due: null, amount: c.amount / 100, cur: c.currency, state: c.status === 'pending' ? 'clearing' : all ? 'refunded' : 'paid', back: !all && c.amount_refunded ? c.amount_refunded / 100 : 0, label: tidy(c.description) || 'Payment', url: link(c.receipt_url) }); }
  list.sort((a, b) => a.on < b.on ? 1 : a.on > b.on ? -1 : 0);
  const next = subs.filter((s) => ['active', 'trialing', 'past_due'].includes(s.status) && !s.cancel_at_period_end && !s.pause_collection).map((s) => {
    const it = s.items?.data || [], end = Math.min(...it.map((x: any) => x.current_period_end).filter(Boolean), s.current_period_end || Infinity), r = it[0]?.price?.recurring || {}, off = s.discount || (s.discounts || []).length;
    return { on: Number.isFinite(end) ? day(end) : null, amount: off || !it.length || it.some((x: any) => x.price?.unit_amount == null) ? null : it.reduce((n: number, x: any) => n + x.price.unit_amount * (x.quantity ?? 1), 0) / 100, cur: s.currency, every: r.interval === 'week' && r.interval_count === 4 ? '4weeks' : r.interval_count === 1 && /^(month|year)$/.test(r.interval) ? r.interval : '' };
  }).filter((x) => x.on).sort((a, b) => a.on! < b.on! ? -1 : 1);
  return { list, next, ending: !next.length && subs.some((s) => s.cancel_at_period_end), paused: subs.some((s) => s.pause_collection) };
}

export async function handle(req: Request, env: (k: string) => string | undefined, call: typeof fetch = fetch) {
  const from = req.headers.get('origin') || '', head: Record<string, string> = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (SITES.test(from)) { head['Access-Control-Allow-Origin'] = from; head['Access-Control-Allow-Headers'] = 'authorization, apikey, content-type'; head['Access-Control-Allow-Methods'] = 'POST'; head['Access-Control-Max-Age'] = '86400'; }
  const say = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: head });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
  if (req.method !== 'POST' || !SITES.test(from)) return say({ error: 'no' }, 403);
  const base = env('SUPABASE_URL')!, svc = env('SUPABASE_SERVICE_ROLE_KEY')!, jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  let b: any; try { const raw = await req.text(); if (raw.length > 2000) throw 0; b = JSON.parse(raw); } catch (_) { return say({ error: 'bad request' }, 400); }
  // Asked as the person themselves, so the database's own rules (login, code, admin, portal open) decide
  const db = async (path: string, as: string, body?: unknown) => { const r = await call(base + '/rest/v1/' + path, { method: body ? 'POST' : 'GET', headers: { apikey: as === svc ? svc : env('SUPABASE_ANON_KEY') || svc, Authorization: 'Bearer ' + as, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); if (!r.ok) { if (as === jwt) return null; throw new Error('db ' + r.status); } return r.json(); };
  const key = (env('STRIPE_READ_KEY') || '').trim();
  const get = async (what: string, q: string) => { const r = await call('https://api.stripe.com/v1/' + what + '?' + q, { method: 'GET', headers: { Authorization: 'Bearer ' + key, 'Stripe-Version': '2024-06-20' } }); if (!r.ok) { await r.body?.cancel(); throw new Oops(r.status, what.split('/')[0]); } return r.json(); };
  const one = async (cus: string) => { const c = 'customer=' + encodeURIComponent(cus), [i, h, s] = await Promise.all([get('invoices', c + '&limit=24'), get('charges', c + '&limit=50'), get('subscriptions', c + '&limit=20&status=all')]); return sum(i.data, h.data, s.data); };
  try {
    if (!jwt || jwt === svc || await db('rpc/cp_ok', jwt, {}) !== true) return say({ error: 'login' }, 401);
    const admin = await db('rpc/cc_is_admin', jwt, {}) === true, bad = keyState(key);
    if (b.do === 'one') {
      if (typeof b.client !== 'string' || !UUID.test(b.client)) return say({ error: 'bad request' }, 400);
      if (await db('rpc/cp_can', jwt, { c: b.client }) !== true) return say({ error: 'no' }, 403);
      if (!admin) { const p = await db('cp_portals?select=spaces&client_id=eq.' + b.client, jwt); if (!p?.[0]?.spaces?.includes('payments')) return say({ error: 'no' }, 403); }
      const row = (await db('cp_stripe?select=customer&client_id=eq.' + b.client, svc))[0];
      if (bad || !row) return say({ on: false });
      const x: any = await one(row.customer); if (!admin) { x.list = x.list.filter((p: any) => p.state !== 'open' || p.url); delete x.paused; delete x.ending; }
      return say({ on: true, ...x });
    }
    if (!admin) return say({ error: 'no' }, 403);
    if (bad) return say({ key: bad });
    const test = /^rk_test_/.test(key);
    if (b.do === 'customers') {
      const out: any[] = []; let after = '';
      for (let p = 0; p < 5; p++) { const r = await get('customers', 'limit=100' + (after ? '&starting_after=' + after : '')); r.data.forEach((c: any) => out.push({ id: c.id, name: c.name || c.description || '', email: c.email || '' })); if (!r.has_more || !r.data.length) break; after = r.data[r.data.length - 1].id; }
      return say({ key: '', test, customers: out });
    }
    if (b.do === 'all') {
      const rows = await db('cp_stripe?select=client_id,customer,label', svc), clients: Record<string, unknown> = {};
      if (!rows.length) await Promise.all(NEED.map((n) => get(n, 'limit=1')));
      for (let i = 0; i < rows.length; i += 5) await Promise.all(rows.slice(i, i + 5).map(async (r: any) => { try { clients[r.client_id] = { label: r.label, ...await one(r.customer) }; } catch (e) { if ((e as Oops).status !== 404 && (e as Oops).status !== 400) throw e; clients[r.client_id] = { label: r.label, gone: true, list: [], next: [] }; } }));
      return say({ key: '', test, clients });
    }
    return say({ error: 'bad request' }, 400);
  } catch (e) {
    console.error(String(b.do).slice(0, 20), (e as Error).message);
    if (!(e instanceof Oops)) return say({ error: 'broken' }, 500);
    if (b.do === 'one') return say({ on: false, busy: true });
    if (e.status === 401) return say({ key: 'dead' });
    if (e.status === 403) { const no = (await Promise.all(NEED.map((n) => get(n, 'limit=1').then(() => '', (x) => x.status === 403 ? n : '')))).filter(Boolean); return say({ key: 'permission', need: no.length ? no : [e.what] }); }
    return say({ error: 'stripe' }, 502);
  }
}
declare const Deno: any;
if (typeof Deno !== 'undefined') Deno.serve((req: Request) => handle(req, (k) => Deno.env.get(k)));
