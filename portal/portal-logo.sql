alter table public.cp_portals add column if not exists mark_url text check (mark_url is null or mark_url ~ '^https://');
