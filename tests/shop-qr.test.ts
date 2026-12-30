import { describe, expect, it } from 'vitest'
import { shopCustomerUrl, shopPosterHtml, shopQrImageUrl } from '../apps/web/src/lib/shopQr.ts'

describe('shop QR assets', () => {
  it('creates a public customer URL for the shop', () => {
    expect(shopCustomerUrl('https://example.com', 'city-copy')).toBe('https://example.com/s/city-copy')
  })
  it('encodes the customer URL into a QR image request', () => {
    expect(shopQrImageUrl('https://example.com/s/city-copy')).toContain(encodeURIComponent('https://example.com/s/city-copy'))
  })
  it('escapes shop-controlled text in the printable poster', () => {
    const html = shopPosterHtml('<script>alert(1)</script>', 'https://example.com/s/city-copy', 'https://example.com/qr.png')
    expect(html).not.toContain('<h1><script>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).toContain('window.print()')
  })
})
