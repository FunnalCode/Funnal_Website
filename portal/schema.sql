alter table public.cc_clients add column if not exists has_calendar boolean not null default true;
create table public.cp_portals (client_id uuid primary key references public.cc_clients(id) on delete cascade, is_open boolean not null default false, spaces text[] not null default array['start','docs','payments'], note text, note_at timestamptz, contacts jsonb not null default '[]'::jsonb, drive_url text check (drive_url is null or drive_url ~ '^https://'), stripe_url text check (stripe_url is null or stripe_url ~ '^https://'), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check (spaces <@ array['start','calendar','website','crm','branding','docs','payments']));
create table public.cp_projects (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.cc_clients(id) on delete cascade, kind text not null check (kind in ('website','crm','branding')), name text not null default '', stage int not null default 0 check (stage between 0 and 4), url text check (url is null or url ~ '^https://'), note text, live_on date, sort double precision not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.cp_tasks (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.cc_clients(id) on delete cascade, title text not null, detail text, link text check (link is null or link ~ '^https://'), link_label text, owner text not null default 'client' check (owner in ('client','funnal')), optional boolean not null default false, sort double precision not null default 0, done_at timestamptz, done_by text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.cp_docs (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.cc_clients(id) on delete cascade, title text not null, kind text not null default 'other' check (kind in ('agreement','guide','brand','folder','other')), url text not null check (url ~ '^https://'), note text, sort double precision not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.cp_payments (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.cc_clients(id) on delete cascade, label text not null, amount numeric check (amount is null or amount >= 0), every text not null default 'month' check (every in ('month','4weeks','year','once')), starts_on date, ends_on date, paid_to text not null default 'Funnal', note text, sort double precision not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create function public.cp_can(c uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.cc_is_admin() or (public.cc_can(c) and exists (select 1 from public.cp_portals p where p.client_id = c and p.is_open));
$$;
create function public.cp_tick(p_id uuid, p_done boolean) returns public.cp_tasks language plpgsql security definer set search_path = public as $$
declare t public.cp_tasks;
begin
  select * into t from public.cp_tasks where id = p_id;
  if t.id is null or not public.cp_can(t.client_id) or (t.owner <> 'client' and not public.cc_is_admin()) then raise exception 'Not allowed'; end if;
  update public.cp_tasks set done_at = case when p_done then coalesce(done_at, now()) end, done_by = case when p_done then coalesce(done_by, lower(auth.jwt() ->> 'email')) end, updated_at = now() where id = p_id returning * into t;
  return t;
end $$;
revoke all on function public.cp_can(uuid), public.cp_tick(uuid, boolean) from public, anon;
grant execute on function public.cp_can(uuid), public.cp_tick(uuid, boolean) to authenticated;
do $$ declare n text; begin
  foreach n in array array['cp_portals','cp_projects','cp_tasks','cp_docs','cp_payments'] loop
    execute format('alter table public.%I enable row level security', n);
    execute format('revoke all on public.%I from anon', n);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', n);
    execute format('create policy "see own once open" on public.%I for select to authenticated using (public.cp_can(client_id))', n);
    execute format('create policy "funnal manages" on public.%I for all to authenticated using (public.cc_is_admin()) with check (public.cc_is_admin())', n);
    execute format('create trigger %I before update on public.%I for each row execute function public.cc_touch()', n || '_touch', n);
  end loop;
end $$;
