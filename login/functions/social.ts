// Hundred Cannons: social analytics for Instagram, Facebook and TikTok (26 Dec 2026).
// One of the crew connects each platform once. Tokens and app secrets stay in hl_social_auth, which no browser
// can read. pg_cron calls /social/sync every morning and the numbers land in hl_social_daily, one row per
// platform per day, which the Pipeline's Analytics page reads.
// Routes (last path segment): status, app, link, callback, sync, disconnect.
const SB = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CREW: Record<string, string> = { "sam@funnal.co.uk": "sam", "james@funnal.co.uk": "james" };
const FN = `${SB}/functions/v1/social`;
const REDIRECT = `${FN}/callback`;
const GV = "v25.0";
const GRAPH = `https://graph.facebook.com/${GV}`;
const META_SCOPES = "pages_show_list,pages_read_engagement,read_insights,instagram_basic,instagram_manage_insights,business_management,pages_messaging,pages_manage_metadata,instagram_manage_messages";
const TT_SCOPES = "user.info.basic,user.info.stats,video.list";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-hl-user", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers || {}) } });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  if (!r.ok) throw new Error(`db ${r.status}: ${t.slice(0, 200)}`); return j;
}
async function auth(id: string): Promise<any> { const r = await rest(`hl_social_auth?id=eq.${id}&select=*`); return (r && r[0]) || null; }
async function saveAuth(id: string, p: Record<string, unknown>) { await rest("hl_social_auth?on_conflict=id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ id, ...p, updated_at: new Date().toISOString() }) }); }
async function saveDay(platform: string, day: string, m: Record<string, unknown>) {
  // merge with what's already stored for that day, so a later partial pull never wipes numbers
  const old = await rest(`hl_social_daily?platform=eq.${platform}&day=eq.${day}&select=m`);
  const merged = { ...((old && old[0] && old[0].m) || {}), ...m };
  await rest("hl_social_daily?on_conflict=platform,day", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ platform, day, m: merged, updated_at: new Date().toISOString() }) });
}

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

// ---------- dates (London) ----------
const londonDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);
const addDays = (d: string, n: number) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
function londonMidnight(d: string) { // unix seconds of 00:00 London on day d
  const p = new Date(d + "T12:00:00Z"); const off = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "shortOffset" }).formatToParts(p).find((x) => x.type === "timeZoneName")?.value || "GMT";
  const m = off.match(/GMT([+-]\d+)?/); const h = m && m[1] ? +m[1] : 0; return Math.floor(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), -h) / 1000);
}

// ---------- Meta (Instagram + Facebook Page) ----------
async function graph(path: string, tok: string, params: Record<string, string> = {}) {
  const q = new URLSearchParams({ ...params, access_token: tok });
  const r = await fetch(`${GRAPH}/${path}${path.includes("?") ? "&" : "?"}${q}`); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error(`Meta: ${(j.error && j.error.message) || r.status}`); (e as any).code = j.error && j.error.code; throw e; } return j;
}
// all metrics in one call; if Meta rejects one (a retired metric), fall back to one at a time
async function igDay(ig: string, tok: string, metrics: string[], day: string) {
  const base = { period: "day", metric_type: "total_value", since: String(londonMidnight(day)), until: String(londonMidnight(addDays(day, 1))) };
  const read = (j: any) => { const m: any = {}; for (const d of j.data || []) { if (d.total_value && typeof d.total_value.value === "number") m[d.name] = d.total_value.value; } return m; };
  try { return read(await graph(`${ig}/insights`, tok, { ...base, metric: metrics.join(",") })); }
  catch { const m: any = {}; for (const k of metrics) { try { Object.assign(m, read(await graph(`${ig}/insights`, tok, { ...base, metric: k }))); } catch { /* skip */ } } return m; }
}
async function fbDay(page: string, tok: string, map: Record<string, string>, day: string) {
  const base = { period: "day", since: String(londonMidnight(day)), until: String(londonMidnight(addDays(day, 1))) };
  const back: Record<string, string> = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
  const read = (j: any) => { const m: any = {}; for (const d of j.data || []) { let t = 0, any = false; for (const v of d.values || []) { if (typeof v.value === "number") { t += v.value; any = true; } } if (any && back[d.name]) m[back[d.name]] = t; } return m; };
  try { return read(await graph(`${page}/insights`, tok, { ...base, metric: Object.values(map).join(",") })); }
  catch { const m: any = {}; for (const k of Object.values(map)) { try { Object.assign(m, read(await graph(`${page}/insights`, tok, { ...base, metric: k }))); } catch { /* skip */ } } return m; }
}
const IG_DAY = ["reach", "views", "accounts_engaged", "total_interactions", "likes", "comments", "shares", "saves", "profile_views", "profile_links_taps", "website_clicks"];
const FB_DAY: Record<string, string> = { views: "page_media_view", reach: "page_total_media_view_unique", engagement: "page_post_engagements", visits: "page_views_total", follows_new: "page_daily_follows_unique" };

