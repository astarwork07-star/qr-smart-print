// Platform owner operations. This function verifies the Supabase access token
// and checks an explicit platform_admins allow-list before using service role.
import { adminClient, errorResponse, json, readJson, requestUser, serve } from '../_shared/http.ts'

const SHOP_ID = /^[a-z0-9-]{3,40}$/

serve('platform-admin', async (req) => {
  const admin = adminClient()
  const user = await requestUser(req, admin)
  if (!user) return errorResponse(401, 'Sign in required')

  const { data: membership, error: membershipError } = await admin
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()
  if (membershipError) return errorResponse(500, 'Could not verify platform access')
  if (!membership) return errorResponse(403, 'Platform administrator access is required')

  const body = await readJson(req)
  if (!body) return errorResponse(400, 'Invalid request')

  if (body.action === 'list') {
    const { data: shops, error } = await admin
      .from('shops')
      .select('id,name,accepting_jobs,plan,plan_expires_at,created_at,last_seen_at,suspended_at,suspension_reason')
      .order('created_at', { ascending: false })
      .limit(200)
    if (error) return errorResponse(500, 'Could not load shops')

    const result = await Promise.all((shops ?? []).map(async shop => {
      const { count, error: countError } = await admin
        .from('print_jobs')
        .select('id', { count: 'exact', head: true })
        .eq('shop_id', shop.id)
      if (countError) throw countError
      return { ...shop, order_count: count ?? 0 }
    }))
    return json(200, { shops: result, total_shops: result.length })
  }

  if (body.action === 'set_suspended') {
    if (typeof body.shopId !== 'string' || !SHOP_ID.test(body.shopId)) {
      return errorResponse(400, 'Invalid shop')
    }
    if (typeof body.suspended !== 'boolean') return errorResponse(400, 'Invalid suspension state')
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 240) : ''
    const { data, error } = await admin
      .from('shops')
      .update({
        suspended_at: body.suspended ? new Date().toISOString() : null,
        suspension_reason: body.suspended ? (reason || 'Suspended by platform administrator') : null,
      })
      .eq('id', body.shopId)
      .select('id,name,suspended_at,suspension_reason')
      .maybeSingle()
    if (error) return errorResponse(500, 'Could not update shop status')
    if (!data) return errorResponse(404, 'Shop not found')
    return json(200, { shop: data })
  }

  return errorResponse(400, 'Unsupported action')
})
