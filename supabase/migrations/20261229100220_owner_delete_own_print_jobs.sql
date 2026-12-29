-- Allow a shop owner to permanently remove only jobs belonging to their own shop.
-- The Storage object is deleted by the dashboard before this row is removed.
create policy "owner deletes own jobs"
on public.print_jobs
for delete
to authenticated
using (
  shop_id in (
    select s.id
    from public.shops s
    where s.owner_id = (select auth.uid())
  )
);

-- RLS limits this table-level DELETE grant to the owner's own jobs.
grant delete on public.print_jobs to authenticated;
