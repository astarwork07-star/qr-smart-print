import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ownerClient, ownerConfigError } from '../lib/ownerClient'
import { usePageMeta } from '../lib/meta'

type AdminShop = {
  id: string
  name: string
  accepting_jobs: boolean
  created_at: string
  last_seen_at: string | null
  suspended_at: string | null
  suspension_reason: string | null
  order_count: number
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') return error.message
  return 'Something went wrong. Please try again.'
}

function dateLabel(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value))
}

export default function PlatformAdmin() {
  usePageMeta({ title: 'Platform administration · QR SMART PRINT', description: 'Restricted QR SMART PRINT platform operations.', path: '/platform-admin', lang: 'en', noindex: true })
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [shops, setShops] = useState<AdminShop[]>([])
  const [loading, setLoading] = useState(false)
  const [busyShop, setBusyShop] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadShops = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error: invokeError } = await ownerClient.functions.invoke<{ shops: AdminShop[] }>('platform-admin', { body: { action: 'list' } })
    if (invokeError) setError(errorMessage(invokeError))
    else setShops(data?.shops ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    let alive = true
    ownerClient.auth.getSession().then(({ data }) => { if (alive) setSession(data.session) })
    const { data } = ownerClient.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => { alive = false; data.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (session) void loadShops()
    else setShops([])
  }, [session, loadShops])

  async function signIn(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const { error: authError } = await ownerClient.auth.signInWithPassword({ email: email.trim(), password })
    if (authError) setError(errorMessage(authError))
    setLoading(false)
  }

  async function setSuspended(shop: AdminShop, suspended: boolean) {
    const action = suspended ? 'suspend' : 'reactivate'
    if (!window.confirm(action + ' ' + shop.name + '?')) return
    setBusyShop(shop.id)
    setError('')
    setMessage('')
    const { error: invokeError } = await ownerClient.functions.invoke('platform-admin', {
      body: { action: 'set_suspended', shopId: shop.id, suspended, reason: 'Platform policy review' },
    })
    if (invokeError) setError(errorMessage(invokeError))
    else { setMessage(shop.name + (suspended ? ' has been suspended.' : ' has been reactivated.')); await loadShops() }
    setBusyShop('')
  }

  async function deleteShop(shop: AdminShop) {
    if (!shop.suspended_at) {
      setError('Suspend the shop before permanently deleting it.')
      return
    }
    const typedShopId = window.prompt(
      'PERMANENT DELETION\n\nThis removes the shop, its orders, statistics and uploaded documents. The shop owner login account will remain.\n\nType this exact shop ID to continue: ' + shop.id,
    )
    if (typedShopId !== shop.id) {
      if (typedShopId !== null) setError('Shop ID did not match. Nothing was deleted.')
      return
    }
    if (!window.confirm('Last confirmation: permanently delete ' + shop.name + ' (' + shop.id + ')? This cannot be undone.')) return

    setBusyShop(shop.id)
    setError('')
    setMessage('')
    const { data, error: invokeError } = await ownerClient.functions.invoke<{
      shop?: { id: string; name: string }
      storage_objects_removed?: number
    }>('platform-admin', {
      body: { action: 'delete_shop', shopId: shop.id, confirmShopId: typedShopId },
    })
    if (invokeError) {
      setError(errorMessage(invokeError))
    } else {
      setMessage(
        (data?.shop?.name ?? shop.name) + ' was permanently deleted. ' +
        (data?.storage_objects_removed ?? 0) + ' stored document(s) removed. The owner login account was preserved.',
      )
      await loadShops()
    }
    setBusyShop('')
  }

  async function signOut() {
    await ownerClient.auth.signOut()
    setSession(null)
  }

  if (ownerConfigError) return <section className="owner-page"><div className="owner-alert">{ownerConfigError}</div></section>

  if (!session) return (
    <section className="owner-page">
      <div className="owner-auth-card">
        <div className="owner-mark">QS</div>
        <p className="owner-eyebrow">RESTRICTED ACCESS</p>
        <h1>Platform administration</h1>
        <p className="owner-muted">Sign in with an authorised platform administrator account.</p>
        <form className="owner-form" onSubmit={signIn}>
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label>
          <button className="owner-primary" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        {error && <p className="owner-alert" role="alert">{error}</p>}
        <p className="owner-footnote">Shopkeeper accounts do not automatically receive platform administrator access.</p>
      </div>
    </section>
  )

  const suspended = shops.filter(shop => Boolean(shop.suspended_at)).length
  const accepting = shops.filter(shop => !shop.suspended_at && shop.accepting_jobs).length

  return (
    <section className="owner-dashboard platform-admin">
      <header className="owner-dashboard-head">
        <div><p className="owner-eyebrow">QR SMART PRINT · PLATFORM CONTROL</p><h1>Platform administration</h1><p className="owner-muted">Manage registered shops and service access.</p></div>
        <button className="owner-secondary" onClick={signOut}>Sign out</button>
      </header>
      {error && <p className="owner-alert" role="alert">{error}</p>}
      {message && <p className="owner-success" role="status">{message}</p>}
      <div className="owner-metrics">
        <article><span>Registered shops</span><strong>{shops.length}</strong></article>
        <article><span>Suspended</span><strong>{suspended}</strong></article>
        <article><span>Accepting orders</span><strong>{accepting}</strong></article>
      </div>
      <div className="owner-queue-head"><div><h2>Registered shops</h2><p className="owner-muted">Showing up to 200 newest shop records.</p></div><button className="owner-secondary" onClick={() => void loadShops()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button></div>
      {shops.length === 0 && !loading ? <div className="owner-empty"><strong>No shops found</strong><p>Registered shops will appear here.</p></div> : (
        <div className="owner-admin-shops">
          {shops.map(shop => (
            <article className="owner-admin-shop" key={shop.id}>
              <div className="owner-admin-shop-head"><div><strong>{shop.name}</strong><p>{shop.id}</p></div><span className={'owner-status ' + (shop.suspended_at ? 'rejected' : shop.accepting_jobs ? 'printed' : 'pending')}>{shop.suspended_at ? 'Suspended' : shop.accepting_jobs ? 'Accepting orders' : 'Paused by owner'}</span></div>
              <div className="owner-order-meta"><span>Orders: {shop.order_count}</span><span>Created: {dateLabel(shop.created_at)}</span><span>Last active: {dateLabel(shop.last_seen_at)}</span></div>
              {shop.suspension_reason && <p className="owner-admin-reason">Reason: {shop.suspension_reason}</p>}
              <div className="owner-order-actions">
                {shop.suspended_at ? (
                  <>
                    <button className="owner-primary small" disabled={busyShop === shop.id} onClick={() => void setSuspended(shop, false)}>Reactivate shop</button>
                    <button className="owner-danger small" disabled={busyShop === shop.id} onClick={() => void deleteShop(shop)}>
                      {busyShop === shop.id ? 'Deleting…' : 'Permanently delete shop'}
                    </button>
                  </>
                ) : <button className="owner-danger small" disabled={busyShop === shop.id} onClick={() => void setSuspended(shop, true)}>Suspend shop</button>}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="owner-footnote">Suspension blocks new customer orders and preserves shop data. Permanent deletion is available only for suspended shops, requires typing the exact shop ID, removes shop records and uploaded documents, and preserves the owner's login account.</p>
    </section>
  )
}
