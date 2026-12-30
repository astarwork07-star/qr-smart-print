-- QR SMART PRINT: shop-local queue tokens and short document retention.
-- Additive migration. Existing jobs keep their existing expires_at timestamps.
-- New jobs default to 30 minutes; allowed values are 10, 30 or 60 minutes.

alter table public.print_jobs
  add column retention_minutes smallint not null default 30
    check (retention_minutes in (10, 30, 60)),
  add column queue_day date,
  add column queue_token text
    check (queue_token is null or queue_token ~ '^[0-9]{3}$');

-- A token is unique for a shop on its local business day.
create unique index print_jobs_shop_queue_token_uq
  on public.print_jobs (shop_id, queue_day, queue_token)
  where queue_token is not null;

-- Counter is private to the database. The function below allocates values
-- atomically; clients cannot read or modify this table.
create table public.daily_counters (
  shop_id text not null references public.shops(id) on delete cascade,
  queue_day date not null,
  last_value smallint not null check (last_value between 1 and 999),
  primary key (shop_id, queue_day)
);
alter table public.daily_counters enable row level security;
revoke all on public.daily_counters from public, anon, authenticated;
grant select, insert, update, delete on public.daily_counters to service_role;

create function public.allocate_shop_queue_token(p_shop_id text)
returns table (queue_day date, queue_token text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  v_value smallint;
begin
  if p_shop_id is null or not exists (
    select 1 from public.shops s where s.id = p_shop_id
  ) then
    raise exception 'shop not found' using errcode = 'foreign_key_violation';
  end if;

  insert into public.daily_counters (shop_id, queue_day, last_value)
  values (p_shop_id, v_day, 1)
  on conflict on constraint daily_counters_pkey do update
    set last_value = public.daily_counters.last_value + 1
    where public.daily_counters.last_value < 999
  returning public.daily_counters.last_value into v_value;

  if v_value is null then
    raise exception 'daily queue token limit reached for this shop'
      using errcode = 'program_limit_exceeded';
  end if;

  return query select v_day, lpad(v_value::text, 3, '0');
end;
$$;

revoke execute on function public.allocate_shop_queue_token(text) from public, anon, authenticated;
grant execute on function public.allocate_shop_queue_token(text) to service_role;

-- Enforce retention from the database clock rather than trusting browser time.
create function public.set_print_job_retention()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.retention_minutes not in (10, 30, 60) then
    raise exception 'retention must be 10, 30 or 60 minutes'
      using errcode = 'check_violation';
  end if;
  new.expires_at := now() + make_interval(mins => new.retention_minutes);
  return new;
end;
$$;

create trigger print_jobs_retention
  before insert on public.print_jobs
  for each row execute function public.set_print_job_retention();

revoke execute on function public.set_print_job_retention() from public, anon, authenticated;

comment on column public.print_jobs.retention_minutes is
  'Document retention duration selected by the customer: 10, 30 or 60 minutes.';
comment on column public.print_jobs.queue_token is
  'Three-digit shop-local display token; separate from the secret status token.';
comment on table public.daily_counters is
  'Private atomic per-shop daily queue token counters; service-role only.';
