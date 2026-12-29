-- Chat, change requests, Funnal's own email alerts, the first-login welcome and the website reveal. Clients are never emailed.
alter table public.cp_portals drop constraint cp_portals_spaces_check;
alter table public.cp_portals add constraint cp_portals_spaces_check check (spaces <@ array['start','calendar','website','crm','branding','docs','payments','changes','chat']);
alter table public.cp_portals alter column spaces set default array['start','docs','payments','changes','chat'];
alter table public.cp_projects add column reveal_at timestamptz, add column revealed_at timestamptz;

create table public.cp_messages (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.cc_clients(id) on delete cascade, us boolean not null, who_email text, who text not null default '',
  body text not null default '' check (length(body) <= 2000), photo text, created_at timestamptz not null default now(), check (body <> '' or photo is not null));
create index cp_messages_by on public.cp_messages (client_id, created_at desc);
create table public.cp_requests (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.cc_clients(id) on delete cascade, about text not null default 'other' check (about in ('website','social','crm','branding','other')),
  body text not null check (length(body) between 1 and 2000), photo text, status text not null default 'new' check (status in ('new','doing','done')), reply text check (length(reply) <= 600), who text not null default '', us boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), done_at timestamptz);
create index cp_requests_by on public.cp_requests (client_id, created_at desc);
create table public.cp_seen (client_id uuid not null references public.cc_clients(id) on delete cascade, us boolean not null, at timestamptz not null default now(), primary key (client_id, us));
create table public.cp_welcomed (email text primary key, at timestamptz not null default now());
create table public.cp_events (id bigint generated always as identity primary key, client_id uuid not null references public.cc_clients(id) on delete cascade, kind text not null, who text not null default '', line text not null default '', ref uuid, created_at timestamptz not null default now(), sent_at timestamptz, tries int not null default 0);
create index cp_events_wait on public.cp_events (created_at) where sent_at is null;
create table public.cp_alerts (email text primary key);

do $$ declare t text; begin foreach t in array array['cp_messages','cp_requests','cp_seen','cp_welcomed','cp_events','cp_alerts'] loop
  execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t); execute format('grant select on public.%I to authenticated', t); execute format('grant select, insert, update, delete on public.%I to service_role', t); end loop; end $$;
create policy "see own once open" on public.cp_messages for select to authenticated using (public.cp_can(client_id));
create policy "see own once open" on public.cp_requests for select to authenticated using (public.cp_can(client_id));
create policy "see own once open" on public.cp_seen for select to authenticated using (public.cp_can(client_id));
create policy "see self" on public.cp_welcomed for select to authenticated using (public.cp_ok() and email = lower(auth.jwt() ->> 'email'));
create policy "funnal only" on public.cp_events for select to authenticated using (public.cp_ok() and public.cc_is_admin());
create policy "funnal only" on public.cp_alerts for select to authenticated using (public.cp_ok() and public.cc_is_admin());
-- Funnal moves a request along and answers it. Everything else goes through the functions below.
grant update (status, reply, done_at), delete on public.cp_requests to authenticated;
create policy "funnal manages" on public.cp_requests for update to authenticated using (public.cp_ok() and public.cc_is_admin()) with check (public.cp_ok() and public.cc_is_admin());
create policy "funnal deletes" on public.cp_requests for delete to authenticated using (public.cp_ok() and public.cc_is_admin());
create trigger cp_requests_touch before update on public.cp_requests for each row execute function public.cc_touch();

create function public.cp_has(c uuid, s text) returns boolean language sql stable security definer set search_path to 'public' as $$ select public.cp_can(c) and (public.cc_is_admin() or exists (select 1 from public.cp_portals where client_id = c and s = any (spaces))) $$;
create function public.cp_name(c uuid) returns text language sql stable security definer set search_path to 'public' as $$
  select coalesce(nullif(trim((select name from public.cc_members where email = lower(auth.jwt() ->> 'email'))), ''), (select contact_name from public.cc_clients where id = c), '') $$;
