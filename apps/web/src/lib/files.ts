// Browser-only file handling: reads picked files into SourceItems, fixing
// phone photo rotation (EXIF) and shrinking huge camera images.
import type { SourceItem } from './pdf'

// ~A4 at 300 dpi on the long side: plenty for print, small to upload.
const MAX_IMAGE_SIDE = 3508

export const MAX_SOURCE_FILES = 3
export const MAX_SOURCE_FILE_BYTES = 15 * 1024 * 1024
export const ACCEPT = 'application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png'

export function validateFileSelection(files: readonly File[], existingCount = 0): void {
  if (existingCount + files.length > MAX_SOURCE_FILES) {
    throw new Error(`Choose no more than ${MAX_SOURCE_FILES} files per order.`)
  }
  const oversized = files.find(file => file.size > MAX_SOURCE_FILE_BYTES)
  if (oversized) throw new Error(`${oversized.name}: each file must be 15 MB or smaller.`)
}

export async function readFileAsItem(file: File): Promise<SourceItem> {
  if (file.size > MAX_SOURCE_FILE_BYTES) {
    throw new Error(`${file.name}: each file must be 15 MB or smaller`)
  }
  const lower = file.name.toLowerCase()
  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    return { kind: 'pdf', name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) }
  }
  if (file.type === 'image/jpeg' || file.type === 'image/png' || /\.(jpe?g|png)$/.test(lower)) {
    return { kind: 'jpg', name: file.name, bytes: await normaliseImage(file) }
  }
  throw new Error(`${file.name}: only PDF and photos (JPG, PNG) are supported`)
}

/** Decodes with EXIF orientation applied, downsizes, re-encodes as JPEG. */
async function normaliseImage(file: File): Promise<Uint8Array> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`${file.name}: this image format can't be opened on this phone. Try a JPG or PDF.`)
  }
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not available')
  ctx.fillStyle = '#ffffff' // transparent PNGs print on white
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', 0.9))
  if (!blob) throw new Error(`${file.name}: could not process image`)
  return new Uint8Array(await blob.arrayBuffer())
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
