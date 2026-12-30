-- Fix PL/pgSQL output-parameter ambiguity in the queue token allocator.
-- The RETURNS TABLE output parameter queue_day conflicts with the unqualified
-- ON CONFLICT (shop_id, queue_day) target. Name the primary-key constraint.
create or replace function public.allocate_shop_queue_token(p_shop_id text)
returns table(queue_day date, queue_token text)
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
