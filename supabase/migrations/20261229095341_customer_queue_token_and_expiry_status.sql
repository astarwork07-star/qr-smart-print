-- Public customer status RPC with the non-secret queue number and expiry.
-- Access remains gated by the per-job status token; no table access is added.
create function public.job_status_public_v2(p_job_id uuid, p_token text)
returns table(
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
set search_path = ''
as $$
  select j.status, j.reject_reason, j.file_name, j.page_count, j.copies,
         j.color, j.duplex, j.paper, j.created_at, s.id, s.name,
         s.price_bw_paise, s.price_color_paise,
         case when public.effective_plan(s.plan, s.plan_expires_at) = 'pro' then s.upi_vpa end,
         case when public.effective_plan(s.plan, s.plan_expires_at) = 'pro' then coalesce(s.upi_name, s.name) end,
         j.page_ranges, j.selected_pages, j.estimated_paise, j.payment_status, j.payment_method,
         j.queue_token, j.expires_at, j.retention_minutes
  from public.print_jobs j
  join public.shops s on s.id = j.shop_id
  where j.id = p_job_id
    and p_token is not null
    and char_length(p_token) between 20 and 200
    and j.status_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
$$;

revoke execute on function public.job_status_public_v2(uuid, text) from public;
grant execute on function public.job_status_public_v2(uuid, text) to anon, authenticated;
