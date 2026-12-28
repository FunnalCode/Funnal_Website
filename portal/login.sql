-- Two-step login for the client portal. A password alone no longer opens any portal data: each login session also needs a code from the email.
create table public.cp_codes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null, session_id uuid, purpose text not null check (purpose in ('login','reset','ticket')),
  hash text not null, tries int not null default 0, created_at timestamptz not null default now(), expires_at timestamptz not null, used_at timestamptz);
create index on public.cp_codes (user_id, purpose, created_at desc);
create table public.cp_sessions (session_id uuid primary key, user_id uuid not null, at timestamptz not null default now());
create index on public.cp_sessions (user_id);
create table public.cp_devices (hash text primary key, user_id uuid not null, created_at timestamptz not null default now(), expires_at timestamptz not null);
create index on public.cp_devices (user_id);
-- only the portal-login function may touch these
alter table public.cp_codes enable row level security; alter table public.cp_sessions enable row level security; alter table public.cp_devices enable row level security;
revoke all on public.cp_codes, public.cp_sessions, public.cp_devices from anon, authenticated;

-- has this login session had its code?
create function public.cp_ok() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.cp_sessions s where s.session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid and s.user_id = nullif(auth.jwt() ->> 'sub', '')::uuid);
$$;
create or replace function public.cp_can(c uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.cp_ok() and (public.cc_is_admin() or (public.cc_can(c) and exists (select 1 from public.cp_portals p where p.client_id = c and p.is_open)));
$$;
do $$ declare n text; begin
  foreach n in array array['cp_portals','cp_projects','cp_tasks','cp_docs','cp_payments'] loop
    execute format('alter policy "funnal manages" on public.%I using (public.cp_ok() and public.cc_is_admin()) with check (public.cp_ok() and public.cc_is_admin())', n);
  end loop; end $$;

-- the login id behind an email, but only for people who are members
create function public.cp_user(p_email text) returns uuid language sql stable security definer set search_path = public as $$
  select u.id from auth.users u join public.cc_members m on m.email = lower(u.email) where lower(u.email) = lower(p_email) limit 1;
$$;
-- make a code, unless too many have been asked for lately. Returns seconds to wait, or 0 when made.
create function public.cp_code_new(p_user uuid, p_session uuid, p_purpose text, p_hash text, p_mins int) returns int language plpgsql security definer set search_path = public as $$
declare n int; l timestamptz;
begin
  perform pg_advisory_xact_lock(hashtext('cp:' || p_user::text));
  if p_purpose <> 'ticket' then
    select count(*), max(created_at) into n, l from public.cp_codes where user_id = p_user and purpose = p_purpose and created_at > now() - interval '15 minutes';
    if l > now() - interval '30 seconds' then return ceil(extract(epoch from l + interval '30 seconds' - now())); end if;
    if n >= 5 then return 900; end if;
  end if;
  delete from public.cp_codes where created_at < now() - interval '1 day'; delete from public.cp_devices where expires_at < now(); delete from public.cp_sessions where at < now() - interval '120 days';
  update public.cp_codes set used_at = now() where user_id = p_user and purpose = p_purpose and used_at is null;
  insert into public.cp_codes (user_id, session_id, purpose, hash, expires_at) values (p_user, p_session, p_purpose, p_hash, now() + make_interval(mins => p_mins));
  return 0;
end $$;
-- try a code: five goes, once only, and only from the session that asked for it
create function public.cp_code_try(p_user uuid, p_session uuid, p_purpose text, p_hash text) returns text language plpgsql security definer set search_path = public as $$
declare c public.cp_codes;
begin
  select * into c from public.cp_codes where user_id = p_user and purpose = p_purpose and session_id is not distinct from p_session and used_at is null order by created_at desc limit 1 for update;
  if c.id is null or c.expires_at < now() then return 'expired'; end if;
  if c.tries >= 5 then return 'locked'; end if;
  if c.hash <> p_hash then update public.cp_codes set tries = tries + 1 where id = c.id; return case when c.tries >= 4 then 'locked' else 'wrong' end; end if;
  update public.cp_codes set used_at = now() where id = c.id; return 'ok';
end $$;
-- after a password change: log every other device out (or every device, when p_keep is null)
create function public.cp_sign_out(p_user uuid, p_keep uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  delete from auth.sessions where user_id = p_user and id is distinct from p_keep;
  delete from public.cp_sessions where user_id = p_user and session_id is distinct from p_keep;
  delete from public.cp_devices where user_id = p_user;
end $$;
revoke all on function public.cp_ok() from public, anon; grant execute on function public.cp_ok() to authenticated, service_role;
revoke all on function public.cp_user(text), public.cp_code_new(uuid,uuid,text,text,int), public.cp_code_try(uuid,uuid,text,text), public.cp_sign_out(uuid,uuid) from public, anon, authenticated;
grant execute on function public.cp_user(text), public.cp_code_new(uuid,uuid,text,text,int), public.cp_code_try(uuid,uuid,text,text), public.cp_sign_out(uuid,uuid) to service_role;
