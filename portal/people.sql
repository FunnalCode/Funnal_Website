-- Profiles: a name, a picture and, for Funnal, what they do. Pictures are small squares kept in the row, so there are no files to manage.
create table public.cp_people (email text primary key, name text, title text check (length(title) <= 40), photo text check (photo ~ '^data:image/(jpeg|png);base64,[A-Za-z0-9+/=]+$' and length(photo) <= 90000), updated_at timestamptz not null default now());
alter table public.cp_people enable row level security;
revoke all on public.cp_people from anon, authenticated; grant select on public.cp_people to authenticated;
create function public.cp_is_team(p_email text) returns boolean language sql stable security definer set search_path = public as $$
  select public.cp_ok() and exists (select 1 from public.cc_members where email = p_email and role = 'admin');
$$;
-- clients see themselves and the Funnal team, Funnal sees everyone, nobody writes except through cp_profile
create policy "see self and the team" on public.cp_people for select to authenticated using (public.cp_ok() and (email = lower(auth.jwt() ->> 'email') or public.cc_is_admin() or public.cp_is_team(email)));
create function public.cp_profile(p_name text, p_title text, p_photo text) returns public.cp_people language plpgsql security definer set search_path = public as $$
declare e text := lower(auth.jwt() ->> 'email'); n text := trim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', '', 'g')); r public.cp_people;
begin
  if not public.cp_ok() or not exists (select 1 from public.cc_members where email = e) then raise exception 'Not allowed'; end if;
  if length(n) not between 1 and 40 then raise exception 'Name'; end if;
  update public.cc_members set name = n where email = e;
  insert into public.cp_people (email, name, title, photo) values (e, n, case when public.cc_is_admin() then nullif(trim(p_title), '') end, nullif(p_photo, ''))
  on conflict (email) do update set name = excluded.name, title = excluded.title, photo = case when p_photo is null then cp_people.photo else excluded.photo end, updated_at = now()
  returning * into r;
  return r;
end $$;
revoke all on function public.cp_is_team(text), public.cp_profile(text, text, text) from public, anon; grant execute on function public.cp_is_team(text), public.cp_profile(text, text, text) to authenticated;
