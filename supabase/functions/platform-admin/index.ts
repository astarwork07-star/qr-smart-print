// Platform owner operations. This function verifies the Supabase access token
// and checks an explicit platform_admins allow-list before using service role.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

const SHOP_ID = /^[a-z0-9-]{3,40}$/
const portalOrigins = (Deno.env.get('PORTAL_ORIGIN') ?? '').split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean)
const DESKTOP_ORIGINS = ['tauri://localhost', 'http://tauri.localhost', 'https://tauri.localhost', 'http://localhost:1420']

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? ''
  const allow = portalOrigins.length === 0
    ? '*'
    : ([...portalOrigins, ...DESKTOP_ORIGINS].includes(origin) ? origin : portalOrigins[0])
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function json(status: number, body: unknown, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors },
  })
}

function errorResponse(status: number, error: string, cors: Record<string, string>): Response {
  return json(status, { error }, cors)
}

function adminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) throw new Error('Supabase server configuration is missing')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}


async function handle(req: Request, cors: Record<string, string>): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return errorResponse(405, 'Method not allowed', cors)

  const admin = adminClient()
  const authorization = req.headers.get('authorization') ?? ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  if (!token) return errorResponse(401, 'Sign in required', cors)

  const { data: authData, error: authError } = await admin.auth.getUser(token)
  const user = authData.user
  if (authError || !user) return errorResponse(401, 'Sign in required', cors)

  const { data: membership, error: membershipError } = await admin
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()
  if (membershipError) return errorResponse(500, 'Could not verify platform access', cors)
  if (!membership) return errorResponse(403, 'Platform administrator access is required', cors)

  const rawBody = await req.text()
  if (rawBody.length > 16 * 1024) return errorResponse(400, 'Invalid request', cors)
  let body: Record<string, unknown>
  try {
    const parsed: unknown = JSON.parse(rawBody)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid body')
    body = parsed as Record<string, unknown>
  } catch {
    return errorResponse(400, 'Invalid request', cors)
  }

  if (body.action === 'list') {
    const { data: shops, error } = await admin
      .from('shops')
      .select('id,name,accepting_jobs,created_at,last_seen_at,suspended_at,suspension_reason')
      .order('created_at', { ascending: false })
      .limit(200)
    if (error) return errorResponse(500, 'Could not load shops', cors)

    const result = await Promise.all((shops ?? []).map(async shop => {
      const { count, error: countError } = await admin
        .from('print_jobs')
        .select('id', { count: 'exact', head: true })
        .eq('shop_id', shop.id)
      if (countError) throw countError
      return { ...shop, order_count: count ?? 0 }
    }))
    return json(200, { shops: result, total_shops: result.length }, cors)
  }

  if (body.action === 'set_suspended') {
    if (typeof body.shopId !== 'string' || !SHOP_ID.test(body.shopId)) {
      return errorResponse(400, 'Invalid shop', cors)
    }
    if (typeof body.suspended !== 'boolean') return errorResponse(400, 'Invalid suspension state', cors)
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
    if (error) return errorResponse(500, 'Could not update shop status', cors)
    if (!data) return errorResponse(404, 'Shop not found', cors)
    return json(200, { shop: data }, cors)
  }


  if (body.action === 'list_ads') {
    const { data, error } = await admin.from('advertisements').select('*').order('created_at', { ascending: false }).limit(200)
    if (error) return errorResponse(500, 'Could not load advertisements', cors)
    return json(200, { advertisements: data ?? [] }, cors)
  }

  if (body.action === 'create_ad') {
    const fields = ['advertiser_name', 'title', 'description', 'image_url', 'target_url', 'placement'] as const
    if (fields.some(key => typeof body[key] !== 'string')) return errorResponse(400, 'Complete all advertisement fields', cors)
    const placement = body.placement
    if (!['marketing', 'shop-dashboard', 'customer-upload', 'customer-status'].includes(String(placement))) return errorResponse(400, 'Invalid placement', cors)
    const imageUrl = String(body.image_url)
    const targetUrl = String(body.target_url)
    if (!imageUrl.startsWith('https://') || !targetUrl.startsWith('https://')) return errorResponse(400, 'Use secure HTTPS links for the image and destination', cors)
    const startsAt = typeof body.starts_at === 'string' && body.starts_at ? body.starts_at : new Date().toISOString()
    const endsAt = typeof body.ends_at === 'string' && body.ends_at ? body.ends_at : null
    const { data, error } = await admin.from('advertisements').insert({
      advertiser_name: String(body.advertiser_name).trim(),
      title: String(body.title).trim(),
      description: String(body.description).trim().slice(0, 240),
      image_url: imageUrl,
      target_url: targetUrl,
      placement,
      starts_at: startsAt,
      ends_at: endsAt,
      is_active: false,
    }).select('*').single()
    if (error) return errorResponse(400, 'Could not create advertisement. Check the fields and dates.', cors)
    return json(200, { advertisement: data }, cors)
  }

  if (body.action === 'set_ad_active') {
    if (typeof body.adId !== 'string' || typeof body.active !== 'boolean') return errorResponse(400, 'Invalid advertisement update', cors)
    const { data, error } = await admin.from('advertisements').update({ is_active: body.active, updated_at: new Date().toISOString() }).eq('id', body.adId).select('*').maybeSingle()
    if (error) return errorResponse(500, 'Could not update advertisement', cors)
    if (!data) return errorResponse(404, 'Advertisement not found', cors)
    return json(200, { advertisement: data }, cors)
  }

  if (body.action === 'delete_ad') {
    if (typeof body.adId !== 'string') return errorResponse(400, 'Invalid advertisement', cors)
    const { error } = await admin.from('advertisements').delete().eq('id', body.adId)
    if (error) return errorResponse(500, 'Could not delete advertisement', cors)
    return json(200, { success: true }, cors)
  }

  return errorResponse(400, 'Unsupported action', cors)
}

Deno.serve(async req => {
  const cors = corsHeaders(req)
  try {
    return await handle(req, cors)
  } catch {
    return errorResponse(500, 'Internal error', cors)
  }
})
