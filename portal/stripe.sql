-- Which Stripe customer each client is. Only Funnal can see or change these; clients get their own payments from the portal-stripe function.
create table public.cp_stripe (
  client_id uuid primary key references public.cc_clients(id) on delete cascade,
  customer text not null unique check (customer ~ '^cus_[A-Za-z0-9]{6,60}$'), label text check (length(label) <= 200),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.cp_stripe enable row level security;
revoke all on public.cp_stripe from anon, authenticated;
grant select, insert, update, delete on public.cp_stripe to authenticated; grant select on public.cp_stripe to service_role;
create policy "funnal manages" on public.cp_stripe for all to authenticated using (public.cp_ok() and public.cc_is_admin()) with check (public.cp_ok() and public.cc_is_admin());
create trigger cp_stripe_touch before update on public.cp_stripe for each row execute function public.cc_touch();
