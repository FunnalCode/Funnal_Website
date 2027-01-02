// Hundred Cannons: the Pipeline Inbox (30 Dec 2026).
// Instagram and Facebook Page messages (through the Meta connection made in Settings → Social, kept in
// hl_social_auth) and Sam's Gmail, filtered to genuine enquiries. pg_cron calls /inbox/sync every 2 minutes.
// Conversations land in hl_inbox_threads / hl_inbox_messages and link to pipeline cards by Instagram handle,
// email address or name. Routes (last path segment): status, glink, callback, sync, send, read, kind, gdisconnect.
const SB = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CREW: Record<string, string> = { "sam@funnal.co.uk": "sam", "james@funnal.co.uk": "james" };
const MAILBOX = Object.keys(CREW).find((e) => CREW[e] === "sam")!; // only Sam's inbox comes in
const FN = `${SB}/functions/v1/inbox`;
const REDIRECT = `${FN}/callback`;
const GRAPH = "https://graph.facebook.com/v25.0";
const GSCOPE = "https://www.googleapis.com/auth/gmail.modify";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-hl-user", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers || {}) } });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  if (!r.ok) throw new Error(`db ${r.status}: ${t.slice(0, 200)}`); return j;
}
const upsert = (table: string, rows: any[], conflict = "id") => rows.length ? rest(`${table}?on_conflict=${conflict}`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) }) : Promise.resolve(null);
const patch = (table: string, q: string, body: any) => rest(`${table}?${q}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(body) });
async function one(table: string, q: string) { const r = await rest(`${table}?${q}&limit=1`); return (r && r[0]) || null; }
async function gAuth() { return await one("hl_inbox_auth", "id=eq.gmail&select=*"); }
async function saveG(p: Record<string, unknown>) { await upsert("hl_inbox_auth", [{ id: "gmail", ...p, updated_at: new Date().toISOString() }]); }
async function cfg(k: string) { const r = await one("hl_catalogue", `id=eq.cfg_${k}&select=note`); return (r && r.note) || null; }

// The timers prove themselves with the same secret the morning email uses. Without it, or a signed-in Sam or James, nobody can start a sync.
let CRON_KEY = "";
async function timer(req: Request) {
  const got = req.headers.get("x-cron-key") || ""; if (got.length < 32) return false;
  if (!CRON_KEY) { const r = await rest("hl_private?k=eq.cron_secret&select=v"); CRON_KEY = (r && r[0] && r[0].v) || ""; }
  return CRON_KEY.length >= 32 && got === CRON_KEY;
}
async function who(req: Request) {
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer /, ""); if (!tok) return null;
  const r = await fetch(`${SB}/auth/v1/user`, { headers: { apikey: req.headers.get("apikey") || SRK, Authorization: `Bearer ${tok}` } });
  if (!r.ok) return null;
  // the password isn't enough: this sign-in must also have had its code (see login/README.md)
  const c = await fetch(`${SB}/rest/v1/rpc/cp_ok`, { method: "POST", headers: { apikey: req.headers.get("apikey") || SRK, Authorization: `Bearer ${tok}`, "Content-Type": "application/json" }, body: "{}" }); if (!c.ok || (await c.json()) !== true) return null;
  const u = await r.json(); const e = (u.email || "").toLowerCase(); return CREW[e] ? { email: e, me: CREW[e] } : null;
}
const enc = new TextEncoder();
const b64u = (s: string) => s.replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]!));
async function hmac(s: string) { const k = await crypto.subtle.importKey("raw", enc.encode(SRK), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return b64u(btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(s)))))); }
const okReturn = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" && (/(^|\.)funnal\.co\.uk$/.test(x.hostname) || /\.webflow\.io$/.test(x.hostname)); } catch { return false; } };
const iso = (t: string | number | Date) => new Date(t).toISOString();
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

// ---------- matching conversations to pipeline cards ----------
const FREE = new Set(["gmail.com", "googlemail.com", "hotmail.com", "hotmail.co.uk", "outlook.com", "live.com", "live.co.uk", "yahoo.com", "yahoo.co.uk", "icloud.com", "me.com", "aol.com", "btinternet.com", "sky.com", "proton.me", "protonmail.com", "msn.com"]);
const handleOf = (s: string) => String(s || "").trim().toLowerCase().replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/^@/, "").replace(/[/?#].*$/, "");
const hostOf = (s: string) => { try { return new URL(/^https?:/.test(s) ? s : "https://" + s).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
const domOf = (e: string) => (String(e || "").toLowerCase().split("@")[1] || "");
let PROS: any[] | null = null;
async function prospects() { if (!PROS) PROS = await rest("hl_prospects?select=id,business,contact,insta,email,website,stage&limit=5000"); return PROS!; }
async function matchCard(t: any) {
  const ps = await prospects(); const uniq = (xs: any[]) => (xs.length === 1 ? xs[0].id : null);
  if (t.platform === "instagram" && t.peer_handle) { const h = t.peer_handle.toLowerCase(); const m = uniq(ps.filter((p) => p.insta && handleOf(p.insta) === h)); if (m) return m; }
  if (t.peer_email) { const e = t.peer_email.toLowerCase(); const m = uniq(ps.filter((p) => p.email && p.email.toLowerCase().trim() === e)); if (m) return m;
    const d = domOf(e); if (d && !FREE.has(d)) { const m2 = uniq(ps.filter((p) => (p.website && hostOf(p.website) === d) || (p.email && domOf(p.email) === d))); if (m2) return m2; } }
  if (t.peer_name && t.platform !== "email") { const n = t.peer_name.toLowerCase().trim(); if (n.length > 3) { const m = uniq(ps.filter((p) => [p.contact, p.business].some((x) => x && x.toLowerCase().trim() === n))); if (m) return m; } }
  return null;
}

// ---------- Meta: Instagram and Facebook Page messages ----------
async function meta() { const r = await one("hl_social_auth", "id=eq.meta&select=token,account"); return r && r.token && r.account ? r : null; }
async function graph(path: string, tok: string, params: Record<string, string> = {}, init?: RequestInit) {
  const q = new URLSearchParams({ ...params, access_token: tok });
  const r = await fetch(`${GRAPH}/${path}?${q}`, { signal: AbortSignal.timeout(25000), ...init }); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error((j.error && j.error.message) || `Meta ${r.status}`); (e as any).code = j.error && j.error.code; (e as any).sub = j.error && j.error.error_subcode; throw e; } return j;
}
async function metaSync(existing: Map<string, any>) {
  const m = await meta(); if (!m) return { skip: "Meta not connected" };
  const acc = m.account || {}; const out: any = {};
  const nap = (ms: number) => new Promise((r) => setTimeout(r, ms)); const stop = Date.now() + 80000;
  for (const [platform, plat, selfId] of [["instagram", "instagram", acc.ig_id], ["facebook", "messenger", acc.page_id]] as [string, string, string][]) {
    if (!selfId || !acc.page_id) continue; const pre = platform === "instagram" ? "ig:" : "fb:"; let n = 0;
    try {
      // 2 Jan: Instagram times out, or says "reduce the amount of data", when asked for several chats at once (a known
      // Meta fault). So walk its list one chat at a time, newest first, trying again when Meta stumbles, then open only
      // the chats that changed. One bad chat is skipped, never the lot. The walk stops in time for the next 2-minute run.
      let bad = 0, why = "";
      const again = async (f: () => Promise<any>, tries = 3) => { for (let k = 1; ; k++) { try { return await f(); } catch (e) { if (k >= tries || (e as any).code === 190 || Date.now() > stop) throw e; await nap(1500 * k); } } };
      const list: any[] = []; let after = "";
      const step = platform === "instagram" ? 1 : 20, most = platform === "instagram" ? 15 : 1;
      for (let k = 0; k < most && Date.now() < stop; k++) {
        try { const j = await again(() => graph(`${acc.page_id}/conversations`, m.token, { platform: plat, limit: String(step), fields: "id,updated_time", ...(after ? { after } : {}) }));
          list.push(...(j.data || [])); after = (j.paging && j.paging.next && j.paging.cursors && j.paging.cursors.after) || ""; if (!after) break; }
        catch (e) { if (!list.length) throw e; why = `list stopped at ${list.length}: ${(e as Error).message}`; break; }
      }
      const got = new Set<string>();
      for (const row of list) {
        const id = pre + row.id; const old = existing.get(id); if (got.has(id)) continue; got.add(id);
        if (old && old.meta && old.meta.updated === row.updated_time) continue;
        if (Date.now() > stop) { why = why || "ran out of time, carries on next run"; break; }
        const open = (n: number, att: string) => graph(row.id, m.token, { fields: `participants,messages.limit(${n}){id,message,from,to,created_time${att}}` });
        let c: any; try { c = { ...(await open(20, ",attachments").catch(() => open(8, ",attachments")).catch(() => open(5, ""))), id: row.id, updated_time: row.updated_time }; }
        catch (e) { bad++; why = (e as Error).message; if (bad > 4) break; continue; }
        const parts = ((c.participants && c.participants.data) || []) as any[]; const peer = parts.find((p) => String(p.id) !== String(selfId)) || {};
        const msgs = (((c.messages && c.messages.data) || []) as any[]).map((x) => {
          const mine = x.from && String(x.from.id) === String(selfId);
          const att = (((x.attachments && x.attachments.data) || []) as any[]).map((a) => ({ url: (a.image_data && a.image_data.url) || (a.video_data && a.video_data.url) || a.file_url || null, name: a.name || null, kind: a.image_data ? "image" : a.video_data ? "video" : "file" })).filter((a) => a.url);
          return { id: pre + x.id, thread_id: id, at: iso(x.created_time), from_me: !!mine, sender: mine ? null : ((x.from && (x.from.username || x.from.name)) || null), body: x.message || "", attachments: att, meta: {} };
        }).sort((a, b) => (a.at < b.at ? -1 : 1));
        if (!msgs.length) continue;
        const last = msgs[msgs.length - 1]; const lastIn = [...msgs].reverse().find((x) => !x.from_me);
        const newIn = lastIn && (!old || !old.last_in_at || lastIn.at > iso(old.last_in_at));
        const t: any = { id, platform, peer_id: peer.id ? String(peer.id) : null, peer_name: peer.name || peer.username || null, peer_handle: peer.username || null, peer_email: peer.email || null,
          snippet: clip(last.body || (last.attachments.length ? "Sent an attachment" : ""), 140), last_at: last.at, last_in_at: lastIn ? lastIn.at : (old && old.last_in_at) || null, last_from_me: last.from_me,
          unread: newIn ? !last.from_me : (old ? old.unread && !last.from_me : !last.from_me), meta: { ...((old && old.meta) || {}), updated: c.updated_time }, updated_at: new Date().toISOString() };
        if (!old) { t.kind = "enquiry"; t.prospect_id = await matchCard(t); } else if (!old.prospect_id) { t.prospect_id = await matchCard(t); }
        await upsert("hl_inbox_threads", [t]); await upsert("hl_inbox_messages", msgs); n++;
      }
      out[platform] = bad || why ? { listed: list.length, read: n, skipped: bad, why } : n;
    } catch (e) { out[platform] = { error: (e as Error).message }; }
  }
  return out;
}

// ---------- Gmail ----------
async function gToken(a: any) {
  const id = await cfg("gcal_client"); const g = await one("hl_gcal_auth", "id=eq.main&select=client_secret");
  if (!id || !g?.client_secret) throw new Error("The Google app details aren't saved (Settings → Calendar)");
  if (!a?.refresh_token) throw new Error("Not connected");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: g.client_secret, refresh_token: a.refresh_token, grant_type: "refresh_token" }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error === "invalid_grant" ? "Gmail access was removed or expired. Connect again" : `Gmail sign-in failed: ${j.error || r.status}`); (e as any).grant = j.error === "invalid_grant"; throw e; }
  return j.access_token as string;
}
async function gm(tok: string, path: string, init: RequestInit = {}) {
  const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/" + path, { ...init, headers: { Authorization: "Bearer " + tok, ...(init.body ? { "Content-Type": "application/json" } : {}), ...(init.headers || {}) } });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`Gmail ${r.status}: ${(j.error && j.error.message) || "request failed"}`); return j;
}
const dec = (s: string) => { try { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0))); } catch { return ""; } };
const H = (m: any, n: string) => { const h = ((m.payload && m.payload.headers) || []).find((x: any) => x.name.toLowerCase() === n.toLowerCase()); return h ? String(h.value) : ""; };
function addr(s: string) { const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>/.exec(s || ""); if (m) return { name: m[1].trim() || null, email: m[2].trim().toLowerCase() }; const e = (s || "").trim().toLowerCase(); return { name: null, email: e || null }; }
function bodyOf(p: any): { text: string; cal: boolean } {
  let plain = "", html = "", cal = false;
  const walk = (x: any) => { if (!x) return; const t = (x.mimeType || "").toLowerCase(); if (t === "text/calendar") cal = true;
    if (x.body && x.body.data) { if (t === "text/plain" && !plain) plain = dec(x.body.data); else if (t === "text/html" && !html) html = dec(x.body.data); }
    (x.parts || []).forEach(walk); };
  walk(p);
  let text = plain || html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"');
  // drop the quoted earlier messages under a reply
  const lines = text.replace(/\r/g, "").split("\n"); const keep: string[] = [];
  for (let i = 0; i < lines.length; i++) { const l = lines[i];
    if (/^On .{6,200}wrote:\s*$/.test(l) || (/^On .{6,200}$/.test(l) && /wrote:\s*$/.test(lines[i + 1] || "")) || /^-{2,}\s*Original Message\s*-{2,}/i.test(l) || /^From: .+/.test(l) && i > 2 && /^(Sent|Date): /.test(lines[i + 1] || "")) break;
    if (/^>/.test(l)) continue; keep.push(l); }
  text = keep.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return { text: clip(text, 8000), cal };
}
const AUTO_LOCAL = /^(no-?reply|do-?not-?reply|donotreply|notifications?|notify|mailer-daemon|postmaster|bounces?|alerts?|news(letter)?|marketing|billing|invoices?|receipts?|accounts?-?(team)?|security|automated|system|updates?|digest|team@)/i;
const AUTO_DOM = /(^|\.)(stripe\.com|webflow\.com|google\.com|googlemail\.com|facebookmail\.com|meta\.com|instagram\.com|linkedin\.com|tiktok\.com|calendly\.com|zoom\.us|apple\.com|amazon\.[a-z.]+|paypal\.[a-z.]+|xero\.com|intuit\.com|canva\.com|notion\.so|slack\.com|github\.com|supabase\.(com|io)|vercel\.com|mailchimp\.com|hubspot\.com|loom\.com|figma\.com|adobe\.com|dropbox\.com|squarespace\.com|wix\.com|godaddy\.com|shopify\.com|lastpass\.com|microsoft\.com|atlassian\.com|anthropic\.com|openai\.com|substack\.com|medium\.com|eventbrite\.[a-z.]+|uber\.com|deliveroo\.[a-z.]+|trustpilot\.com|monzo\.com|starlingbank\.com|hmrc\.gov\.uk|gov\.uk)$/i;
const FORM_SUBJ = /^New enquiry from funnal\.co\.uk/i;
async function classify(first: any, all: any[], peerEmail: string | null, rules: Map<string, string>) {
  const e = (peerEmail || "").toLowerCase(); const d = domOf(e);
  if (e && rules.has(e)) return rules.get(e)!; if (d && rules.has("@" + d)) return rules.get("@" + d)!;
  if (FORM_SUBJ.test(H(first, "Subject"))) return "enquiry";
  if (all.some((m) => (m.labelIds || []).includes("SENT"))) return "enquiry";
  if (e) { const ps = await prospects(); if (ps.some((p) => p.email && p.email.toLowerCase().trim() === e)) return "enquiry"; }
  const from = addr(H(first, "From")).email || ""; const local = from.split("@")[0] || "";
  if (H(first, "List-Unsubscribe") || H(first, "List-Id") || /bulk|list|junk/i.test(H(first, "Precedence")) || (H(first, "Auto-Submitted") && !/^no$/i.test(H(first, "Auto-Submitted")))) return "other";
  if (AUTO_LOCAL.test(local) || AUTO_DOM.test(domOf(from))) return "other";
  if (bodyOf(first.payload).cal || /^(Invitation|Updated invitation|Accepted|Declined|Tentatively accepted|Cancell?ed event|Canceled event)( with note)?:/i.test(H(first, "Subject"))) return "other";
  return "enquiry";
}
async function gmailSync(existing: Map<string, any>) {
  const a = await gAuth(); if (!a?.refresh_token) return { skip: "Gmail not connected" };
  let tok: string; try { tok = await gToken(a); } catch (e) { await saveG({ last_error: (e as Error).message, ...((e as any).grant ? { refresh_token: null } : {}) }); throw e; }
  const me = (a.email || MAILBOX).toLowerCase(); const days = a.last_sync ? 3 : 30;
  const rulesRows: any[] = await rest("hl_inbox_rules?select=sender,kind&limit=5000"); const rules = new Map(rulesRows.map((r) => [r.sender.toLowerCase(), r.kind]));
  const known = new Set<string>(((await rest(`hl_inbox_messages?select=id&id=like.em:*&at=gte.${encodeURIComponent(new Date(Date.now() - (days + 2) * 864e5).toISOString())}&limit=10000`)) || []).map((x: any) => x.id));
  const list = async (q: string) => { const r = await gm(tok, `messages?maxResults=100&q=${encodeURIComponent(q)}`); return (r.messages || []) as any[]; };
  const qs = [`in:inbox newer_than:${days}d -category:promotions -category:social -category:forums -category:updates`, `in:inbox newer_than:${days}d subject:"New enquiry from funnal.co.uk"`];
  const hits = (await Promise.all(qs.map(list))).flat();
  const sent = await list(`in:sent newer_than:${days}d`);
  const threads = new Set<string>();
  for (const m of hits) if (!known.has("em:" + m.id)) threads.add(m.threadId);
  for (const m of sent) if (!known.has("em:" + m.id) && existing.has("em:" + m.threadId)) threads.add(m.threadId);
  let n = 0;
  for (const tid of [...threads].slice(0, 40)) {
    const th = await gm(tok, `threads/${tid}?format=full`); const all = ((th.messages || []) as any[]).filter((m) => !(m.labelIds || []).includes("DRAFT")); if (!all.length) continue;
    const id = "em:" + tid; const old = existing.get(id); const first = all[0];
    const isMine = (m: any) => (m.labelIds || []).includes("SENT") || addr(H(m, "From")).email === me;
    const firstIn = all.find((m) => !isMine(m));
    let peer = { name: null as string | null, email: null as string | null };
    if (firstIn) { const rt = H(firstIn, "Reply-To"); peer = FORM_SUBJ.test(H(firstIn, "Subject")) && rt ? addr(rt) : addr(H(firstIn, "From")); }
    else peer = addr(H(first, "To").split(",")[0] || "");
    if (FORM_SUBJ.test(H(first, "Subject")) && !peer.name) { const b = bodyOf(first.payload).text; const nm = /Name:\s*(.+)/i.exec(b); if (nm) peer.name = nm[1].trim().slice(0, 80); }
    const msgs = all.map((m) => { const mine = isMine(m); const b = bodyOf(m.payload); const f = addr(H(m, "From"));
      return { id: "em:" + m.id, thread_id: id, at: iso(Number(m.internalDate) || H(m, "Date") || Date.now()), from_me: mine, sender: mine ? null : (FORM_SUBJ.test(H(m, "Subject")) ? "Website form" : (f.name || f.email)), body: b.text || m.snippet || "", attachments: [],
        meta: { mid: H(m, "Message-ID") || H(m, "Message-Id"), subject: H(m, "Subject"), to: H(m, "To"), unread: (m.labelIds || []).includes("UNREAD") } }; });
    const last = msgs[msgs.length - 1]; const lastIn = [...msgs].reverse().find((x) => !x.from_me);
    const t: any = { id, platform: "email", peer_id: peer.email, peer_name: peer.name || peer.email, peer_handle: null, peer_email: peer.email, subject: H(first, "Subject") || "(no subject)",
      snippet: clip((last.body || "").replace(/\s+/g, " "), 140), last_at: last.at, last_in_at: lastIn ? lastIn.at : null, last_from_me: last.from_me,
      unread: msgs.some((x) => !x.from_me && x.meta.unread), meta: { ...((old && old.meta) || {}) }, updated_at: new Date().toISOString() };
    if (!old) { t.kind = await classify(first, all, peer.email, rules); t.prospect_id = await matchCard(t); }
    else { if (!old.prospect_id) t.prospect_id = await matchCard(t); if (old.kind === "other" && all.some((m) => (m.labelIds || []).includes("SENT"))) t.kind = "enquiry"; }
    await upsert("hl_inbox_threads", [t]); await upsert("hl_inbox_messages", msgs); n++;
  }
  await saveG({ last_sync: new Date().toISOString(), last_error: null });
  return { threads: n };
}
function mime(o: { from: string; to: string; subject: string; text: string; inReplyTo?: string; refs?: string }) {
  const h = (s: string) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${btoa(String.fromCharCode(...enc.encode(s)))}?=`);
  const body = btoa(String.fromCharCode(...enc.encode(o.text))).replace(/.{76}/g, "$&\r\n");
  const lines = [`From: ${o.from}`, `To: ${o.to}`, `Subject: ${h(o.subject)}`, "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64"];
  if (o.inReplyTo) lines.push(`In-Reply-To: ${o.inReplyTo}`, `References: ${o.refs || o.inReplyTo}`);
  const raw = lines.join("\r\n") + "\r\n\r\n" + body; let bin = ""; for (const c of enc.encode(raw)) bin += String.fromCharCode(c); return b64u(btoa(bin));
}

