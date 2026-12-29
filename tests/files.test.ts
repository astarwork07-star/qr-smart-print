import { describe, expect, it } from 'vitest'
import {
  ACCEPT,
  MAX_SOURCE_FILE_BYTES,
  MAX_SOURCE_FILES,
  readFileAsItem,
  validateFileSelection,
} from '../apps/web/src/lib/files.ts'

function file(name: string, size: number, type: string) {
  return new File([new Uint8Array(size)], name, { type })
}

describe('customer file selection rules', () => {
  it('accepts no more than three files per order', () => {
    expect(MAX_SOURCE_FILES).toBe(3)
    expect(() => validateFileSelection([file('a.pdf', 1, 'application/pdf')], 2)).not.toThrow()
    expect(() => validateFileSelection([file('a.pdf', 1, 'application/pdf')], 3)).toThrow(/no more than 3/)
  })

  it('limits each original file to 15 MB', () => {
    expect(MAX_SOURCE_FILE_BYTES).toBe(15 * 1024 * 1024)
    expect(() => validateFileSelection([file('ok.pdf', MAX_SOURCE_FILE_BYTES, 'application/pdf')])).not.toThrow()
    expect(() => validateFileSelection([file('large.pdf', MAX_SOURCE_FILE_BYTES + 1, 'application/pdf')])).toThrow(/15 MB/)
  })

  it('allows only PDF, JPG and PNG inputs', async () => {
    expect(ACCEPT).toContain('.pdf')
    expect(ACCEPT).toContain('.jpg')
    expect(ACCEPT).toContain('.png')
    await expect(readFileAsItem(file('notes.txt', 4, 'text/plain'))).rejects.toThrow(/only PDF and photos/)
  })

  it('keeps an uploaded PDF as a PDF source item', async () => {
    const picked = await readFileAsItem(file('notes.pdf', 8, 'application/pdf'))
    expect(picked).toMatchObject({ kind: 'pdf', name: 'notes.pdf' })
    expect(picked.bytes.byteLength).toBe(8)
  })
})
