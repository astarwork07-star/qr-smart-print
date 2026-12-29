-- Keep cleanup authentication in Supabase Vault, never in Git.
-- Before applying this migration, create these project-local secrets:
--   qrsp_project_url   = https://<PROJECT_REF>.supabase.co
--   qrsp_cleanup_secret = a random 48-byte hex secret
--
-- The Edge Function reads the cleanup secret through this service-role-only
-- RPC. pg_cron reads both values from Vault when it queues the request.

create or replace function public.cleanup_secret_for_edge()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select d.decrypted_secret
  from vault.decrypted_secrets d
  where d.name = 'qrsp_cleanup_secret'
  limit 1;
$$;

revoke execute on function public.cleanup_secret_for_edge() from public, anon, authenticated;
grant execute on function public.cleanup_secret_for_edge() to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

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
