-- =============================================================================
-- 007_proof_retention.sql
-- Fix proof retention to use the object's real creation time.
--
-- Supabase Storage overwrites custom object metadata with its own fields, so
-- the `expires_at` value written by early uploads never existed. The bucket
-- now expires objects by age instead. The app also runs a daily Vercel cron
-- (/api/cron/proofs) so this does not depend on pg_cron being enabled.
-- =============================================================================

create or replace function public.delete_expired_proofs()
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  n integer := 0;
begin
  delete from storage.objects
  where bucket_id = 'agent-proofs'
    and created_at < now() - interval '7 days';
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Optional: schedule inside Postgres when pg_cron is enabled. The Vercel cron
-- calls the same cleanup through the Storage API, so this is not required.
--   create extension if not exists pg_cron;
--   select cron.schedule('delete-expired-proofs', '0 3 * * *', $$select public.delete_expired_proofs()$$);
