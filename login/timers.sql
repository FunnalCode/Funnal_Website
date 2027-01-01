-- The social and inbox timers send the secret the functions now ask for. The secret itself stays in hl_private.
select cron.alter_job(jobid, command := replace(command, $q$headers:='{"Content-Type":"application/json"}'::jsonb$q$, $q$headers:='{"Content-Type":"application/json"}'::jsonb || jsonb_build_object('x-cron-key',(select v from public.hl_private where k='cron_secret'))$q$))
  from cron.job where jobname in ('hc-social-sync','hc-inbox-sync') and command not like '%x-cron-key%';
