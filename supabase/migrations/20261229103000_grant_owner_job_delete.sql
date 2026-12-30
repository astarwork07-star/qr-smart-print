-- DELETE privileges are required in addition to the owner-scoped RLS policy.
-- The policy limits deletion to jobs whose shop belongs to the authenticated user.
grant delete on public.print_jobs to authenticated;