create function public.cp_photo_ok(c uuid, p text) returns boolean language sql immutable set search_path to 'public' as $$ select p is null or p ~ ('^' || c::text || '/[0-9a-f-]{36}\.jpg$') $$;

create function public.cp_say(c uuid, p_body text, p_photo text default null) returns public.cp_messages language plpgsql security definer set search_path to 'public' as $$
declare m public.cp_messages; a boolean := public.cc_is_admin(); b text := trim(coalesce(p_body, ''));
begin
  if not public.cp_has(c, 'chat') or not public.cp_photo_ok(c, p_photo) then raise exception 'Not allowed'; end if;
  if not a and (select count(*) from public.cp_messages where client_id = c and not us and created_at > now() - interval '1 hour') >= 80 then raise exception 'Slow down'; end if;
  insert into public.cp_messages (client_id, us, who_email, who, body, photo) values (c, a, lower(auth.jwt() ->> 'email'), public.cp_name(c), b, p_photo) returning * into m;
  insert into public.cp_seen values (c, a, m.created_at) on conflict (client_id, us) do update set at = greatest(cp_seen.at, excluded.at);
  return m;
end $$;
create function public.cp_ask(c uuid, p_about text, p_body text, p_photo text default null) returns public.cp_requests language plpgsql security definer set search_path to 'public' as $$
declare r public.cp_requests; a boolean := public.cc_is_admin();
begin
  if not public.cp_has(c, 'changes') or not public.cp_photo_ok(c, p_photo) then raise exception 'Not allowed'; end if;
  if not a and (select count(*) from public.cp_requests where client_id = c and not us and created_at > now() - interval '1 day') >= 40 then raise exception 'Slow down'; end if;
  insert into public.cp_requests (client_id, about, body, photo, who, us) values (c, p_about, trim(p_body), p_photo, public.cp_name(c), a) returning * into r; return r;
