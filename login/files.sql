-- Calendar files need the code too (missed when one login went live). Undo: the same two lines without "and (select public.cp_ok())".
alter policy "cc media read" on storage.objects using (bucket_id = 'cc-media' and (select public.cp_ok()) and public.cc_can(((storage.foldername(name))[1])::uuid));
alter policy "cc media delete" on storage.objects using (bucket_id = 'cc-media' and (select public.cp_ok()) and public.cc_can(((storage.foldername(name))[1])::uuid));
