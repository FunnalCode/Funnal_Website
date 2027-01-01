-- One login: the database half. Apply ONLY when login/door.js goes live, because the old crew and calendar sign-ins stop showing data the moment it runs.
-- A password alone no longer opens crew, the pipeline or the calendars: the sign-in must also have had its emailed or texted code (cp_ok, see portal/login.sql).
-- These are extra rules on top of the existing ones, so nothing about who can see what changes, and removing them puts everything back (login/rules-undo.sql).
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' and (tablename like 'hl\_%' or tablename in ('cc_clients','cc_posts','cc_comments','cc_dates')) loop
    execute format('create policy "needs the code" on public.%I as restrictive for all to authenticated using ((select public.cp_ok())) with check ((select public.cp_ok()))', t);
  end loop; end $$;
-- people may still read their own line in the member list, which the login screen needs before the code
create policy "needs the code to read" on public.cc_members as restrictive for select to authenticated using (email = lower((select auth.jwt()) ->> 'email') or (select public.cp_ok()));
create policy "needs the code to add" on public.cc_members as restrictive for insert to authenticated with check ((select public.cp_ok()));
create policy "needs the code to change" on public.cc_members as restrictive for update to authenticated using ((select public.cp_ok())) with check ((select public.cp_ok()));
create policy "needs the code to remove" on public.cc_members as restrictive for delete to authenticated using ((select public.cp_ok()));
