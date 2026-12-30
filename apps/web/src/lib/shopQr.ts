export function shopCustomerUrl(origin: string, shopId: string): string {
  return new URL('/s/' + encodeURIComponent(shopId), origin).toString()
}

// QRServer is the primary renderer; QuickChart is the independent fallback.
export function shopQrImageUrl(customerUrl: string): string {
  return 'https://api.qrserver.com/v1/create-qr-code/?size=480x480&format=png&margin=16&data=' + encodeURIComponent(customerUrl)
}

export function shopQrFallbackImageUrl(customerUrl: string): string {
  return 'https://quickchart.io/qr?size=480&margin=2&format=png&text=' + encodeURIComponent(customerUrl)
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
}

export function shopPosterHtml(shopName: string, customerUrl: string, qrImageUrl: string, contactPhone = '', address = ''): string {
  const fallbackQrUrl = shopQrFallbackImageUrl(customerUrl)
  const shopDetails = [address.trim(), contactPhone.trim() ? 'Contact: ' + contactPhone.trim() : ''].filter(Boolean).map(escapeHtml).join(' · ')
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>' + escapeHtml(shopName) + ' · QR SMART PRINT</title>',
    '<style>*{box-sizing:border-box}body{margin:0;background:#eef2f7;color:#172554;font-family:Arial,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px}.poster{width:min(100%,760px);background:#fff;border:2px solid #172554;border-radius:24px;padding:44px;text-align:center}.brand{font-size:14px;font-weight:800;letter-spacing:.18em;color:#d97706}h1{font-size:clamp(32px,6vw,54px);margin:18px 0 10px;line-height:1.08}p{font-size:20px;color:#475569;line-height:1.5;margin:10px auto;max-width:540px}img{display:block;width:min(68vw,360px);height:auto;margin:28px auto 18px}.shop-details{font-size:15px;font-weight:700;color:#172554}.powered{font-size:11px;font-weight:800;letter-spacing:.12em;color:#d97706}.url{font-size:15px;overflow-wrap:anywhere;color:#1d4ed8;font-weight:700}.footer{font-size:13px;color:#64748b;margin-top:30px}@media print{body{background:#fff;padding:0;min-height:0}.poster{width:100%;border:0;box-shadow:none;border-radius:0;padding:24mm 12mm}@page{size:A4;margin:10mm}}</style>',
    '</head><body><main class="poster"><div class="brand">QR SMART PRINT</div>',
    '<h1>' + escapeHtml(shopName) + '</h1>',
    '<p>Send your documents from your phone. Scan this QR code to place your print order.</p>',
    '<img src="' + escapeHtml(qrImageUrl) + '" data-fallback="' + escapeHtml(fallbackQrUrl) + '" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;this.dataset.fallback=\'\'}else{this.alt=\'QR image unavailable. Use the shop link below.\';this.style.display=\'none\'}" alt="QR code to upload documents to ' + escapeHtml(shopName) + '">',
    '<div class="url">' + escapeHtml(customerUrl) + '</div>',
    '<p class="footer">Choose your print options · Submit your files · Collect your prints at this shop.</p>',
    shopDetails ? '<p class="shop-details">' + shopDetails + '</p>' : '',
    '<p class="powered">Powered by QR SMART PRINT</p>',
    '</main><script>window.addEventListener("load",function(){var qr=document.querySelector("img");function printWhenReady(){setTimeout(function(){window.focus();window.print()},350)}if(qr.complete&&qr.naturalWidth){printWhenReady()}else{qr.addEventListener("load",printWhenReady,{once:true})}});</script>',
    '</body></html>'
  ].join('')
}
