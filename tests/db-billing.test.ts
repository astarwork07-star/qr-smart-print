// Billing is out of scope for QR SMART PRINT. Legacy schema objects remain
// for migration safety, but customer and shopkeeper clients cannot invoke them.
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ANON, TestDb, user } from './db/harness'

const OWNER = '00000000-0000-4000-8000-0000000000c1'
let db: TestDb

beforeAll(async () => {
  db = await TestDb.create()
  await db.admin(`insert into auth.users (id) values ($1)`, [OWNER])
  await db.as(user(OWNER), `insert into public.shops (id, name) values ('billing-shop', 'Shop')`)
}, 60_000)

afterAll(() => db?.close())

describe('retired billing and subscription surface', () => {
  it.each([
    `select * from public.my_shop_billing()`,
    `select public.shop_jobs_this_month('billing-shop')`,
    `select public.plan_monthly_limit('free')`,
    `select public.job_claim_payment('00000000-0000-4000-8000-000000000001', 'customer-token-long-enough-0123456789')`,
    `select public.apply_billing_event('evt','subscription.activated','sub',null,null,now(),'{}')`,
    `select public.record_billing_failure('evt','subscription.activated','legacy')`,
  ])('shop owners cannot invoke retired billing RPC: %s', async sql => {
    expect((await db.tryAs(user(OWNER), sql)).error).toMatch(/permission denied/)
  })

  it('anonymous customers cannot invoke payment or billing RPCs', async () => {
    expect((await db.tryAs(ANON, `select public.job_claim_payment('00000000-0000-4000-8000-000000000001', 'customer-token-long-enough-0123456789')`)).error).toMatch(/permission denied/)
    expect((await db.tryAs(ANON, `select public.apply_billing_event('evt','subscription.activated','sub',null,null,now(),'{}')`)).error).toMatch(/permission denied/)
  })

  it('billing event records remain inaccessible to clients', async () => {
    expect((await db.tryAs(ANON, `select * from public.billing_events`)).error).toMatch(/permission denied/)
    expect((await db.tryAs(user(OWNER), `select * from public.billing_events`)).error).toMatch(/permission denied/)
  })
})
