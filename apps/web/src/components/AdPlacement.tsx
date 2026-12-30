import { useEffect, useState } from 'react'
import { supabase } from '../lib/api'

type Placement = 'marketing' | 'shop-dashboard' | 'customer-upload' | 'customer-status'
type DirectAd = { id: string; advertiser_name: string; title: string; description: string; image_url: string; target_url: string }

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

const adsenseClient = (import.meta.env.VITE_ADSENSE_CLIENT as string | undefined) ?? ''
const adsenseSlots: Record<Placement, string> = {
  marketing: (import.meta.env.VITE_ADSENSE_SLOT_MARKETING as string | undefined) ?? '',
  'shop-dashboard': (import.meta.env.VITE_ADSENSE_SLOT_DASHBOARD as string | undefined) ?? '',
  'customer-upload': (import.meta.env.VITE_ADSENSE_SLOT_UPLOAD as string | undefined) ?? '',
  'customer-status': (import.meta.env.VITE_ADSENSE_SLOT_STATUS as string | undefined) ?? '',
}

export default function AdPlacement({ placement }: { placement: Placement }) {
  const [ad, setAd] = useState<DirectAd | null>(null)
  const slot = adsenseSlots[placement]

  useEffect(() => {
    let alive = true
    supabase.from('advertisements')
      .select('id,advertiser_name,title,description,image_url,target_url')
      .eq('placement', placement)
      .eq('is_active', true)
      .lte('starts_at', new Date().toISOString())
      .or(`ends_at.is.null,ends_at.gt.${new Date().toISOString()}`)
      .limit(1)
      .maybeSingle()
      .then(({ data }) => { if (alive) setAd(data as DirectAd | null) })
    return () => { alive = false }
  }, [placement])

  useEffect(() => {
    if (!adsenseClient || !slot) return
    const scriptId = 'qr-smart-print-adsense'
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script')
      script.id = scriptId
      script.async = true
      script.crossOrigin = 'anonymous'
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`
      document.head.appendChild(script)
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch { /* AdSense may be blocked or not approved yet. */ }
  }, [slot])

  if (ad) return <aside className="sponsored-placement" aria-label="Sponsored advertisement">
    <span className="sponsored-label">Sponsored</span>
    <a href={ad.target_url} target="_blank" rel="sponsored noopener noreferrer">
      <img src={ad.image_url} alt="" loading="lazy" />
      <span className="sponsored-copy"><strong>{ad.title}</strong><span>{ad.description}</span><small>{ad.advertiser_name}</small></span>
    </a>
  </aside>

  if (adsenseClient && slot) return <aside className="adsense-placement" aria-label="Advertisement">
    <span className="sponsored-label">Advertisement</span>
    <ins className="adsbygoogle" style={{ display: 'block', minHeight: 90 }} data-ad-client={adsenseClient} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
  </aside>

  return null
}
