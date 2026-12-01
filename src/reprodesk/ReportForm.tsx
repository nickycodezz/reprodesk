import { useState } from 'react'
import type { FormEvent } from 'react'
import { AREAS, EMPTY_FIELDS, buildReport } from './report'
import type { ReportFields } from './report'

type Props = {
  initial?: ReportFields
  busy: boolean
  writable: boolean
  onSave: (fields: ReportFields) => Promise<void>
  onCancel: () => void
}

export function ReportForm({ initial, busy, writable, onSave, onCancel }: Props) {
  const [fields, setFields] = useState(initial ?? EMPTY_FIELDS)
  const [error, setError] = useState('')

  function setField(field: keyof ReportFields, value: string) {
    setFields(current => ({ ...current, [field]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !writable) return
    const report = buildReport(fields)
    if (Object.values(report).some(value => !value)) {
      setError('Complete each field before saving.')
      return
    }
    setError('')
    await onSave(report)
  }

  return (
    <form className="rd-form" onSubmit={submit}>
      <div className="rd-detail-heading">
        <h2>{initial ? 'Edit report' : 'New report'}</h2>
        <p>Give someone enough detail to reproduce the bug on their own.</p>
      </div>
      <fieldset disabled={busy}>
        <label>Title
          <input autoFocus required maxLength={100} value={fields.title}
            onChange={event => setField('title', event.target.value)} placeholder="Theme resets after page refresh" />
        </label>
        <div className="rd-form-pair">
          <label>Area
            <select value={fields.area} onChange={event => setField('area', event.target.value)}>
              {AREAS.map(area => <option key={area}>{area}</option>)}
            </select>
          </label>
          <label>Environment
            <input required maxLength={140} value={fields.environment}
              onChange={event => setField('environment', event.target.value)} placeholder="Chrome · macOS · staging" />
          </label>
        </div>
        <label>Steps to reproduce <small>One step per line</small>
          <textarea required rows={4} maxLength={2000} value={fields.steps}
            onChange={event => setField('steps', event.target.value)} placeholder={'Open Settings.\nSelect Dark mode.\nRefresh the page.'} />
        </label>
        <div className="rd-form-pair rd-behavior-pair">
          <label>Expected behavior
            <textarea required rows={3} maxLength={800} value={fields.expected}
              onChange={event => setField('expected', event.target.value)} placeholder="What should have happened?" />
          </label>
          <label>Actual behavior
            <textarea required rows={3} maxLength={800} value={fields.observed}
              onChange={event => setField('observed', event.target.value)} placeholder="What happened instead?" />
          </label>
        </div>
        {error && <p className="rd-alert" role="alert">{error}</p>}
        <div className="rd-actions">
          <button className="rd-primary" type="submit" disabled={!writable}>{busy ? 'Saving…' : 'Save report'}</button>
          <button className="rd-secondary" type="button" onClick={onCancel}>Cancel</button>
        </div>
        {!writable && <p role="status">Connecting to DeepSpace. Your draft is still here.</p>}
      </fieldset>
    </form>
  )
}
