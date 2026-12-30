import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { slugifyShopId } from '@rules'
import { ownerClient, ownerConfigError } from '../lib/ownerClient'
import { usePageMeta } from '../lib/meta'
import { shopCustomerUrl, shopPosterHtml, shopQrFallbackImageUrl, shopQrImageUrl } from '../lib/shopQr'
import DocumentEditor from '../components/DocumentEditor'
import PageSkeleton from '../components/PageSkeleton'

type Shop = {
  id: string
  name: string
  accepting_jobs: boolean
  contact_phone: string | null
  address: string | null
  created_at: string
}

type Job = {
  id: string
  shop_id: string
  status: 'uploading' | 'pending' | 'printing' | 'printed' | 'rejected' | 'expired'
  customer_name: string
  file_name: string
  copies: number
  color: boolean
  duplex: boolean
  paper: string
  created_at: string
  expires_at: string
  storage_path: string
}

type AuthMode = 'signin' | 'signup'

function readableError(error: unknown) {
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') return error.message
  return 'Something went wrong. Please try again.'
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export default function Dashboard() {
  usePageMeta({ title: 'Shop dashboard · QR SMART PRINT', description: 'Private shopkeeper workspace for managing print orders.', path: '/dashboard', lang: 'en', noindex: true })
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [shopName, setShopName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [shopAddress, setShopAddress] = useState('')
  const [shop, setShop] = useState<Shop | null>(null)
  const [shopReady, setShopReady] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [editingBytes, setEditingBytes] = useState<Uint8Array | null>(null)
  const [filter, setFilter] = useState('active')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [soundEnabled, setSoundEnabled] = useState(false)
  const seenJobIds = useRef<Set<string> | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    ownerClient.auth.getSession().then(({ data }) => {
      if (!alive) return
      setSession(data.session)
      setUser(data.session?.user ?? null)
      setAuthReady(true)
    })
    const { data } = ownerClient.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setUser(next?.user ?? null)
    })
    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [])

  const loadShop = useCallback(async (ownerId: string) => {
    const { data, error: queryError } = await ownerClient
      .from('shops')
      .select('id,name,accepting_jobs,contact_phone,address,created_at')
      .eq('owner_id', ownerId)
      .maybeSingle()
    if (queryError) throw queryError
    const nextShop = data as Shop | null
    setShop(nextShop)
    setContactPhone(nextShop?.contact_phone ?? '')
    setShopAddress(nextShop?.address ?? '')
  }, [])

  const loadJobs = useCallback(async (shopId: string) => {
    const { data, error: queryError } = await ownerClient
      .from('print_jobs')
      .select('id,shop_id,status,customer_name,file_name,copies,color,duplex,paper,created_at,expires_at,storage_path')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false })
      .limit(100)
    if (queryError) throw queryError
    setJobs((data ?? []) as Job[])
  }, [])

  useEffect(() => {
    if (!user) {
      setShop(null)
      setJobs([])
      setShopReady(true)
      return
    }
    let alive = true
    setShop(null)
    setShopReady(false)
    loadShop(user.id)
      .catch(e => alive && setError(readableError(e)))
      .finally(() => alive && setShopReady(true))
    return () => { alive = false }
  }, [user, loadShop])

  useEffect(() => {
    if (!shop) return
    let alive = true
    const refresh = () => loadJobs(shop.id).catch(e => alive && setError(readableError(e)))
    refresh()
    const channel = ownerClient
      .channel(`shop-queue-${shop.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'print_jobs', filter: `shop_id=eq.${shop.id}` }, refresh)
      .subscribe()
    const timer = window.setInterval(refresh, 15000)
    return () => {
      alive = false
      window.clearInterval(timer)
      void ownerClient.removeChannel(channel)
    }
  }, [shop, loadJobs])

  useEffect(() => {
    if (!shop) {
      seenJobIds.current = null
      return
    }
    const currentIds = new Set(jobs.map(job => job.id))
    if (seenJobIds.current === null) {
      seenJobIds.current = currentIds
      return
    }
    const hasNewPending = jobs.some(job => job.status === 'pending' && !seenJobIds.current?.has(job.id))
    seenJobIds.current = currentIds
    if (!soundEnabled || !hasNewPending) return

    try {
      const audio = new AudioContext()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.frequency.value = 880
      gain.gain.setValueAtTime(0.001, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18)
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.start()
      oscillator.stop(audio.currentTime + 0.19)
      oscillator.onended = () => { void audio.close() }
    } catch {
      // Sound is optional; browsers may block audio until the user interacts.
    }
  }, [jobs, shop, soundEnabled])

  async function authenticate(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await ownerClient.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/dashboard` },
        })
        if (authError) throw authError
        if (!data.session) {
          setMessage('Account created. Check your email to confirm your address, then return here to sign in.')
        } else {
          setMessage('Account created. Now add your shop details.')
        }
      } else {
        const { error: authError } = await ownerClient.auth.signInWithPassword({ email: email.trim(), password })
        if (authError) throw authError
      }
    } catch (e) {
      setError(readableError(e))
    } finally {
      setBusy(false)
    }
  }

  async function createShop(event: React.FormEvent) {
    event.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const slug = slugifyShopId(shopName)
      if (slug.length < 3) throw new Error('Please enter a shop name with at least 3 letters or numbers.')
      const { data: existing, error: lookupError } = await ownerClient.from('shops').select('id').eq('id', slug).maybeSingle()
      if (lookupError) throw lookupError
      if (existing) throw new Error('That shop URL is already taken. Try adding your area or a short number to the shop name.')
      const { error: insertError } = await ownerClient.from('shops').insert({ id: slug, name: shopName.trim(), accepting_jobs: true })
      if (insertError) throw insertError
      await loadShop(user.id)
      setMessage('Your shop workspace is ready.')
    } catch (e) {
      setError(readableError(e))
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(job: Job, next: Job['status']) {
    setBusy(true)
    setError('')
    try {
      const { error: updateError } = await ownerClient
        .from('print_jobs')
        .update({ status: next })
        .eq('id', job.id)
        .eq('shop_id', job.shop_id)
      if (updateError) throw updateError
      if (shop) await loadJobs(shop.id)
    } catch (e) {
      setError(readableError(e))
    } finally {
      setBusy(false)
    }
  }

  async function rejectJob(job: Job) {
    if (!window.confirm(`Reject the order from ${job.customer_name}?`)) return
    setBusy(true)
    setError('')
    try {
      const { error: storageError } = await ownerClient.storage.from('jobs').remove([job.storage_path])
      if (storageError) throw storageError
      const { error: updateError } = await ownerClient
        .from('print_jobs')
        .update({ status: 'rejected', reject_reason: 'Rejected by shopkeeper', file_deleted_at: new Date().toISOString() })
        .eq('id', job.id)
        .eq('shop_id', job.shop_id)
      if (updateError) throw updateError
      if (shop) await loadJobs(shop.id)
      setMessage('Order rejected and uploaded file deleted.')
    } catch (e) {
      setError(`Could not reject this order: ${readableError(e)}`)
    } finally {
      setBusy(false)
    }
  }

  async function deleteJob(job: Job) {
    if (!window.confirm(`Permanently delete the order from ${job.customer_name}? This cannot be undone.`)) return
    setBusy(true)
    setError('')
    try {
      const { error: storageError } = await ownerClient.storage.from('jobs').remove([job.storage_path])
      if (storageError) throw storageError
      const { error: deleteError } = await ownerClient
        .from('print_jobs')
        .delete()
        .eq('id', job.id)
        .eq('shop_id', job.shop_id)
      if (deleteError) throw deleteError
      setJobs(current => current.filter(item => item.id !== job.id))
      setMessage('Order and uploaded file permanently deleted.')
    } catch (e) {
      setError(`Could not delete this order: ${readableError(e)}`)
    } finally {
      setBusy(false)
    }
  }

  async function editDocument(job: Job) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const { data, error: storageError } = await ownerClient.storage.from('jobs').createSignedUrl(job.storage_path, 60)
      if (storageError) throw storageError
      const response = await fetch(data.signedUrl)
      if (!response.ok) throw new Error('Could not download the original document.')
      const bytes = new Uint8Array(await response.arrayBuffer())
      if (bytes.byteLength > 25 * 1024 * 1024) throw new Error('This document is over the 25 MB editing limit.')
      setEditingJob(job)
      setEditingBytes(bytes)
    } catch (e) {
      setError('Could not open the editor: ' + readableError(e))
    } finally {
      setBusy(false)
    }
  }

  function downloadEditedDocument(bytes: Uint8Array, job: Job) {
    const copy = new Uint8Array(bytes.byteLength)
    copy.set(bytes)
    const blob = new Blob([copy.buffer], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = job.file_name.replace(/\.pdf$/i, '') + '-edited.pdf'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Edited PDF downloaded. Print this edited copy for the customer.')
    setEditingBytes(null)
    setEditingJob(null)
  }

  async function openDocument(job: Job) {
    setError('')
    // Open the tab synchronously inside the click handler to avoid popup blockers.
    const tab = window.open('about:blank', '_blank')
    if (!tab) {
      setError('Your browser blocked the document tab. Allow pop-ups for this site and try again.')
      return
    }
    try {
      const { data, error: storageError } = await ownerClient.storage.from('jobs').createSignedUrl(job.storage_path, 60)
      if (storageError) throw storageError
      if (tab) { tab.opener = null; tab.location.href = data.signedUrl }
    } catch (e) {
      tab?.close()
      setError(`Could not open this document: ${readableError(e)}`)
    }
  }

  async function toggleAccepting() {
    if (!shop) return
    setBusy(true)
    setError('')
    try {
      const { data, error: updateError } = await ownerClient
        .from('shops')
        .update({ accepting_jobs: !shop.accepting_jobs })
        .eq('id', shop.id)
        .select('id,name,accepting_jobs,contact_phone,address,created_at')
        .single()
      if (updateError) throw updateError
      setShop(data as Shop)
    } catch (e) {
      setError(readableError(e))
    } finally {
      setBusy(false)
    }
  }

  async function saveShopDetails() {
    if (!shop) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const { data, error: updateError } = await ownerClient
        .from('shops')
        .update({ contact_phone: contactPhone.trim() || null, address: shopAddress.trim() || null })
        .eq('id', shop.id)
        .select('id,name,accepting_jobs,contact_phone,address,created_at')
        .single()
      if (updateError) throw updateError
      setShop(data as Shop)
      setMessage('Shop details saved and added to your QR poster.')
    } catch (e) {
      setError(readableError(e))
    } finally {
      setBusy(false)
    }
  }

  async function copyShopUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Customer shop link copied.')
    } catch {
      setError('Could not copy the link. Select and copy the shop URL manually.')
    }
  }

  function printShopPoster(shopName: string, customerUrl: string, qrUrl: string, phone: string, address: string) {
    const poster = window.open('', '_blank')
    if (!poster) {
      setError('Your browser blocked the poster window. Allow pop-ups and try again.')
      return
    }
    poster.opener = null
    poster.document.open()
    poster.document.write(shopPosterHtml(shopName, customerUrl, qrUrl, phone, address))
    poster.document.close()
  }

  async function signOut() {
    await ownerClient.auth.signOut()
    setSession(null)
    setUser(null)
    setShop(null)
  }

  if (ownerConfigError) return <div className="owner-page"><div className="owner-alert">{ownerConfigError}</div></div>
  if (!authReady) return <PageSkeleton label="Loading your workspace" />

  if (!session || !user) {
    return (
      <section className="owner-page">
        <div className="owner-auth-card">
          <div className="owner-mark">QS</div>
          <p className="owner-eyebrow">QR SMART PRINT · SHOP PORTAL</p>
          <h1>{mode === 'signin' ? 'Welcome back' : 'Create your shop account'}</h1>
          <p className="owner-muted">Manage customer print orders from one simple dashboard.</p>
          <form className="owner-form" onSubmit={authenticate}>
            <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
            <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required /></label>
            <button className="owner-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
          </form>
          {message && <p className="owner-success" role="status">{message}</p>}
          {error && <p className="owner-alert" role="alert">{error}</p>}
          <button className="owner-switch" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setMessage('') }}>
            {mode === 'signin' ? 'New to QR SMART PRINT? Create an account' : 'Already registered? Sign in'}
          </button>
        </div>
      </section>
    )
  }

  if (user && !shopReady) return <PageSkeleton label="Loading your shop" />

  if (!shop) {
    return (
      <section className="owner-page">
        <div className="owner-auth-card">
          <div className="owner-mark">QS</div>
          <p className="owner-eyebrow">ONE LAST STEP</p>
          <h1>Set up your shop</h1>
          <p className="owner-muted">Choose the name customers will see when they scan your QR code.</p>
          <form className="owner-form" onSubmit={createShop}>
            <label>Shop name<input value={shopName} onChange={e => setShopName(e.target.value)} minLength={3} maxLength={80} placeholder="e.g. City Copy Centre" required /></label>
            <button className="owner-primary" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create my shop'}</button>
          </form>
          {error && <p className="owner-alert" role="alert">{error}</p>}
          <button className="owner-switch" onClick={signOut}>Sign out</button>
        </div>
      </section>
    )
  }

  const customerUrl = shopCustomerUrl(window.location.origin, shop.id)
  const qrUrl = shopQrImageUrl(customerUrl)
  const qrFallbackUrl = shopQrFallbackImageUrl(customerUrl)
  const visibleJobs = jobs.filter(job => {
    if (filter === 'active') return ['pending', 'printing', 'uploading'].includes(job.status)
    if (filter === 'done') return job.status === 'printed'
    if (filter === 'rejected') return ['rejected', 'expired'].includes(job.status)
    return true
  }).sort((a, b) => sort === 'newest' ? Date.parse(b.created_at) - Date.parse(a.created_at) : Date.parse(a.created_at) - Date.parse(b.created_at))
  const pending = jobs.filter(j => j.status === 'pending').length
  const printing = jobs.filter(j => j.status === 'printing').length
  const completed = jobs.filter(j => j.status === 'printed').length

  return (
    <section className="owner-dashboard">
      <header className="owner-dashboard-head">
        <div><p className="owner-eyebrow">QR SMART PRINT · SHOP WORKSPACE</p><h1>{shop.name}</h1><p className="owner-muted">Your live print queue</p></div>
        <button className="owner-secondary" onClick={signOut}>Sign out</button>
      </header>
      <div className="owner-shop-tools">
        <div><span className={shop.accepting_jobs ? 'owner-dot live' : 'owner-dot'} />{shop.accepting_jobs ? 'Accepting orders' : 'Orders paused'}</div>
        <button className="owner-secondary" onClick={toggleAccepting} disabled={busy}>{shop.accepting_jobs ? 'Pause new orders' : 'Accept new orders'}</button>
      </div>
      <section className="owner-qr-panel" aria-labelledby="owner-qr-title">
        <div className="owner-qr-copy">
          <p className="owner-eyebrow">YOUR CUSTOMER ENTRY POINT</p>
          <h2 id="owner-qr-title">Shop QR code</h2>
          <p>Customers scan this code to upload documents and send print instructions to your queue.</p>
          <div className="owner-qr-details-form">
            <div className="owner-qr-details-heading"><strong>Shop details on poster</strong><span>Optional · visible to customers</span></div>
            <label>Contact number<input type="tel" inputMode="tel" maxLength={24} placeholder="e.g. 98765 43210" value={contactPhone} onChange={e => setContactPhone(e.target.value)} /></label>
            <label>Shop address<input maxLength={180} placeholder="Street, area, city" value={shopAddress} onChange={e => setShopAddress(e.target.value)} /></label>
            <button className="owner-secondary" type="button" onClick={() => void saveShopDetails()} disabled={busy}>Save shop details</button>
          </div>
          <label className="owner-shop-url">Customer link<input readOnly value={customerUrl} onFocus={e => e.currentTarget.select()} /></label>
          <div className="owner-qr-actions">
            <button className="owner-primary" type="button" onClick={() => void copyShopUrl(customerUrl)}>Copy shop link</button>
            <button className="owner-secondary" type="button" onClick={() => printShopPoster(shop.name, customerUrl, qrUrl, contactPhone, shopAddress)}>Print QR poster</button>
            <button className="owner-secondary" type="button" onClick={() => window.open(qrUrl, '_blank', 'noopener,noreferrer')}>Open QR image</button>
          </div>
          <p className="owner-qr-note">The QR code contains only your public shop link. Keep the poster at your counter.</p>
        </div>
        <div className="owner-qr-preview">
          <img src={qrUrl} alt={'QR code for ' + shop.name + ' customer upload page'} loading="eager" referrerPolicy="no-referrer" onError={e => { const image = e.currentTarget; if (image.dataset.fallbackTried !== 'yes') { image.dataset.fallbackTried = 'yes'; image.src = qrFallbackUrl } else { image.style.visibility = 'hidden'; image.alt = 'QR image could not load. Use the customer link above.' } }} />
          <span>SCAN TO SEND DOCUMENTS</span>
          <div className="owner-qr-shop-caption"><strong>{shop.name}</strong>{shop.address && <small>{shop.address}</small>}{shop.contact_phone && <small>Call: {shop.contact_phone}</small>}<small>Powered by QR SMART PRINT</small></div>
        </div>
      </section>
      <div className="owner-metrics">
        <article><span>Pending</span><strong>{pending}</strong></article>
        <article><span>Printing</span><strong>{printing}</strong></article>
        <article><span>Completed</span><strong>{completed}</strong></article>
      </div>
      <div className="owner-queue-head"><div><h2>Orders</h2><p className="owner-muted">Recent customer submissions</p></div><span>{jobs.length} recent</span></div>
      <div className="owner-queue-controls">
        <nav className="owner-filters" aria-label="Filter orders">
          {['active', 'done', 'rejected', 'all'].map(key => <button key={key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key)}>{key === 'active' ? 'Active' : key === 'done' ? 'Completed' : key === 'rejected' ? 'Rejected / expired' : 'All'}</button>)}
        </nav>
        <div className="owner-queue-options">
          <label>Sort <select value={sort} onChange={e => setSort(e.target.value as 'newest' | 'oldest')}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
          <button className="owner-secondary" type="button" aria-pressed={soundEnabled} onClick={() => setSoundEnabled(value => !value)}>{soundEnabled ? '🔔 Sound on' : '🔕 Sound off'}</button>
        </div>
      </div>
      {message && <p className="owner-success" role="status">{message}</p>}
      {error && <p className="owner-alert" role="alert">{error}</p>}
      {visibleJobs.length === 0 ? <div className="owner-empty"><strong>No orders here yet</strong><p>When a customer submits a document through your shop QR code, it will appear here.</p></div> : (
        <div className="owner-orders">
          {visibleJobs.map(job => (
            <article className="owner-order" key={job.id}>
              <div className="owner-order-top"><div><strong>{job.customer_name}</strong><p>{job.file_name}</p></div><span className={`owner-status ${job.status}`}>{job.status}</span></div>
              <div className="owner-order-meta"><span>{job.copies} copies</span><span>{job.color ? 'Colour' : 'B&W'}</span><span>{job.paper}</span><span>{job.duplex ? 'Double-sided' : 'Single-sided'}</span><span>{formatTime(job.created_at)}</span></div>
              <div className="owner-order-actions">
                <button className="owner-secondary" disabled={busy || Date.parse(job.expires_at) <= Date.now() || ['rejected', 'expired'].includes(job.status)} onClick={() => void editDocument(job)}>Edit PDF / photos</button>
                <button className="owner-secondary" disabled={busy || Date.parse(job.expires_at) <= Date.now() || ['rejected', 'expired'].includes(job.status)} onClick={() => openDocument(job)}>Open document</button>
                {job.status === 'pending' && <button className="owner-primary small" disabled={busy} onClick={() => changeStatus(job, 'printing')}>Mark printing</button>}
                {job.status === 'printing' && <button className="owner-primary small" disabled={busy} onClick={() => changeStatus(job, 'printed')}>Mark done</button>}
                {['pending', 'uploading', 'printing'].includes(job.status) && <button className="owner-danger small" disabled={busy} onClick={() => rejectJob(job)}>Reject</button>}
                <button className="owner-danger small" disabled={busy} onClick={() => deleteJob(job)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="owner-footnote">Your shop link and QR poster are ready to share with customers.</p>
      {editingJob && editingBytes && <DocumentEditor bytes={editingBytes} fileName={editingJob.file_name} onClose={() => { setEditingBytes(null); setEditingJob(null) }} onSave={(edited) => downloadEditedDocument(edited, editingJob)} />}
    </section>
  )
}
