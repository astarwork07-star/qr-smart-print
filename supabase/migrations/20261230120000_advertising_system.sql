-- Direct advertiser inventory for QR SMART PRINT. Public clients can read only currently active placements.
create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  advertiser_name text not null check (char_length(advertiser_name) between 2 and 100),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '' check (char_length(description) <= 240),
  image_url text not null check (image_url ~ '^https://'),
  target_url text not null check (target_url ~ '^https://'),
  placement text not null check (placement in ('marketing','shop-dashboard','customer-upload','customer-status')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default false,
  impressions bigint not null default 0,
  clicks bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint advertisements_valid_dates check (ends_at is null or ends_at > starts_at)
);
alter table public.advertisements enable row level security;
revoke all on table public.advertisements from anon, authenticated;
grant select (id, advertiser_name, title, description, image_url, target_url, placement, starts_at, ends_at, is_active) on public.advertisements to anon, authenticated;
grant all on table public.advertisements to service_role;
drop policy if exists "Public can read active advertisements" on public.advertisements;
create policy "Public can read active advertisements"
on public.advertisements for select to anon, authenticated
using (is_active = true and starts_at <= now() and (ends_at is null or ends_at > now()));
create index if not exists advertisements_placement_active_idx
on public.advertisements (placement, starts_at, ends_at)
where is_active = true;