async function metaDay(a: any, day: string) {
  const acc = a.account || {}; const tok = a.token; const out: any = {};
  if (acc.ig_id) { const m = await igDay(acc.ig_id, tok, IG_DAY, day);
    if (Object.keys(m).length) { await saveDay("instagram", day, m); out.instagram = Object.keys(m).length; } }
  if (acc.page_id) { const m = await fbDay(acc.page_id, tok, FB_DAY, day);
    if (Object.keys(m).length) { await saveDay("facebook", day, m); out.facebook = Object.keys(m).length; } }
  return out;
}
async function metaSync(backfill = 0) {
  const a = await auth("meta"); if (!a?.token) return { skip: "not connected" };
  const acc = a.account || {}; const today = londonDay(new Date()); const res: any = { days: [] };
  try {
    // follower counts are a snapshot, kept on today's row
    if (acc.ig_id) { const u = await graph(acc.ig_id, a.token, { fields: "followers_count,follows_count,media_count,username" }); await saveDay("instagram", today, { followers: u.followers_count, posts: u.media_count }); res.ig_followers = u.followers_count; }
    if (acc.page_id) { const p = await graph(acc.page_id, a.token, { fields: "followers_count,fan_count,name" }); await saveDay("facebook", today, { followers: p.followers_count ?? p.fan_count }); res.fb_followers = p.followers_count ?? p.fan_count; }
    // yesterday and the day before (Meta can be up to 48 hours late), or a longer stretch when first connected
    const n = Math.max(2, backfill); for (let i = n; i >= 1; i--) { const d = addDays(today, -i); res.days.push({ d, ...(await metaDay(a, d)) }); }
    await saveAuth("meta", { last_sync: new Date().toISOString(), last_error: null }); return res;
  } catch (e) { const msg = (e as Error).message; await saveAuth("meta", { last_error: msg, ...((e as any).code === 190 ? { token: null } : {}) }); throw e; }
}
async function metaConnect(code: string, a: any) {
  const t1 = await (await fetch(`${GRAPH}/oauth/access_token?` + new URLSearchParams({ client_id: a.app_id, client_secret: a.app_secret, redirect_uri: REDIRECT, code }))).json();
  if (!t1.access_token) throw new Error((t1.error && t1.error.message) || "Meta did not hand over a token");
  const t2 = await (await fetch(`${GRAPH}/oauth/access_token?` + new URLSearchParams({ grant_type: "fb_exchange_token", client_id: a.app_id, client_secret: a.app_secret, fb_exchange_token: t1.access_token }))).json();
  const user = t2.access_token || t1.access_token;
  // a Page token made from a long-lived user token doesn't expire
  const pages = await graph("me/accounts", user, { fields: "id,name,access_token,instagram_business_account{id,username}", limit: "50" });
  const list = (pages.data || []) as any[]; if (!list.length) throw new Error("No Facebook Page came through. Tick your Funnal Page when Facebook asks");
  const pick = list.find((p) => /funnal/i.test(p.name) && p.instagram_business_account) || list.find((p) => p.instagram_business_account) || list[0];
  // 30 Dec: the Inbox needs the messaging permissions too; note whether they were granted
  let msgs = false; try { const perms = await graph("me/permissions", user); const ok = new Set(((perms.data || []) as any[]).filter((x) => x.status === "granted").map((x) => x.permission)); msgs = ok.has("pages_messaging") && ok.has("instagram_manage_messages"); } catch { /* unknown */ }
  return { token: pick.access_token, account: { page_id: pick.id, page_name: pick.name, ig_id: pick.instagram_business_account?.id || null, ig_user: pick.instagram_business_account?.username || null, msgs, pages: list.map((p) => ({ id: p.id, name: p.name })) } };
}

