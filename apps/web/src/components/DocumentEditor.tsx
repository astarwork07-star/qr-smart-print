import { useEffect, useState } from 'react'
import { degrees, PDFDocument } from 'pdf-lib'

type PageEdit = { id: number; rotation: number; crop: number }

export default function DocumentEditor({
  bytes,
  fileName,
  onClose,
  onSave,
}: {
  bytes: Uint8Array
  fileName: string
  onClose: () => void
  onSave: (edited: Uint8Array, pageCount: number) => void
}) {
  const [pages, setPages] = useState<PageEdit[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })
      .then(doc => {
        if (!alive) return
        setPages(doc.getPageIndices().map(id => ({ id, rotation: 0, crop: 0 })))
        setReady(true)
      })
      .catch(() => alive && setError('This PDF could not be opened. It may be password-protected or damaged.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [bytes])

  function updatePage(id: number, patch: Partial<PageEdit>) {
    setPages(current => current.map(page => page.id === id ? { ...page, ...patch } : page))
  }

  function movePage(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= pages.length) return
    setPages(current => {
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function save() {
    if (!ready || pages.length === 0) return
    setSaving(true)
    setError('')
    try {
      const source = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })
      const output = await PDFDocument.create()
      const copied = await output.copyPages(source, pages.map(page => page.id))
      copied.forEach((page, index) => {
        const edit = pages[index]
        if (edit.rotation) page.setRotation(degrees((page.getRotation().angle + edit.rotation + 360) % 360))
        if (edit.crop) {
          const box = page.getCropBox()
          const inset = Math.min(edit.crop, Math.floor(Math.min(box.width, box.height) / 5))
          page.setCropBox(box.x + inset, box.y + inset, Math.max(72, box.width - inset * 2), Math.max(72, box.height - inset * 2))
        }
        output.addPage(page)
      })
      const edited = await output.save()
      onSave(edited, pages.length)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the edited PDF.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="document-editor-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <section className="document-editor" role="dialog" aria-modal="true" aria-labelledby="document-editor-title">
        <header className="document-editor-head">
          <div><span className="owner-eyebrow">QR SMART PRINT · FILE TOOLS</span><h2 id="document-editor-title">Edit document</h2><p>{fileName}</p></div>
          <button type="button" className="owner-secondary" onClick={onClose} disabled={saving}>Close</button>
        </header>
        <div className="document-editor-help">Edit pages in your PDF or photo-to-PDF file. Changes are applied when you save.</div>
        {loading ? <p className="owner-muted">Opening document…</p> : error && !ready ? <p className="owner-alert">{error}</p> : (
          <>
            <div className="document-editor-summary"><strong>{pages.length} pages</strong><span>Reorder · rotate · crop · remove</span></div>
            <div className="document-editor-pages">
              {pages.map((page, index) => (
                <article className="document-editor-page" key={page.id}>
                  <div className="document-editor-page-number"><span>PAGE</span><strong>{index + 1}</strong><small>Original page {page.id + 1}</small></div>
                  <div className="document-editor-page-tools">
                    <button type="button" className="owner-secondary" onClick={() => updatePage(page.id, { rotation: (page.rotation + 270) % 360 })}>↶ Rotate</button>
                    <button type="button" className="owner-secondary" onClick={() => updatePage(page.id, { rotation: (page.rotation + 90) % 360 })}>↷ Rotate</button>
                    <button type="button" className="owner-secondary" onClick={() => updatePage(page.id, { crop: page.crop === 0 ? 18 : page.crop === 18 ? 36 : 0 })}>Crop: {page.crop === 0 ? 'Off' : page.crop === 18 ? 'Light' : 'More'}</button>
                    <button type="button" className="owner-secondary" onClick={() => movePage(index, -1)} disabled={index === 0}>Move up</button>
                    <button type="button" className="owner-secondary" onClick={() => movePage(index, 1)} disabled={index === pages.length - 1}>Move down</button>
                    <button type="button" className="owner-danger" onClick={() => setPages(current => current.filter(item => item.id !== page.id))} disabled={pages.length === 1}>Delete page</button>
                  </div>
                  <div className="document-editor-page-state">{page.rotation ? page.rotation + '° rotation' : 'Original rotation'} · {page.crop ? 'Crop ' + (page.crop === 18 ? 'light' : 'more') : 'No crop'}</div>
                </article>
              ))}
            </div>
            {error && <p className="owner-alert">{error}</p>}
            <footer className="document-editor-foot">
              <button type="button" className="owner-secondary" onClick={() => setPages(current => current.map(page => ({ ...page, rotation: 0, crop: 0 })).sort((a, b) => a.id - b.id))} disabled={saving}>Reset edits</button>
              <button type="button" className="owner-primary" onClick={() => void save()} disabled={saving || pages.length === 0}>{saving ? 'Saving…' : 'Apply edits'}</button>
            </footer>
            <p className="document-editor-note">Page editing only: this tool does not rewrite text inside a PDF. Crop removes the outer page margins.</p>
          </>
        )}
      </section>
    </div>
  )
}