end $$;
create function public.cp_saw(c uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin if not public.cp_can(c) then raise exception 'Not allowed'; end if; insert into public.cp_seen values (c, public.cc_is_admin(), now()) on conflict (client_id, us) do update set at = now(); end $$;
create function public.cp_hello() returns void language plpgsql security definer set search_path to 'public' as $$
declare e text := lower(auth.jwt() ->> 'email'); k uuid := (select client_id from public.cc_members where email = e and role = 'client');
begin
  if k is null or not public.cp_can(k) then raise exception 'Not allowed'; end if;
  insert into public.cp_welcomed values (e) on conflict do nothing; if found then insert into public.cp_events (client_id, kind, who) values (k, 'welcome', public.cp_name(k)); end if;
end $$;
create function public.cp_unveil(p uuid) returns public.cp_projects language plpgsql security definer set search_path to 'public' as $$
declare j public.cp_projects;
begin
  select * into j from public.cp_projects where id = p; if j.id is null or not public.cp_can(j.client_id) or j.reveal_at is null then raise exception 'Not allowed'; end if;
  if not public.cc_is_admin() and j.revealed_at is null then update public.cp_projects set revealed_at = now() where id = p returning * into j; insert into public.cp_events (client_id, kind, who, line, ref) values (j.client_id, 'unveil', public.cp_name(j.client_id), j.kind, j.id); end if;
  return j;
end $$;
create function public.cp_alert_me(p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
declare e text := lower(auth.jwt() ->> 'email'); begin if not (public.cp_ok() and public.cc_is_admin()) then raise exception 'Not allowed'; end if; if p_on then insert into public.cp_alerts values (e) on conflict do nothing; else delete from public.cp_alerts where email = e; end if; end $$;

-- What clients do becomes a line in Funnal's email. A problem here must never stop the client's own change from saving.
create function public.cp_note() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare e text := auth.jwt() ->> 'email'; c uuid := new.client_id; k text; l text;
begin
  begin
    if e is null or public.cc_is_admin() then return new; end if;
    if tg_table_name = 'cp_messages' then k := 'chat'; l := case when new.body = '' then 'Sent a photo' else new.body end;
    elsif tg_table_name = 'cp_requests' then k := 'change'; l := new.body;
    elsif tg_table_name = 'cp_tasks' then
      if old.done_at is null and new.done_at is not null then k := 'step'; l := new.title; elsif old.done_at is not null and new.done_at is null then delete from public.cp_events where ref = new.id and kind = 'step' and sent_at is null; end if;
    elsif tg_table_name = 'cc_comments' then k := 'comment'; l := new.body;
    elsif tg_table_name = 'cc_posts' then
      if tg_op = 'INSERT' then k := 'post'; l := new.title;
      elsif new.status = 'approved' and old.status is distinct from 'approved' then k := 'approve'; l := new.title;
      elsif old.status = 'approved' and new.status in ('idea', 'draft', 'review') then delete from public.cp_events where ref = new.id and kind = 'approve' and sent_at is null; end if;
    end if;
    if k is not null then insert into public.cp_events (client_id, kind, who, line, ref) values (c, k, public.cp_name(c), left(coalesce(l, ''), 400), new.id); end if;
  exception when others then raise warning 'cp_note: %', sqlerrm; end;
  return new;
end $$;
create trigger cp_messages_note after insert on public.cp_messages for each row execute function public.cp_note();
create trigger cp_requests_note after insert on public.cp_requests for each row execute function public.cp_note();
create trigger cp_tasks_note after update of done_at on public.cp_tasks for each row execute function public.cp_note();
create trigger cc_comments_note after insert on public.cc_comments for each row execute function public.cp_note();
create trigger cc_posts_note after insert or update of status on public.cc_posts for each row execute function public.cp_note();

-- Taken in one go once things have been quiet for a moment, so ten ticks make one email. Chats already read in the portal are left out.
create function public.cp_events_take() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r jsonb;
begin
  update public.cp_events x set sent_at = now() from public.cp_seen s where x.sent_at is null and x.kind = 'chat' and s.client_id = x.client_id and s.us and s.at >= x.created_at;
  if not exists (select 1 from public.cp_events where sent_at is null and tries < 3 and created_at < now() - interval '90 seconds') then return null; end if;
  with t as (update public.cp_events set sent_at = now(), tries = tries + 1 where id in (select id from public.cp_events where sent_at is null and tries < 3 order by id limit 60 for update skip locked) returning *)
  select jsonb_build_object('to', (select coalesce(jsonb_agg(a.email), '[]') from public.cp_alerts a join public.cc_members m on m.email = a.email and m.role = 'admin'),
    'events', coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'who', t.who, 'line', t.line, 'client', c.name, 'slug', c.slug) order by c.name, t.id), '[]')) into r from t join public.cc_clients c on c.id = t.client_id;
  return r;
end $$;
create function public.cp_events_back(p bigint[]) returns void language sql security definer set search_path to 'public' as $$ update public.cp_events set sent_at = null where id = any (p) $$;

revoke all on function public.cp_has(uuid,text), public.cp_name(uuid), public.cp_photo_ok(uuid,text), public.cp_say(uuid,text,text), public.cp_ask(uuid,text,text,text), public.cp_saw(uuid), public.cp_hello(), public.cp_unveil(uuid), public.cp_alert_me(boolean), public.cp_note(), public.cp_events_take(), public.cp_events_back(bigint[]) from public, anon, authenticated;
grant execute on function public.cp_say(uuid,text,text), public.cp_ask(uuid,text,text,text), public.cp_saw(uuid), public.cp_hello(), public.cp_unveil(uuid), public.cp_alert_me(boolean) to authenticated;
grant execute on function public.cp_events_take(), public.cp_events_back(bigint[]) to service_role;
