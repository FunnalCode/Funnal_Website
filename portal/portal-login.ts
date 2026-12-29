// The client portal's second step at login, forgotten passwords and password changes (Supabase edge function "portal-login").
// Codes go by email through Resend. They are stored scrambled, last ten minutes, work once and allow five goes.
// Nothing here says whether an email address has a login. No personal details in the logs: the repo is public.
const SITES = /^https:\/\/((www\.)?funnal\.co\.uk|funnal-467644\.webflow\.io)$/;
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer), (x) => x.toString(16).padStart(2, '0')).join('');
const digits = () => { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= 4294000000); return String(a[0] % 1000000).padStart(6, '0'); };
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function letter(code: string, reset: boolean) {
  const t = reset ? 'Let’s get you back in.' : 'Here’s your code.', p = reset ? 'Type this in to choose a new password.' : 'Type this in to open your portal.';
  const f = 'If it wasn’t you, ignore this email' + (reset ? ' and your password stays the same.' : ' and change your password.');
  return {
    subject: code + ' is your Funnal code', text: `${t}\n\n${code}\n\n${p} It works for 10 minutes. We’ll never ask you to share it.\n\n${f}\n\nFunnal`,
    html: page(`<p style="margin:0 0 6px;font-size:28px;font-weight:600;letter-spacing:-1px;color:#3F5160">${t}</p><p style="margin:0 0 26px">${p}</p><p style="margin:0 0 26px;padding:20px 10px;border-radius:18px;background:#ffffff;text-align:center;font-size:38px;font-weight:600;letter-spacing:10px;color:#3F5160">${code}</p><p style="margin:0 0 8px">It works for 10 minutes. We’ll never ask you to share it.</p><p style="margin:0;font-size:14px;color:#6d6262">${f}</p>`),
  };
}
export const changed = () => ({
  subject: 'Your Funnal password was changed', text: 'Your portal password was just changed, and your other devices were logged out.\n\nIf that wasn’t you, email sam@funnal.co.uk straight away.\n\nFunnal',
  html: page('<p style="margin:0 0 12px;font-size:28px;font-weight:600;letter-spacing:-1px;color:#3F5160">All changed.</p><p style="margin:0 0 12px">Your portal password was just changed, and your other devices were logged out.</p><p style="margin:0">If that wasn’t you, email <a href="mailto:sam@funnal.co.uk" style="color:#3F5160">sam@funnal.co.uk</a> straight away.</p>'),
});
const page = (b: string) => `<!doctype html><html lang="en-GB"><body style="margin:0;background:#ffffff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px"><tr><td style="padding:36px 30px;border-radius:28px;background:#FFEDED;background-image:linear-gradient(120deg,#FFEDED,#FFEEDB);font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.55;color:#525252">${b}</td></tr><tr><td align="center" style="padding:20px;font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;color:#757575">Funnal Ltd, Holmfirth</td></tr></table></td></tr></table></body></html>`;

