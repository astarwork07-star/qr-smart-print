// Platform owner operations. This function verifies the Supabase access token
// and checks an explicit platform_admins allow-list before using service role.
import { adminClient, errorResponse, json, readJson, requestUser, serve } from '../_shared/http.ts'

const SHOP_ID = /^[a-z0-9-]{3,40}$/

async function removeStoragePrefix(
  admin: ReturnType<typeof adminClient>,
  prefix: string,
  depth = 0,
): Promise<number> {
  if (depth > 8) throw new Error('Storage folder nesting is too deep')
  let removed = 0

  // Always read from offset zero because each successful removal changes the list.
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

serve('platform-admin', async (req, log) => {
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
      .select('id,name,accepting_jobs,created_at,last_seen_at,suspended_at,suspension_reason')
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

  if (body.action === 'delete_shop') {
    if (typeof body.shopId !== 'string' || !SHOP_ID.test(body.shopId)) {
      return errorResponse(400, 'Invalid shop')
    }
    if (body.confirmShopId !== body.shopId) {
      return errorResponse(400, 'Shop ID confirmation did not match')
    }

    const { data: shop, error: shopError } = await admin
      .from('shops')
      .select('id,name,suspended_at')
      .eq('id', body.shopId)
      .maybeSingle()
    if (shopError) return errorResponse(500, 'Could not load shop')
    if (!shop) return errorResponse(404, 'Shop not found')
    if (!shop.suspended_at) return errorResponse(409, 'Suspend this shop before permanently deleting it')

    // Remove private files first. If this fails, leave the suspended shop and
    // its database records intact so the administrator can safely retry.
    let removedObjects: number
    try {
      removedObjects = await removeStoragePrefix(admin, shop.id)
    } catch (error) {
      log.error('shop.delete_storage_failed', { shop_id: shop.id, error })
      return errorResponse(502, 'Shop documents could not be fully removed. The shop remains suspended; please retry.')
    }

    // billing_events uses ON DELETE SET NULL, so remove its shop-specific
    // historical rows explicitly before deleting the shop.
    const { error: billingError } = await admin
      .from('billing_events')
      .delete()
      .eq('shop_id', shop.id)
    if (billingError) return errorResponse(500, 'Documents were removed, but shop records could not be deleted. Please retry.')

    // The shop foreign keys cascade to print_jobs, daily_counters and
    // shop_daily_totals. The owner's auth.users record is deliberately kept.
    const { data: deleted, error: deleteError } = await admin
      .from('shops')
      .delete()
      .eq('id', shop.id)
      .select('id,name')
      .maybeSingle()
    if (deleteError) return errorResponse(500, 'Documents were removed, but shop records could not be deleted. Please retry.')
    if (!deleted) return errorResponse(404, 'Shop no longer exists')

    log.info('shop.deleted', { shop_id: shop.id, storage_objects_removed: removedObjects })
    return json(200, {
      shop: deleted,
      storage_objects_removed: removedObjects,
      owner_account_preserved: true,
    })
  }

  return errorResponse(400, 'Unsupported action')
})
