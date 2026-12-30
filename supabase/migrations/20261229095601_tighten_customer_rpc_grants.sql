-- Customer-facing RPCs use the anonymous role plus their own token checks.
-- Do not expose them to signed-in shop-owner sessions or PUBLIC by default.
revoke execute on function public.job_status_public(uuid, text) from public, anon, authenticated;

revoke execute on function public.job_status_public_v2(uuid, text) from public, authenticated;
grant execute on function public.job_status_public_v2(uuid, text) to anon;

revoke execute on function public.job_claim_payment(uuid, text) from public, authenticated;
grant execute on function public.job_claim_payment(uuid, text) to anon;

revoke execute on function public.shop_public(text) from public, authenticated;
grant execute on function public.shop_public(text) to anon;
