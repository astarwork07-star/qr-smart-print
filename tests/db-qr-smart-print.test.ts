// QR SMART PRINT backend foundation: atomic shop-local tokens and retention.
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ANON, SERVICE, TestDb, user } from './db/harness'

const A = '00000000-0000-4000-8000-0000000000a1'
const B = '00000000-0000-4000-8000-0000000000b1'
let db: TestDb

beforeAll(async () => {
  db = await TestDb.create()
  await db.admin(`insert into auth.users (id) values ($1), ($2)`, [A, B])
  await db.as(user(A), `insert into public.shops (id, name) values ('token-shop-a', 'Token Shop A')`)
  await db.as(user(B), `insert into public.shops (id, name) values ('token-shop-b', 'Token Shop B')`)
}, 60_000)

afterAll(() => db.close())

describe('shop queue token allocation', () => {
  it('allocates three-digit tokens in sequence, separately for each shop', async () => {
    const first = await db.as<{ queue_day: string; queue_token: string }>(SERVICE, `select * from public.allocate_shop_queue_token('token-shop-a')`)
    const second = await db.as<{ queue_day: string; queue_token: string }>(SERVICE, `select * from public.allocate_shop_queue_token('token-shop-a')`)
    const otherShop = await db.as<{ queue_day: string; queue_token: string }>(SERVICE, `select * from public.allocate_shop_queue_token('token-shop-b')`)
    expect(first[0].queue_token).toBe('001')
    expect(second[0].queue_token).toBe('002')
    expect(otherShop[0].queue_token).toBe('001')
    expect(first[0].queue_day).toEqual(second[0].queue_day)
  })

  it('does not expose counters or allocator to customers or shop owners', async () => {
    expect((await db.tryAs(ANON, `select * from public.daily_counters`)).error).toMatch(/permission denied/)
    expect((await db.tryAs(user(A), `select * from public.daily_counters`)).error).toMatch(/permission denied/)
    expect((await db.tryAs(ANON, `select * from public.allocate_shop_queue_token('token-shop-a')`)).error).toMatch(/permission denied/)
    expect((await db.tryAs(user(A), `select * from public.allocate_shop_queue_token('token-shop-a')`)).error).toMatch(/permission denied/)
  })

  it('stops at 999 instead of reusing a token on the same shop/day', async () => {
    const day = (await db.admin<{ business_day: string }>(`select (now() at time zone 'Asia/Kolkata')::date::text as business_day`))[0].business_day
    await db.admin(
      `insert into public.daily_counters (shop_id, queue_day, last_value) values ('token-shop-a', $1::date, 999)
       on conflict (shop_id, queue_day) do update set last_value = 999`,
      [day],
    )
    expect((await db.tryAs(SERVICE, `select * from public.allocate_shop_queue_token('token-shop-a')`)).error).toMatch(/daily queue token limit reached/)
  })

  it('rejects allocation for an unknown shop', async () => {
    expect((await db.tryAs(SERVICE, `select * from public.allocate_shop_queue_token('not-a-shop')`)).error).toMatch(/shop not found/)
  })
})


describe('customer queue status', () => {
  it('returns the visible queue number and expiry only with the secret status token', async () => {
    const id = '20000000-0000-4000-8000-000000000007'
    const token = 'customer-status-token-1234567890'
    const day = (await db.admin<{ business_day: string }>(`select (now() at time zone 'Asia/Kolkata')::date::text as business_day`))[0].business_day
    await db.as(
      SERVICE,
      `insert into public.print_jobs (
         id, shop_id, customer_name, file_name, storage_path, status,
         status_token_hash, queue_day, queue_token, retention_minutes
       ) values (
         $1::uuid, 'token-shop-a', 'Customer', 'queue.pdf',
         'token-shop-a/' || $1 || '.pdf', 'uploading',
         encode(sha256(convert_to($3, 'UTF8')), 'hex'), $2::date, '007', 10
       )`,
      [id, day, token],
    )

    const rows = await db.as<{ queue_token: string; expires_at: string; retention_minutes: number }>(
      ANON,
      `select queue_token, expires_at, retention_minutes
       from public.job_status_public_v2($1::uuid, $2)`,
      [id, token],
    )
    expect(rows[0].queue_token).toBe('007')
    expect(rows[0].retention_minutes).toBe(10)
    expect(new Date(rows[0].expires_at).getTime()).toBeGreaterThan(Date.now())

    const wrongToken = await db.as(
      ANON,
      `select * from public.job_status_public_v2($1::uuid, $2)`,
      [id, 'wrong-status-token-1234567890'],
    )
    expect(wrongToken).toHaveLength(0)
  })
})

