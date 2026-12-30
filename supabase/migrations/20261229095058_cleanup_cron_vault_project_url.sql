-- Rebuild the scheduled cleanup command so it reads the project URL from Vault.
-- This keeps project-specific values out of migration source and Git history.
select cron.unschedule(jobid)
from cron.job
where jobname = 'qrsmartprint-cleanup';

select cron.schedule(
  'qrsmartprint-cleanup',
  '3-59/10 * * * *',
  $cleanup$
    select net.http_post(
      url := (select decrypted_secret
              from vault.decrypted_secrets
              where name = 'qrsp_project_url') || '/functions/v1/cleanup',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cleanup-secret',
        (select decrypted_secret
         from vault.decrypted_secrets
         where name = 'qrsp_cleanup_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 60000
    );
  $cleanup$
);
