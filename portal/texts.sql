-- Codes by text: each person's own UK mobile, only kept once a code sent to it has been typed back in.
create table public.cp_phones (user_id uuid primary key, phone text check (phone ~ '^\+447\d{9}$'), pending text check (pending ~ '^\+447\d{9}$'), updated_at timestamptz not null default now());
alter table public.cp_phones enable row level security;
revoke all on public.cp_phones from anon, authenticated;
alter table public.cp_codes drop constraint cp_codes_purpose_check, add constraint cp_codes_purpose_check check (purpose in ('login','reset','ticket','phone'));
-- as before, plus at most 20 codes a day for each person, so nobody can run up a bill
create or replace function public.cp_code_new(p_user uuid, p_session uuid, p_purpose text, p_hash text, p_mins int) returns int language plpgsql security definer set search_path = public as $$
declare n int; l timestamptz;
begin
  perform pg_advisory_xact_lock(hashtext('cp:' || p_user::text));
  if p_purpose <> 'ticket' then
    select count(*), max(created_at) into n, l from public.cp_codes where user_id = p_user and purpose = p_purpose and created_at > now() - interval '15 minutes';
    if l > now() - interval '30 seconds' then return ceil(extract(epoch from l + interval '30 seconds' - now())); end if;
    if n >= 5 then return 900; end if;
    if (select count(*) from public.cp_codes where user_id = p_user and purpose <> 'ticket' and created_at > now() - interval '1 day') >= 20 then return 3600; end if;
  end if;
  delete from public.cp_codes where created_at < now() - interval '1 day'; delete from public.cp_devices where expires_at < now(); delete from public.cp_sessions where at < now() - interval '120 days';
  update public.cp_codes set used_at = now() where user_id = p_user and purpose = p_purpose and used_at is null;
  insert into public.cp_codes (user_id, session_id, purpose, hash, expires_at) values (p_user, p_session, p_purpose, p_hash, now() + make_interval(mins => p_mins));
  return 0;
end $$;