async function syncAll() {
  const rows: any[] = await rest("hl_inbox_threads?select=id,last_at,last_in_at,unread,kind,prospect_id,meta&limit=10000");
  const existing = new Map(rows.map((r) => [r.id, r])); PROS = null;
  const out: any = {};
  out.meta = await metaSync(existing).catch((e) => ({ error: (e as Error).message }));
  out.gmail = await gmailSync(existing).catch((e) => ({ error: (e as Error).message }));
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const u = new URL(req.url); const route = u.pathname.split("/").filter(Boolean).pop();
  try {
    if (route === "callback") {
      const [body, sig] = (u.searchParams.get("state") || "").split("."); let st: any = {};
      try { st = JSON.parse(atob((body || "").replace(/-/g, "+").replace(/_/g, "/"))); } catch { /* bad state */ }
      const back = (q: string) => Response.redirect(((okReturn(st.ret || "") ? st.ret : "https://funnal.co.uk/crew").replace(/#.*$/, "")) + (/\?/.test(st.ret || "") ? "&" : "?") + q + "#pipeline", 302);
      if (!sig || sig !== (await hmac(body)) || !(st.exp > Date.now())) return back("inbox=expired");
      if (u.searchParams.get("error")) return back("inbox=" + encodeURIComponent(u.searchParams.get("error")!));
      const id = await cfg("gcal_client"); const g = await one("hl_gcal_auth", "id=eq.main&select=client_secret");
      const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: u.searchParams.get("code") || "", client_id: id || "", client_secret: (g && g.client_secret) || "", redirect_uri: REDIRECT, grant_type: "authorization_code" }) });
      const j = await r.json(); if (!r.ok || !j.refresh_token) { await saveG({ last_error: j.error_description || j.error || "Google did not hand over a refresh token" }); return back("inbox=failed"); }
      const prof = await (await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", { headers: { Authorization: "Bearer " + j.access_token } })).json().catch(() => ({}));
      const em = String(prof.emailAddress || "").toLowerCase();
      if (em !== MAILBOX) { await fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(j.refresh_token), { method: "POST" }).catch(() => {}); await saveG({ last_error: `That was ${em || "another account"}. Only ${MAILBOX} comes into the Inbox` }); return back("inbox=wrong"); }
      await saveG({ refresh_token: j.refresh_token, email: em, connected_by: st.me, last_error: null, last_sync: null });
      const first = syncAll().catch(() => { /* shown in status */ }); const ER = (globalThis as any).EdgeRuntime; if (ER && ER.waitUntil) ER.waitUntil(first); else await first;
      return back("inbox=ok");
    }
    if (route === "sync" && await timer(req)) return J(await syncAll());
    const w = await who(req); if (!w) return J({ error: "Sign in as Sam or James" }, 401);
    const body: any = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (route === "status") {
      const g = await gAuth(); const m = await one("hl_social_auth", "id=eq.meta&select=token,account,last_error,app_id");
      const hasClient = !!(await cfg("gcal_client")) && !!(await one("hl_gcal_auth", "id=eq.main&select=client_secret"))?.client_secret;
      return J({ gmail: { connected: !!g?.refresh_token, email: g?.email || null, by: g?.connected_by || null, last_sync: g?.last_sync || null, last_error: g?.last_error || null, hasClient, mailbox: MAILBOX },
        meta: { connected: !!m?.token, hasApp: !!m?.app_id, ig: (m?.account || {}).ig_user || null, page: (m?.account || {}).page_name || null, msgs: !!(m?.account || {}).msgs },
        redirect: REDIRECT });
    }
    if (route === "glink") {
      const id = await cfg("gcal_client"); if (!id) return J({ error: "The Google app isn't set up yet (Settings → Calendar)" }, 400);
      const ret = okReturn(body.ret || "") ? body.ret : "https://funnal.co.uk/crew";
      const sb = b64u(btoa(JSON.stringify({ me: w.me, ret, exp: Date.now() + 15 * 60000 })));
      const q = new URLSearchParams({ client_id: id, redirect_uri: REDIRECT, response_type: "code", scope: GSCOPE, access_type: "offline", prompt: "consent", login_hint: MAILBOX, state: sb + "." + (await hmac(sb)) });
      return J({ url: "https://accounts.google.com/o/oauth2/v2/auth?" + q.toString() });
    }
    if (route === "sync") return J(await syncAll());
    const t = body.thread ? await one("hl_inbox_threads", `id=eq.${encodeURIComponent(body.thread)}&select=*`) : null;
    if (["send", "read", "kind"].includes(route || "") && !t) return J({ error: "That conversation wasn't found" }, 404);
    if (route === "read") {
      await patch("hl_inbox_threads", `id=eq.${encodeURIComponent(t.id)}`, { unread: false });
      if (t.platform === "email") { try { const a = await gAuth(); const tok = await gToken(a); await gm(tok, `threads/${t.id.slice(3)}/modify`, { method: "POST", body: JSON.stringify({ removeLabelIds: ["UNREAD"] }) }); } catch { /* still read here */ } }
      return J({ ok: true });
    }
    if (route === "kind") {
      const k = body.kind === "other" ? "other" : "enquiry"; await patch("hl_inbox_threads", `id=eq.${encodeURIComponent(t.id)}`, { kind: k });
      if (body.remember && t.peer_email) await upsert("hl_inbox_rules", [{ sender: t.peer_email.toLowerCase(), kind: k, by: w.me, at: new Date().toISOString() }], "sender");
      return J({ ok: true });
    }
    if (route === "send") {
      const text = String(body.text || "").trim(); if (!text) return J({ error: "Write a message first" }, 400); if (text.length > 4000) return J({ error: "That's too long for one message" }, 400);
      const now = new Date().toISOString();
      if (t.platform === "email") {
        const a = await gAuth(); const tok = await gToken(a);
        const msgs: any[] = await rest(`hl_inbox_messages?thread_id=eq.${encodeURIComponent(t.id)}&select=meta,from_me,at&order=at.asc`);
        const lastIn = [...msgs].reverse().find((x) => !x.from_me) || msgs[msgs.length - 1]; const mid = lastIn && lastIn.meta && lastIn.meta.mid;
        const refs = msgs.map((x) => x.meta && x.meta.mid).filter(Boolean).join(" ");
        if (!t.peer_email) return J({ error: "There's no email address to reply to" }, 400);
        const subj = /^re:/i.test(t.subject || "") ? t.subject : "Re: " + (t.subject || "");
        const sent = await gm(tok, "messages/send", { method: "POST", body: JSON.stringify({ raw: mime({ from: a.email || MAILBOX, to: t.peer_email, subject: subj, text, inReplyTo: mid, refs }), threadId: t.id.slice(3) }) });
        await upsert("hl_inbox_messages", [{ id: "em:" + sent.id, thread_id: t.id, at: now, from_me: true, sender: null, body: text, attachments: [], meta: { by: w.me } }]);
      } else {
        const m = await meta(); if (!m) return J({ error: "Instagram and Facebook aren't connected" }, 400);
        if (t.last_in_at && Date.now() - new Date(t.last_in_at).getTime() > 24 * 3600e3) return J({ error: "It's been over 24 hours since their last message, so Meta only lets you reply in the app", closed: true }, 400);
        try { const r = await graph(`${m.account.page_id}/messages`, m.token, {}, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipient: { id: t.peer_id }, message: { text }, messaging_type: "RESPONSE" }) });
          await upsert("hl_inbox_messages", [{ id: (t.platform === "instagram" ? "ig:" : "fb:") + (r.message_id || crypto.randomUUID()), thread_id: t.id, at: now, from_me: true, sender: null, body: text, attachments: [], meta: { by: w.me } }]); }
        catch (e) { const code = (e as any).code; return J({ error: code === 10 || (e as any).sub === 2018278 ? "Meta's 24-hour reply window has closed. Reply in the app" : (e as Error).message, closed: code === 10 }, 400); }
      }
      await patch("hl_inbox_threads", `id=eq.${encodeURIComponent(t.id)}`, { last_at: now, last_from_me: true, unread: false, snippet: clip(text.replace(/\s+/g, " "), 140), updated_at: now });
      return J({ ok: true });
    }
    if (route === "gdisconnect") { const a = await gAuth(); if (a?.refresh_token) await fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(a.refresh_token), { method: "POST" }).catch(() => {}); await saveG({ refresh_token: null, email: null, connected_by: null, last_error: null }); return J({ ok: true }); }
    return J({ error: "Unknown route" }, 404);
  } catch (e) { return J({ error: (e as Error).message }, 500); }
});
