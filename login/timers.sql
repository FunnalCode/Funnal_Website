-- The social and inbox timers send the secret the functions now ask for. The secret itself stays in hl_private.
select cron.alter_job(jobid, command := replace(command, $q$headers:='{"Content-Type":"application/json"}'::jsonb$q$, $q$headers:='{"Content-Type":"application/json"}'::jsonb || jsonb_build_object('x-cron-key',(select v from public.hl_private where k='cron_secret'))$q$))
  from cron.job where jobname in ('hc-social-sync','hc-inbox-sync') and command not like '%x-cron-key%';

-- Google Calendar, both ways, every 5 minutes (1 Jan 2027; there was no timer before). Undo: select cron.unschedule('hc-gcal-sync');
select cron.schedule('hc-gcal-sync', '*/5 * * * *', $job$select net.http_post(url:='https://uyycrmgszzbfltfeveen.supabase.co/functions/v1/gcal/sync', headers:='{"Content-Type":"application/json"}'::jsonb || jsonb_build_object('x-cron-key',(select v from public.hl_private where k='cron_secret')), body:='{}'::jsonb, timeout_milliseconds:=60000)$job$);
