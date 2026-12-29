// Platform owner operations. This function verifies the Supabase access token
// and checks an explicit platform_admins allow-list before using service role.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

const SHOP_ID = /^[a-z0-9-]{3,40}$/
const portalOrigins = (Deno.env.get('PORTAL_ORIGIN') ?? '').split(',').map(s => s.trim().replace(/\\/+$/, '')).filter(Boolean)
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

async function removeStoragePrefix(admin: SupabaseClient, prefix: string, depth = 0): Promise<number> {
  if (depth > 8) throw new Error('Storage folder nesting is too deep')
  let removed = 0

  // Read from offset zero because each successful removal changes the list.
  for (let batch = 0; batch < 100; batch++) {
    const { data, error } = await admin.storage.from('jobs').list(prefix, {
      limit: 100,
      offset: 0,
      sortBy: { column: 'name', order: 'asc' },
    })
    if (error) throw new Error('Could not list shop documents')
    const entries = data ?? []
    if (entries.length === 0) return removed

    const folders = entries.filter(entry => !entry.id && typeof entry.name === 'string')
    for (const folder of folders) {
      removed += await removeStoragePrefix(admin, `${prefix}/${folder.name}`, depth + 1)
    }

    const paths = entries
      .filter(entry => Boolean(entry.id) && typeof entry.name === 'string')
      .map(entry => `${prefix}/${entry.name}`)
    if (paths.length > 0) {
      const { error: removeError } = await admin.storage.from('jobs').remove(paths)
      if (removeError) throw new Error('Could not remove all shop documents')
      removed += paths.length
    } else if (folders.length === 0) {
      throw new Error('Storage listing contained an unsupported entry')
    }
  }

  throw new Error('Shop storage cleanup exceeded the safety limit')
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

  if (body.action === 'delete_shop') {
    if (typeof body.shopId !== 'string' || !SHOP_ID.test(body.shopId)) {
      return errorResponse(400, 'Invalid shop', cors)
    }
    if (body.confirmShopId !== body.shopId) {
      return errorResponse(400, 'Shop ID confirmation did not match', cors)
    }

    const { data: shop, error: shopError } = await admin
      .from('shops')
      .select('id,name,suspended_at')
      .eq('id', body.shopId)
      .maybeSingle()
    if (shopError) return errorResponse(500, 'Could not load shop', cors)
    if (!shop) return errorResponse(404, 'Shop not found', cors)
    if (!shop.suspended_at) return errorResponse(409, 'Suspend this shop before permanently deleting it', cors)

    // If storage removal fails, leave the suspended shop and database records
    // intact so the administrator can safely retry.
    let removedObjects: number
    try {
      removedObjects = await removeStoragePrefix(admin, shop.id)
    } catch (error) {
      console.error(JSON.stringify({ event: 'shop.delete_storage_failed', shop_id: shop.id, error: String(error) }))
      return errorResponse(502, 'Shop documents could not be fully removed. The shop remains suspended; please retry.', cors)
    }

    // billing_events uses ON DELETE SET NULL, so remove its shop-specific rows.
    const { error: billingError } = await admin
      .from('billing_events')
      .delete()
      .eq('shop_id', shop.id)
    if (billingError) return errorResponse(500, 'Documents were removed, but shop records could not be deleted. Please retry.', cors)

    // Foreign keys cascade to print_jobs, daily_counters and shop_daily_totals.
    // The owner's auth.users record is deliberately preserved.
    const { data: deleted, error: deleteError } = await admin
      .from('shops')
      .delete()
      .eq('id', shop.id)
      .select('id,name')
      .maybeSingle()
    if (deleteError) return errorResponse(500, 'Documents were removed, but shop records could not be deleted. Please retry.', cors)
    if (!deleted) return errorResponse(404, 'Shop no longer exists', cors)

    console.info(JSON.stringify({ event: 'shop.deleted', shop_id: shop.id, storage_objects_removed: removedObjects }))
    return json(200, {
      shop: deleted,
      storage_objects_removed: removedObjects,
      owner_account_preserved: true,
    }, cors)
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
