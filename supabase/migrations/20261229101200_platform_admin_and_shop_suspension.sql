-- Platform administrator allow-list and shop suspension controls.
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;
revoke all on table public.platform_admins from anon, authenticated;
grant select on table public.platform_admins to authenticated;
grant all on table public.platform_admins to service_role;
drop policy if exists "platform admins can verify own membership" on public.platform_admins;
create policy "platform admins can verify own membership"
on public.platform_admins for select to authenticated
using (user_id = (select auth.uid()));

alter table public.shops
  add column if not exists suspended_at timestamptz,
  add column if not exists suspension_reason text;

create or replace function public.shop_public(p_shop_id text)
returns table (
  id text, name text, accepting_jobs boolean, is_live boolean,
  price_bw_paise integer, price_color_paise integer, upi_enabled boolean,
  price_bw_duplex_paise integer, price_color_duplex_paise integer,
  price_letter_extra_paise integer, price_legal_extra_paise integer
)
language sql stable security definer set search_path = ''
as $function$
  select s.id, s.name, (s.accepting_jobs and s.suspended_at is null),
         coalesce(s.last_seen_at > now() - interval '90 seconds', false),
         s.price_bw_paise, s.price_color_paise,
         s.upi_vpa is not null and public.effective_plan(s.plan, s.plan_expires_at) = 'pro',
         s.price_bw_duplex_paise, s.price_color_duplex_paise,
         s.price_letter_extra_paise, s.price_legal_extra_paise
  from public.shops s where s.id = p_shop_id;
$function$;
revoke all on function public.shop_public(text) from public, authenticated;
grant execute on function public.shop_public(text) to anon;
