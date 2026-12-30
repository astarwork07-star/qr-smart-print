import { useCallback, useEffect, useState } from 'react'
import { ownerClient } from '../lib/ownerClient'

type Ad = {
  id: string
  advertiser_name: string
  title: string
  description: string
  image_url: string
  target_url: string
  placement: 'marketing' | 'shop-dashboard' | 'customer-upload' | 'customer-status'
  starts_at: string
  ends_at: string | null
  is_active: boolean
  impressions: number
  clicks: number
}

const placements = [
  ['marketing', 'Marketing pages'],
  ['shop-dashboard', 'Shop dashboard'],
  ['customer-upload', 'Customer upload'],
  ['customer-status', 'Customer status'],
] as const

export default function AdsManager() {
  const [ads, setAds] = useState<Ad[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ advertiser_name: '', title: '', description: '', image_url: '', target_url: '', placement: 'marketing', starts_at: '', ends_at: '' })

  const load = useCallback(async () => {
    setBusy(true)
    setError('')
    const { data, error: invokeError } = await ownerClient.functions.invoke<{ advertisements: Ad[] }>('platform-admin', { body: { action: 'list_ads' } })
    if (invokeError) setError(invokeError.message)
    else setAds(data?.advertisements ?? [])
    setBusy(false)
  }, [])

  useEffect(() => { void load() }, [load])

  async function create(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    const { error: invokeError } = await ownerClient.functions.invoke('platform-admin', { body: { action: 'create_ad', ...form } })
    if (invokeError) setError(invokeError.message)
    else {
      setMessage('Advertisement saved as inactive. Review it, then activate it when ready.')
      setForm({ advertiser_name: '', title: '', description: '', image_url: '', target_url: '', placement: 'marketing', starts_at: '', ends_at: '' })
      await load()
    }
    setBusy(false)
  }

  async function activate(ad: Ad, active: boolean) {
    setBusy(true)
    setError('')
    const { error: invokeError } = await ownerClient.functions.invoke('platform-admin', { body: { action: 'set_ad_active', adId: ad.id, active } })
    if (invokeError) setError(invokeError.message)
    else await load()
    setBusy(false)
  }

  async function remove(ad: Ad) {
    if (!window.confirm('Permanently delete this advertisement?')) return
    setBusy(true)
    const { error: invokeError } = await ownerClient.functions.invoke('platform-admin', { body: { action: 'delete_ad', adId: ad.id } })
    if (invokeError) setError(invokeError.message)
    else await load()
    setBusy(false)
  }

  return <section className="ads-manager stack">
    <div className="owner-queue-head"><div><h2>Advertising manager</h2><p className="owner-muted">Manage paid local business placements across QR SMART PRINT.</p></div><button className="owner-secondary" onClick={() => void load()} disabled={busy}>Refresh</button></div>
    {error && <p className="owner-alert" role="alert">{error}</p>}
    {message && <p className="owner-success" role="status">{message}</p>}
    <form className="owner-form ads-form" onSubmit={create}>
      <h3>Add direct advertisement</h3>
      <label>Advertiser / business name<input required maxLength={100} value={form.advertiser_name} onChange={e => setForm(v => ({ ...v, advertiser_name: e.target.value }))} /></label>
      <label>Ad headline<input required maxLength={120} value={form.title} onChange={e => setForm(v => ({ ...v, title: e.target.value }))} /></label>
      <label>Short description<textarea maxLength={240} value={form.description} onChange={e => setForm(v => ({ ...v, description: e.target.value }))} /></label>
      <label>Image URL (HTTPS)<input type="url" required placeholder="https://…" value={form.image_url} onChange={e => setForm(v => ({ ...v, image_url: e.target.value }))} /></label>
      <label>Destination URL (HTTPS)<input type="url" required placeholder="https://…" value={form.target_url} onChange={e => setForm(v => ({ ...v, target_url: e.target.value }))} /></label>
      <label>Placement<select value={form.placement} onChange={e => setForm(v => ({ ...v, placement: e.target.value }))}>{placements.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <div className="ads-date-grid">
        <label>Start date (optional)<input type="datetime-local" value={form.starts_at} onChange={e => setForm(v => ({ ...v, starts_at: e.target.value ? new Date(e.target.value).toISOString() : '' }))} /></label>
        <label>End date (optional)<input type="datetime-local" value={form.ends_at} onChange={e => setForm(v => ({ ...v, ends_at: e.target.value ? new Date(e.target.value).toISOString() : '' }))} /></label>
      </div>
      <button className="owner-primary" disabled={busy}>Save advertisement</button>
      <p className="owner-footnote">New ads start inactive. Only activate an ad after confirming payment and reviewing its content.</p>
    </form>
    <div className="owner-admin-shops">
      {ads.map(ad => <article className="owner-admin-shop" key={ad.id}>
        <div className="owner-admin-shop-head"><div><strong>{ad.title}</strong><p>{ad.advertiser_name}</p></div><span className={'owner-status ' + (ad.is_active ? 'printed' : 'pending')}>{ad.is_active ? 'Active' : 'Inactive'}</span></div>
        <p className="owner-muted small">{placements.find(([value]) => value === ad.placement)?.[1]} · {ad.impressions} impressions · {ad.clicks} clicks</p>
        <p className="owner-muted small">{ad.description}</p>
        <div className="owner-order-actions">
          <button className={ad.is_active ? 'owner-danger small' : 'owner-primary small'} disabled={busy} onClick={() => void activate(ad, !ad.is_active)}>{ad.is_active ? 'Deactivate' : 'Activate'}</button>
          <button className="owner-secondary small" disabled={busy} onClick={() => void remove(ad)}>Delete</button>
        </div>
      </article>)}
      {!busy && ads.length === 0 && <div className="owner-empty">No advertisements added yet.</div>}
    </div>
  </section>
}
