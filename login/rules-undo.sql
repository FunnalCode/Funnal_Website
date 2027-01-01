-- Puts crew and the calendars back to password only.
do $$ declare p record; begin
  for p in select tablename, policyname from pg_policies where schemaname = 'public' and policyname like 'needs the code%' loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop; end $$;
