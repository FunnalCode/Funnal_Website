// Emails Funnal, never clients, when clients do something in the portal or calendar (Supabase edge function "portal-alerts").
// A timer calls it when there is something waiting. It takes no input, so the worst a stranger could do is make an email go a little early.
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const V: Record<string, [string, string]> = { chat: ['sent a message', 'messages'], change: ['asked for a change', 'changes'], step: ['ticked off a step', 'steps'], comment: ['left a comment', 'comments'], post: ['added a post', 'posts'], approve: ['approved a post', 'approvals'], welcome: ['logged in for the first time', ''], unveil: ['unveiled their new', ''] };
const verb = (e: any) => e.kind === 'unveil' ? `unveiled their new ${e.line === 'crm' ? 'CRM' : e.line === 'branding' ? 'brand' : 'website'}` : (V[e.kind] || ['did something'])[0];
const line = (e: any) => ['welcome', 'unveil'].includes(e.kind) ? '' : e.line;
export function letter(ev: any[]) {
  const one = ev.length === 1, by: Record<string, any[]> = {}; ev.forEach((e) => (by[e.client] = by[e.client] || []).push(e)); const names = Object.keys(by);
  const flat = (s: string) => s.replace(/[\r\n]+/g, ' '), subject = flat(one ? `${ev[0].who || ev[0].client} ${verb(ev[0])}` : names.length === 1 ? `${ev.length} updates from ${names[0]}` : `${ev.length} updates from your clients`).slice(0, 120);
  const talk = ev.every((e) => ['chat', 'change'].includes(e.kind)), url = 'https://www.funnal.co.uk/portal#/' + (names.length > 1 ? 'inbox' : (one && ev[0].kind === 'chat' ? 'chat/' : talk ? 'inbox/' : 'client/') + encodeURIComponent(ev[0].slug || ''));
  const html = names.map((n) => `<p style="margin:22px 0 6px;font-size:13px;color:#8a7272">${esc(n)}</p>` + by[n].map((e) => `<p style="margin:0 0 8px;padding:14px 16px;border-radius:16px;background:#ffffff"><b style="color:#3F5160;font-weight:600">${esc(e.who || n)} ${esc(verb(e))}</b>${line(e) ? '<br>' + esc(line(e)).replace(/\n/g, '<br>') : ''}</p>`).join('')).join('');
  return { subject, html: `<p style="margin:0;font-size:26px;font-weight:600;letter-spacing:-1px;color:#3F5160">${one ? 'Something new.' : 'A few new things.'}</p>${html}<p style="margin:24px 0 0"><a href="${url}" style="display:inline-block;padding:13px 24px;border-radius:99px;background:#3F5160;color:#ffffff;text-decoration:none;font-weight:600">Open the portal</a></p>`,
    text: names.map((n) => n + '\n' + by[n].map((e) => `- ${e.who || n} ${verb(e)}${line(e) ? ': ' + line(e) : ''}`).join('\n')).join('\n\n') + '\n\n' + url };
}
const page = (b: string) => `<!doctype html><html lang="en-GB"><body style="margin:0;background:#ffffff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px"><tr><td style="padding:36px 30px;border-radius:28px;background:#FFEDED;background-image:linear-gradient(120deg,#FFEDED,#FFEEDB);font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.55;color:#525252">${b}</td></tr><tr><td align="center" style="padding:20px;font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;color:#757575">Turn these off in the portal: tap your picture, then Email alerts.</td></tr></table></td></tr></table></body></html>`;
export async function handle(req: Request, env: (k: string) => string | undefined, call: typeof fetch = fetch) {
  const ok = () => new Response('{}', { headers: { 'Content-Type': 'application/json' } }); if (req.method !== 'POST') return new Response('{}', { status: 405 });
  const base = env('SUPABASE_URL')!, key = env('SUPABASE_SERVICE_ROLE_KEY')!, db = async (p: string, body?: unknown) => { const r = await call(base + '/rest/v1/' + p, { method: body ? 'POST' : 'GET', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); if (!r.ok) throw new Error('db ' + r.status); const t = await r.text(); return t ? JSON.parse(t) : null; };
  const x = await db('rpc/cp_events_take', {}); if (!x || !x.events.length || !x.to.length) return ok();
  try {
    const v = await db('hl_private?k=in.(resend_key,mail_from)&select=k,v'), g = (k: string) => (v.find((y: any) => y.k === k) || {}).v || '', addr = (g('mail_from').match(/[^\s<>]+@[^\s<>]+/) || [''])[0], rk = env('RESEND_API_KEY') || g('resend_key'); if (!addr || !rk) throw new Error('mail not set up');
    const m = letter(x.events), to = x.to.filter((t: string) => /@funnal\.co\.uk$/i.test(t)); if (!to.length) return ok(); // a client's address can never get in here
    const r = await call('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + rk, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: `Funnal portal <${addr}>`, to, subject: m.subject, html: page(m.html), text: m.text }) });
    await r.body?.cancel(); if (!r.ok) throw new Error('mail ' + r.status);
  } catch (e) { console.error((e as Error).message); await db('rpc/cp_events_back', { p: x.events.map((e: any) => e.id) }); }
  return ok();
}
declare const Deno: any;
if (typeof Deno !== 'undefined') Deno.serve((req: Request) => handle(req, (k) => Deno.env.get(k)));