describe('document retention', () => {
  async function createJob(id: string, retention: number) {
    await db.as(
      SERVICE,
      `insert into public.print_jobs (id, shop_id, customer_name, file_name, storage_path, status, status_token_hash, retention_minutes)
       values ($1::uuid, 'token-shop-a', 'Customer', 'document.pdf', 'token-shop-a/' || $1 || '.pdf', 'uploading', 'hash', $2)`,
      [id, retention],
    )
    return (await db.admin<{ minutes: number }>(
      `select extract(epoch from (expires_at - created_at)) / 60 as minutes from public.print_jobs where id = $1::uuid`,
      [id],
    ))[0].minutes
  }

  it.each([10, 30, 60])('sets expiry to %i minutes using the database clock', async minutes => {
    const id = `20000000-0000-4000-8000-${String(minutes).padStart(12, '0')}`
    expect(await createJob(id, minutes)).toBeCloseTo(minutes, 3)
  })

  it('rejects unsupported retention values', async () => {
    const id = '20000000-0000-4000-8000-000000000099'
    const result = await db.tryAs(
      SERVICE,
      `insert into public.print_jobs (id, shop_id, customer_name, file_name, storage_path, status, status_token_hash, retention_minutes)
       values ($1::uuid, 'token-shop-a', 'Customer', 'bad.pdf', 'token-shop-a/' || $1 || '.pdf', 'uploading', 'hash', 15)`,
      [id],
    )
    expect(result.error).toMatch(/retention must be 10, 30 or 60 minutes|check constraint/i)
  })

  it('enforces unique queue tokens within a shop and business day', async () => {
    const day = (await db.admin<{ business_day: string }>(`select (now() at time zone 'Asia/Kolkata')::date::text as business_day`))[0].business_day
    const idA = '20000000-0000-4000-8000-000000000101'
    const idB = '20000000-0000-4000-8000-000000000102'
    await db.as(SERVICE,
      `insert into public.print_jobs (id, shop_id, customer_name, file_name, storage_path, status, status_token_hash, queue_day, queue_token)
       values ($1::uuid, 'token-shop-a', 'Customer', 'doc.pdf', 'token-shop-a/' || $1 || '.pdf', 'uploading', 'hash', $2::date, '042')`,
      [idA, day],
    )
    const duplicate = await db.tryAs(SERVICE,
      `insert into public.print_jobs (id, shop_id, customer_name, file_name, storage_path, status, status_token_hash, queue_day, queue_token)
       values ($1::uuid, 'token-shop-a', 'Customer', 'doc.pdf', 'token-shop-a/' || $1 || '.pdf', 'uploading', 'hash', $2::date, '042')`,
      [idB, day],
    )
    expect(duplicate.error).toMatch(/duplicate key|unique constraint/i)
  })
})

describe('owner order deletion policy', () => {
  it('lets an owner delete their own job but not another shop owner\'s job', async () => {
    const ownId = '20000000-0000-4000-8000-000000000201'
    const otherId = '20000000-0000-4000-8000-000000000202'
    await db.as(SERVICE,
      `insert into public.print_jobs (id, shop_id, customer_name, file_name, storage_path, status, status_token_hash)
       values ($1::uuid, 'token-shop-a', 'Owner A', 'a.pdf', 'token-shop-a/' || $1 || '.pdf', 'pending', 'hash'),
              ($2::uuid, 'token-shop-b', 'Owner B', 'b.pdf', 'token-shop-b/' || $2 || '.pdf', 'pending', 'hash')`,
      [ownId, otherId],
    )

    const ownDelete = await db.as<{ id: string }>(
      user(A),
      `delete from public.print_jobs where id = $1::uuid returning id`,
      [ownId],
    )
    const crossShopDelete = await db.as<{ id: string }>(
      user(A),
      `delete from public.print_jobs where id = $1::uuid returning id`,
      [otherId],
    )
    expect(ownDelete).toHaveLength(1)
    expect(crossShopDelete).toHaveLength(0)
    await db.as(user(B), `delete from public.print_jobs where id = $1::uuid`, [otherId])
  })
})

describe('platform administrator controls', () => {
  it('restricts administrator membership visibility to the signed-in user', async () => {
    await db.as(SERVICE, `insert into public.platform_admins (user_id) values ($1)`, [A])
    expect(await db.as(user(A), `select user_id from public.platform_admins`)).toHaveLength(1)
    expect(await db.as(user(B), `select user_id from public.platform_admins`)).toHaveLength(0)
    expect((await db.tryAs(ANON, `select user_id from public.platform_admins`)).error).toMatch(/permission denied/)
  })

  it('prevents shop owners from changing suspension and hides suspended shops from customers', async () => {
    const ownerUpdate = await db.tryAs(user(A), `update public.shops set suspended_at = now() where id = 'token-shop-a'`)
    expect(ownerUpdate.error).toMatch(/permission denied/)
    await db.as(SERVICE, `update public.shops set accepting_jobs = true, suspended_at = now() where id = 'token-shop-a'`)
    const publicShop = await db.as<{ accepting_jobs: boolean }>(ANON, `select accepting_jobs from public.shop_public('token-shop-a')`)
    expect(publicShop[0].accepting_jobs).toBe(false)
    await db.as(SERVICE, `update public.shops set suspended_at = null where id = 'token-shop-a'`)
  })
})
