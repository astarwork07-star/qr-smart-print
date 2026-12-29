-- Remove customer-facing payment and subscription behaviour without dropping
-- legacy columns or changing public RPC signatures used by existing clients.
-- Sensitive price/UPI/payment fields remain NULL in public customer responses.

create or replace function public.shop_public(p_shop_id text)
returns table (
  id text,
  name text,
  accepting_jobs boolean,
  is_live boolean,
  price_bw_paise integer,
  price_color_paise integer,
  upi_enabled boolean,
  price_bw_duplex_paise integer,
  price_color_duplex_paise integer,
  price_letter_extra_paise integer,
  price_legal_extra_paise integer
)
language sql
stable
security definer
set search_path to ''
as $function$
  select s.id,
         s.name,
         (s.accepting_jobs and s.suspended_at is null),
         coalesce(s.last_seen_at > now() - interval '90 seconds', false),
         null::integer,
         null::integer,
         false,
         null::integer,
         null::integer,
         null::integer,
         null::integer
  from public.shops s
  where s.id = p_shop_id;
$function$;

revoke all on function public.shop_public(text) from public, anon, authenticated;
grant execute on function public.shop_public(text) to anon, authenticated;

create or replace function public.job_status_public_v2(p_job_id uuid, p_token text)
returns table (
  status public.job_status,
  reject_reason text,
  file_name text,
  page_count integer,
  copies integer,
  color boolean,
  duplex boolean,
  paper text,
  created_at timestamptz,
  shop_id text,
  shop_name text,
  price_bw_paise integer,
  price_color_paise integer,
  upi_vpa text,
  upi_name text,
  page_ranges text,
  selected_pages integer,
  estimated_paise integer,
  payment_status text,
  payment_method text,
  queue_token text,
  expires_at timestamptz,
  retention_minutes smallint
)
language sql
stable
security definer
set search_path to ''
as $function$
  select j.status,
         j.reject_reason,
         j.file_name,
         j.page_count,
         j.copies,
         j.color,
         j.duplex,
         j.paper,
         j.created_at,
         s.id,
         s.name,
         null::integer,
         null::integer,
         null::text,
         null::text,
         j.page_ranges,
         j.selected_pages,
         null::integer,
         null::text,
         null::text,
         j.queue_token,
         j.expires_at,
         j.retention_minutes
  from public.print_jobs j
  join public.shops s on s.id = j.shop_id
  where j.id = p_job_id
    and p_token is not null
    and char_length(p_token) between 20 and 200
    and j.status_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
$function$;

revoke all on function public.job_status_public_v2(uuid, text) from public, anon, authenticated;
grant execute on function public.job_status_public_v2(uuid, text) to anon, authenticated;

-- The customer payment-claim endpoint is no longer part of the product.
revoke all on function public.job_claim_payment(uuid, text) from public, anon, authenticated;

-- Disable subscription and monthly-quota RPCs; no plan gating remains.
revoke all on function public.my_shop_billing() from public, anon, authenticated;
revoke all on function public.shop_jobs_this_month(text) from public, anon, authenticated;
revoke all on function public.plan_monthly_limit(text) from public, anon, authenticated;
