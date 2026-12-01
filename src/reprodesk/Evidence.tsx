import { useEffect, useRef, useState } from 'react'
import { useR2Files } from 'deepspace'
import type { Report, ReportData } from './report'

type Attachment = Required<Pick<ReportData, 'fileKey' | 'fileName'>>
type Props = { report: Report; writable: boolean; onAttach: (attachment: Attachment) => Promise<void> }
const SCREENSHOT_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024

export function Evidence({ report, writable, onAttach }: Props) {
  const { upload, readFile, downloadFile } = useR2Files({ scope: 'self' })
  const [file, setFile] = useState<File | null>(null)
  const [pending, setPending] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<{ key: string; url: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const active = useRef(false)
  const { fileKey = '', fileName = 'Screenshot' } = report.data

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview.url)
  }, [preview])

  function chooseFile(next: File | null) {
    setFile(null)
    setError('')
    if (!next) return
    if (!SCREENSHOT_TYPES.includes(next.type) || next.size > MAX_SIZE || next.size === 0) {
      setError('Choose a PNG, JPG, or WebP image up to 5 MB.')
      return
    }
    setFile(next)
  }

  async function attach() {
    if (!file && !pending) return
    setBusy(true)
    setError('')
    let attachment = pending
    try {
      if (!attachment && file) {
        const result = await upload(file, file.name)
        if (!result.success || !result.key) throw new Error('File upload failed')
        attachment = { fileKey: result.key, fileName: file.name }
        setPending(attachment)
      }
      if (!attachment) return
      await onAttach(attachment)
      setFile(null)
      setPending(null)
    } catch {
      setError(attachment ? 'The screenshot uploaded, but couldn’t be linked. Retry to finish attaching it.' : 'Could not upload the screenshot. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function openScreenshot(download: boolean) {
    setBusy(true)
    setError('')
    try {
      if (download) {
        const result = await downloadFile(fileKey, fileName)
        if (!result.success) throw new Error('File download failed')
      } else {
        const response = await readFile(fileKey)
        if (!response.ok) throw new Error('File read failed')
        const blob = await response.blob()
        if (active.current) setPreview({ key: fileKey, url: URL.createObjectURL(blob) })
      }
    } catch {
      setError(`Could not ${download ? 'download' : 'open'} the screenshot. Try again.`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rd-evidence">
      <h3>Screenshot evidence</h3>
      {error && <p className="rd-alert" role="alert">{error}</p>}
      {fileKey ? (
        <>
          <p>{fileName}</p>
          {preview && preview.key === fileKey && <img src={preview.url} alt="Attached bug screenshot" />}
          <div className="rd-actions">
            {preview?.key !== fileKey && <button className="rd-secondary" type="button" disabled={busy} onClick={() => void openScreenshot(false)}>Preview</button>}
            <button className="rd-secondary" type="button" disabled={busy} onClick={() => void openScreenshot(true)}>Download</button>
          </div>
        </>
      ) : (
        <>
          <p>PNG, JPG, or WebP up to 5 MB. Only your account can open it here.</p>
          <div className="rd-file-control">
            <input type="file" aria-label="Choose screenshot" accept="image/png,image/jpeg,image/webp" disabled={busy || !!pending}
              onChange={event => chooseFile(event.target.files?.[0] ?? null)} />
            <button className="rd-secondary" type="button" disabled={busy || !writable || (!file && !pending)} onClick={() => void attach()}>
              {busy ? 'Attaching…' : pending ? 'Retry attachment' : 'Attach screenshot'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