export async function handle(req: Request, env: (k: string) => string | undefined, call: typeof fetch = fetch, later: (p: Promise<unknown>) => void = () => {}) {
  const from = req.headers.get('origin') || '', head: Record<string, string> = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  const host = SITES.test(from) ? new URL(from).hostname : 'www.funnal.co.uk'; // phones only offer to fill the code in on the site named in the text
  if (SITES.test(from)) { head['Access-Control-Allow-Origin'] = from; head['Access-Control-Allow-Headers'] = 'authorization, apikey, content-type'; head['Access-Control-Allow-Methods'] = 'POST'; head['Access-Control-Max-Age'] = '86400'; }
  const say = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: head });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
  if (req.method !== 'POST' || !SITES.test(from)) return say({ error: 'no' }, 403);
  const base = env('SUPABASE_URL')!, key = env('SUPABASE_SERVICE_ROLE_KEY')!;
  let b: any; try { const raw = await req.text(); if (raw.length > 4000) throw 0; b = JSON.parse(raw); } catch (_) { return say({ error: 'bad request' }, 400); }
  const s = (v: unknown, n = 200) => typeof v === 'string' && v.length <= n ? v : '';
  const api = async (path: string, method: string, body?: unknown, extra: Record<string, string> = {}) => {
    const r = await call(base + path, { method, headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', ...extra }, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await r.text(); if (!r.ok) throw new Error(path.split('?')[0].replace(/[0-9a-f-]{36}/g, 'id') + ' ' + r.status); return t ? JSON.parse(t) : null;
  };
  const rpc = (n: string, o: unknown) => api('/rest/v1/rpc/' + n, 'POST', o);
  const mac = async (...p: string[]) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode('portal:' + p.join(':'))));
  const mail = async (to: string, m: { subject: string; html: string; text: string }) => {
    const v = await api('/rest/v1/hl_private?k=in.(resend_key,mail_from)&select=k,v', 'GET'), g = (k: string) => (v.find((x: any) => x.k === k) || {}).v || '';
    const addr = (g('mail_from').match(/[^\s<>]+@[^\s<>]+/) || [''])[0], rk = env('RESEND_API_KEY') || g('resend_key'); if (!addr || !rk) throw new Error('mail not set up');
    const r = await call('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + rk, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: `Funnal <${addr}>`, to: [to], reply_to: 'sam@funnal.co.uk', ...m }) });
    if (!r.ok) throw new Error('mail ' + r.status);
  };
  // Texts go through Twilio, and only once its keys are in this project's secrets. UK mobiles get ours from "Funnal", and its last line lets iPhones
  // fill the code in. Everywhere else goes through Twilio Verify, which picks a sender that works there and makes the code itself.
  const tw = [env('TWILIO_ACCOUNT_SID'), env('TWILIO_API_KEY'), env('TWILIO_API_SECRET')].map((x) => (x || '').trim()), vs = (env('TWILIO_VERIFY_SERVICE') || '').trim(), texts = tw.every(Boolean);
  const uk = (n: string) => /^\+447/.test(n), can = (n: string) => texts && (uk(n) || !!vs);
  const twilio = async (url: string, o: Record<string, string>) => {
    const r = await call(url, { method: 'POST', headers: { Authorization: 'Basic ' + btoa(tw[1] + ':' + tw[2]), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() });
    let j: any = {}; try { j = await r.json(); } catch (_) { /* no detail */ } if (!r.ok) throw new Error('text ' + r.status + ' ' + (j.code || '')); return j;
  };
  const text = (to: string, code: string) => uk(to)
    ? twilio(`https://api.twilio.com/2010-04-01/Accounts/${tw[0]}/Messages.json`, { To: to, From: env('TWILIO_FROM') || 'Funnal', Body: `${code} is your Funnal code. Never share it.\n\n@${host} #${code}` })
    : twilio(`https://verify.twilio.com/v2/Services/${vs}/Verifications`, { To: to, Channel: 'sms' });
  // was this code made by Twilio? Then ask Twilio, and turn its answer into ours so the tries still count
  const asked = async (to: string, mine: string, code: string, q: string) => {
    const v = await mac(...mine.split('|'), 'twilio'), row = (await api('/rest/v1/cp_codes?select=hash&used_at=is.null&order=created_at.desc&limit=1&' + q, 'GET'))[0];
    if (!row || row.hash !== v || !to) return mac(...mine.split('|'), code);
    try { return (await twilio(`https://verify.twilio.com/v2/Services/${vs}/VerificationCheck`, { To: to, Code: code })).status === 'approved' ? v : 'no'; } catch (e) { if (/ 404 /.test((e as Error).message)) return 'no'; throw e; }
  };
  const mobile = async (id: string) => { const n = texts ? ((await api('/rest/v1/cp_phones?select=phone&user_id=eq.' + id, 'GET'))[0] || {}).phone || '' : ''; return can(n) ? n : ''; };
  const hide = (n: string) => n ? (uk(n) ? '07\u2022\u2022\u2022' : n.slice(0, 3)) + ' \u2022\u2022\u2022 ' + n.slice(-3) : '';
  const admin = async (e: string) => (await api('/rest/v1/cc_members?select=role&role=eq.admin&email=eq.' + encodeURIComponent(e.toLowerCase()), 'GET')).length > 0;
  const inside = async (u: { id: string; sid: string }) => (await api('/rest/v1/cp_sessions?select=session_id&session_id=eq.' + u.sid + '&user_id=eq.' + u.id, 'GET')).length > 0;
  // who is calling: Supabase checks the login itself, so the session number inside it can be trusted
  const who = async () => {
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer /i, ''); if (jwt.split('.').length !== 3) return null;
    const r = await call(base + '/auth/v1/user', { headers: { apikey: key, Authorization: 'Bearer ' + jwt } }); if (!r.ok) return null;
    const u = await r.json(); let c: any; try { c = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (_) { return null; }
    if (!u.id || c.sub !== u.id || !UUID.test(c.session_id || '')) return null;
    if (await rpc('cp_user', { p_email: u.email }) !== u.id) return null; return { id: u.id as string, email: u.email as string, sid: c.session_id as string };
  };
  const pass = (u: { id: string }, sid: string) => api('/rest/v1/cp_sessions', 'POST', { session_id: sid, user_id: u.id }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
  const device = async (id: string, mins: number) => { const t = token(); await api('/rest/v1/cp_devices', 'POST', { hash: await mac('device', id, t), user_id: id, expires_at: new Date(Date.now() + mins * 6e4).toISOString() }, { Prefer: 'return=minimal' }); return t; };
  const strong = (p: string) => p.length >= 10 && p.length <= 72;
  try {
    const code = s(b.code, 12).replace(/\D/g, ''), pw = s(b.password, 72), em = s(b.email).trim().toLowerCase();
    if (b.do === 'send') {
      const u = await who(); if (!u) return say({ error: 'login' }, 401);
      const tk = s(b.device, 64);
      if (/^[0-9a-f]{64}$/.test(tk) && (await api('/rest/v1/cp_devices?select=hash&user_id=eq.' + u.id + '&hash=eq.' + await mac('device', u.id, tk) + '&expires_at=gt.' + new Date().toISOString(), 'GET')).length) { await pass(u, u.sid); return say({ ok: true, done: true }); }
      const c = digits(), ph = b.email === true ? '' : await mobile(u.id), theirs = ph && !uk(ph), h = await mac('login', u.id, c);
      const wait = await rpc('cp_code_new', { p_user: u.id, p_session: u.sid, p_purpose: 'login', p_hash: theirs ? await mac('login', u.id, 'twilio') : h, p_mins: 10 });
      if (wait) return say({ ok: true, wait, text: hide(ph) });
      if (ph) { try { await text(ph, c); return say({ ok: true, wait: 0, text: hide(ph) }); } catch (e) { console.error((e as Error).message); } } // a text that won't go becomes an email
      if (theirs) await api('/rest/v1/cp_codes?purpose=eq.login&used_at=is.null&session_id=eq.' + u.sid + '&user_id=eq.' + u.id, 'PATCH', { hash: h }, { Prefer: 'return=minimal' });
      await mail(u.email, letter(c, false)); return say({ ok: true, wait: 0 });
    }
    if (b.do === 'check') {
      const u = await who(); if (!u) return say({ error: 'login' }, 401); if (code.length !== 6) return say({ error: 'wrong' });
      const r = await rpc('cp_code_try', { p_user: u.id, p_session: u.sid, p_purpose: 'login', p_hash: await asked(await mobile(u.id), 'login|' + u.id, code, 'purpose=eq.login&session_id=eq.' + u.sid + '&user_id=eq.' + u.id) }); if (r !== 'ok') return say({ error: r });
      await pass(u, u.sid); return say({ ok: true, device: b.remember === true ? await device(u.id, 43200) : null });
    }
    if (b.do === 'texts' || b.do === 'phone' || b.do === 'phone-check' || b.do === 'phone-off') {
      const u = await who(); if (!u || !await inside(u)) return say({ error: 'login' }, 401);
      if (b.do === 'texts') {
        // Funnal's own logins also hear what is still missing. Names and shapes only, never the keys.
        const no: string[] = []; if (await admin(u.email)) {
          ([['TWILIO_ACCOUNT_SID', tw[0], /^AC\w{32}$/, 'AC'], ['TWILIO_API_KEY', tw[1], /^SK\w{32}$/, 'SK'], ['TWILIO_API_SECRET', tw[2], /^\S{20,}$/, ''], ['TWILIO_VERIFY_SERVICE', vs, /^VA\w{32}$/, 'VA']] as [string, string, RegExp, string][])
            .forEach((x) => { if (!x[1]) no.push(x[0]); else if (!x[2].test(x[1])) no.push(x[0] + (x[3] ? ' (should start ' + x[3] + ' and be 34 long)' : ' (looks too short)')); });
        }
        return say({ ok: true, can: texts, world: !!vs, phone: hide(await mobile(u.id)), no });
      }
      const put = (o: unknown) => api('/rest/v1/cp_phones', 'POST', { user_id: u.id, updated_at: new Date().toISOString(), ...(o as object) }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
      if (b.do === 'phone-off') { await put({ phone: null, pending: null }); return say({ ok: true }); }
      if (!texts) return say({ error: 'off' });
      if (b.do === 'phone') {
        const n = s(b.phone, 30).replace(/\(0\)/g, '').replace(/[\s().-]/g, '').replace(/^00/, '+').replace(/^(\+440?|440?|0)7/, '+447'); if (!(uk(n) ? /^\+447\d{9}$/ : /^\+[1-9]\d{7,14}$/).test(n)) return say({ error: 'number' });
        if (!can(n)) return say({ error: 'uk' });
        const c = digits(), wait = await rpc('cp_code_new', { p_user: u.id, p_session: u.sid, p_purpose: 'phone', p_hash: await mac('phone', u.id, n, uk(n) ? c : 'twilio'), p_mins: 10 }); if (wait) return say({ ok: true, wait, text: hide(n) });
        await put({ pending: n });
        try { await text(n, c); } catch (e) { const m = (e as Error).message; console.error(m); return say({ error: 'text', why: await admin(u.email) ? m.replace(/^text /, '') : '' }); }
        return say({ ok: true, wait: 0, text: hide(n) });
      }
      const n = ((await api('/rest/v1/cp_phones?select=pending&user_id=eq.' + u.id, 'GET'))[0] || {}).pending; if (!n) return say({ error: 'expired' }); if (code.length !== 6) return say({ error: 'wrong' });
      const r = await rpc('cp_code_try', { p_user: u.id, p_session: u.sid, p_purpose: 'phone', p_hash: await asked(n, 'phone|' + u.id + '|' + n, code, 'purpose=eq.phone&session_id=eq.' + u.sid + '&user_id=eq.' + u.id) }); if (r !== 'ok') return say({ error: r });
      await put({ phone: n, pending: null }); return say({ ok: true });
    }
    if (b.do === 'forgot') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return say({ error: 'email' });
      // answered before the work is done, so the reply takes as long for a stranger as for a client
      later((async () => { try { const id = await rpc('cp_user', { p_email: em }); if (!id) return; const c = digits(); if (!await rpc('cp_code_new', { p_user: id, p_session: null, p_purpose: 'reset', p_hash: await mac('reset', id, c), p_mins: 10 })) await mail(em, letter(c, true)); } catch (e) { console.error('forgot:', (e as Error).message); } })());
      return say({ ok: true });
    }
    if (b.do === 'forgot-check') {
      const id = await rpc('cp_user', { p_email: em }); if (code.length !== 6 || !id) return say({ error: 'wrong' });
      const r = await rpc('cp_code_try', { p_user: id, p_session: null, p_purpose: 'reset', p_hash: await mac('reset', id, code) }); if (r !== 'ok') return say({ error: 'wrong' }); // the same answer for everyone
      const t = token(); await rpc('cp_code_new', { p_user: id, p_session: null, p_purpose: 'ticket', p_hash: await mac('ticket', id, t), p_mins: 15 }); return say({ ok: true, ticket: t });
    }
    if (b.do === 'forgot-set') {
      if (!strong(pw)) return say({ error: 'short' }); const id = await rpc('cp_user', { p_email: em }), t = s(b.ticket, 64); if (!id || !/^[0-9a-f]{64}$/.test(t)) return say({ error: 'expired' });
      if (await rpc('cp_code_try', { p_user: id, p_session: null, p_purpose: 'ticket', p_hash: await mac('ticket', id, t) }) !== 'ok') return say({ error: 'expired' });
      await api('/auth/v1/admin/users/' + id, 'PUT', { password: pw }); await rpc('cp_sign_out', { p_user: id, p_keep: null });
      const d = await device(id, 5); later(mail(em, changed()).catch((e) => console.error('notice:', e.message))); return say({ ok: true, device: d }); // their email is already proved, so the login that follows skips the code
    }
    if (b.do === 'change') {
      const u = await who(); if (!u) return say({ error: 'login' }, 401);
      if (!await inside(u)) return say({ error: 'login' }, 401);
      if (!strong(pw)) return say({ error: 'short' }); const old = s(b.current, 200); if (!old) return say({ error: 'current' });
      const r = await call(base + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: u.email, password: old }) });
      if (r.status === 429) return say({ error: 'locked' }); if (!r.ok) return say({ error: 'current' });
      await api('/auth/v1/admin/users/' + u.id, 'PUT', { password: pw }); await rpc('cp_sign_out', { p_user: u.id, p_keep: u.sid });
      later(mail(u.email, changed()).catch((e) => console.error('notice:', e.message))); return say({ ok: true });
    }
    return say({ error: 'bad request' }, 400);
  } catch (e) { console.error(b.do, (e as Error).message); return say({ error: 'broken' }, 500); }
}
declare const Deno: any, EdgeRuntime: any;
if (typeof Deno !== 'undefined') Deno.serve((req: Request) => handle(req, (k) => Deno.env.get(k), fetch, (p) => { try { EdgeRuntime.waitUntil(p); } catch (_) { /* runs on anyway */ } }));