// ---------- TikTok ----------
async function ttToken(a: any) {
  if (a.token && a.token_expires && new Date(a.token_expires).getTime() > Date.now() + 5 * 60e3) return a.token as string;
  if (!a.refresh_token) throw new Error("Not connected");
  const r = await fetch("https://open.tiktokapis.com/v2/oauth/token/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_key: a.app_id, client_secret: a.app_secret, grant_type: "refresh_token", refresh_token: a.refresh_token }) });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) { const e = new Error(`TikTok: ${j.error_description || j.error || "token refresh failed"}`); (e as any).grant = j.error === "invalid_grant"; throw e; }
  await saveAuth("tiktok", { token: j.access_token, refresh_token: j.refresh_token || a.refresh_token, token_expires: new Date(Date.now() + (j.expires_in || 86400) * 1000).toISOString() });
  return j.access_token as string;
}
async function ttSync() {
  const a = await auth("tiktok"); if (!a?.refresh_token) return { skip: "not connected" };
  try {
    const tok = await ttToken(a); const today = londonDay(new Date());
    const u = await (await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,follower_count,following_count,likes_count,video_count", { headers: { Authorization: "Bearer " + tok } })).json();
    if (u.error && u.error.code && u.error.code !== "ok") throw new Error(`TikTok: ${u.error.message || u.error.code}`);
    const user = (u.data && u.data.user) || {};
    // totals across recent public videos (up to 200); the page works out each day's gain from these
    let cursor: number | null = null, views = 0, likes = 0, comments = 0, shares = 0, n = 0;
    for (let i = 0; i < 10; i++) {
      const r = await fetch("https://open.tiktokapis.com/v2/video/list/?fields=id,view_count,like_count,comment_count,share_count", { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify(cursor ? { max_count: 20, cursor } : { max_count: 20 }) });
      const j = await r.json(); if (j.error && j.error.code && j.error.code !== "ok") throw new Error(`TikTok: ${j.error.message || j.error.code}`);
      for (const v of (j.data && j.data.videos) || []) { views += v.view_count || 0; likes += v.like_count || 0; comments += v.comment_count || 0; shares += v.share_count || 0; n++; }
      if (!(j.data && j.data.has_more)) break; cursor = j.data.cursor;
    }
    const m = { followers: user.follower_count ?? null, likes_total: user.likes_count ?? null, videos: user.video_count ?? null, v_views: views, v_likes: likes, v_comments: comments, v_shares: shares, v_count: n };
    await saveDay("tiktok", today, m);
    await saveAuth("tiktok", { last_sync: new Date().toISOString(), last_error: null, account: { ...(a.account || {}), name: user.display_name || (a.account || {}).name || null } });
    return m;
  } catch (e) { await saveAuth("tiktok", { last_error: (e as Error).message, ...((e as any).grant ? { refresh_token: null, token: null } : {}) }); throw e; }
}
async function ttConnect(code: string, a: any) {
  const r = await fetch("https://open.tiktokapis.com/v2/oauth/token/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_key: a.app_id, client_secret: a.app_secret, code, grant_type: "authorization_code", redirect_uri: REDIRECT }) });
  const j = await r.json().catch(() => ({})); if (!j.access_token) throw new Error(j.error_description || j.error || "TikTok did not hand over a token");
  const scope = String(j.scope || ""); const missing = TT_SCOPES.split(",").filter((s) => !scope.includes(s));
  return { token: j.access_token, refresh_token: j.refresh_token, token_expires: new Date(Date.now() + (j.expires_in || 86400) * 1000).toISOString(), account: { open_id: j.open_id, missing } };
}

async function syncAll(backfill = 0) {
  const out: any = {};
  out.meta = await metaSync(backfill).catch((e) => ({ error: (e as Error).message }));
  out.tiktok = await ttSync().catch((e) => ({ error: (e as Error).message }));
  return out;
}
function pub(a: any) {
  if (!a) return { hasApp: false, connected: false };
  return { hasApp: !!(a.app_id && a.app_secret), appId: a.app_id || null, connected: !!(a.token || a.refresh_token), account: (() => { const x = { ...(a.account || {}) }; delete x.pages; return x; })(), pages: (a.account || {}).pages || [], by: a.connected_by || null, last_sync: a.last_sync || null, last_error: a.last_error || null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const u = new URL(req.url); const route = u.pathname.split("/").filter(Boolean).pop();
  try {
    if (route === "callback") {
      const [body, sig] = (u.searchParams.get("state") || "").split("."); let st: any = {};
      try { st = JSON.parse(atob((body || "").replace(/-/g, "+").replace(/_/g, "/"))); } catch { /* bad state */ }
      const back = (q: string) => Response.redirect(((okReturn(st.ret || "") ? st.ret : "https://funnal.co.uk/crew").replace(/#.*$/, "")) + (/\?/.test(st.ret || "") ? "&" : "?") + q + "#pipeline", 302);
      if (!sig || sig !== (await hmac(body)) || !(st.exp > Date.now()) || !["meta", "tiktok"].includes(st.p)) return back("social=expired");
      const err = u.searchParams.get("error") || u.searchParams.get("error_reason"); if (err) return back(`social=${st.p}_${encodeURIComponent(err)}`);
      const a = await auth(st.p);
      try {
        const got = st.p === "meta" ? await metaConnect(u.searchParams.get("code") || "", a) : await ttConnect(u.searchParams.get("code") || "", a);
        await saveAuth(st.p, { ...got, connected_by: st.me, last_error: null });
        // the first pull (four weeks of Meta history) carries on after the redirect
        const first = (st.p === "meta" ? metaSync(28) : ttSync()).catch(() => { /* shown in status */ });
        const ER = (globalThis as any).EdgeRuntime; if (ER && ER.waitUntil) ER.waitUntil(first); else await first;
        return back(`social=${st.p}_ok`);
      } catch (e) { await saveAuth(st.p, { last_error: (e as Error).message }); return back(`social=${st.p}_failed`); }
    }
    if (route === "sync" && await timer(req)) return J(await syncAll());
    const w = await who(req); if (!w) return J({ error: "Sign in as Sam or James" }, 401);
    const body: any = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const p = String(body.p || ""); const okP = p === "meta" || p === "tiktok";
    if (route === "status") return J({ meta: pub(await auth("meta")), tiktok: pub(await auth("tiktok")), redirect: REDIRECT });
    if (route === "app") {
      if (!okP) return J({ error: "Pick Meta or TikTok" }, 400);
      const id = String(body.id || "").trim(), sec = String(body.secret || "").trim();
      if (!id || id.length < 6) return J({ error: p === "meta" ? "That doesn't look like a Meta App ID" : "That doesn't look like a TikTok client key" }, 400);
      if (!sec || sec.length < 10) return J({ error: "That doesn't look like an app secret" }, 400);
      await saveAuth(p, { app_id: id, app_secret: sec }); return J({ ok: true });
    }
    if (route === "link") {
      if (!okP) return J({ error: "Pick Meta or TikTok" }, 400);
      const a = await auth(p); if (!a?.app_id || !a?.app_secret) return J({ error: "Save the app details first" }, 400);
      const ret = okReturn(body.ret || "") ? body.ret : "https://funnal.co.uk/crew";
      const sb = b64u(btoa(JSON.stringify({ p, me: w.me, ret, exp: Date.now() + 15 * 60000 }))); const state = sb + "." + (await hmac(sb));
      const url = p === "meta"
        ? `https://www.facebook.com/${GV}/dialog/oauth?` + new URLSearchParams({ client_id: a.app_id, redirect_uri: REDIRECT, state, scope: META_SCOPES, response_type: "code" })
        : "https://www.tiktok.com/v2/auth/authorize/?" + new URLSearchParams({ client_key: a.app_id, redirect_uri: REDIRECT, state, scope: TT_SCOPES, response_type: "code" });
      return J({ url });
    }
    if (route === "sync") return J(await syncAll());
    if (route === "disconnect") { if (!okP) return J({ error: "Pick Meta or TikTok" }, 400); await saveAuth(p, { token: null, refresh_token: null, token_expires: null, account: {}, connected_by: null, last_error: null }); return J({ ok: true }); }
    return J({ error: "Unknown route" }, 404);
  } catch (e) { return J({ error: (e as Error).message }, 500); }
});
