import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ReportForm } from './ReportForm'
import { STATUSES, reportSteps, toMarkdown } from './report'
import type { Report, ReportFields, ReportStatus } from './report'
import './workspace.css'

type Props = {
  reports: readonly Report[]
  queryStatus?: 'loading' | 'ready' | 'error'
  writable?: boolean
  evidence?: (report: Report) => ReactNode
  onCreate: (fields: ReportFields) => Promise<string>
  onUpdate: (id: string, fields: Partial<ReportFields & { status: ReportStatus }>) => Promise<void>
}

function Status({ status }: { status: ReportStatus }) {
  return <span className={`rd-status rd-status-${status.toLowerCase()}`}><i />{status}</span>
}

export function Workspace({ reports, queryStatus, writable = true, evidence, onCreate, onUpdate }: Props) {
  const sample = queryStatus === undefined
  const [selectedId, setSelectedId] = useState('')
  const [filter, setFilter] = useState<ReportStatus | 'All'>('All')
  const [form, setForm] = useState<'new' | 'edit' | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [showMarkdown, setShowMarkdown] = useState(false)
  const visible = reports.filter(report => filter === 'All' || report.data.status === filter)
  const selected = visible.find(report => report.recordId === selectedId) ?? visible[0]
  const counts = Object.fromEntries(STATUSES.map(status => [status, reports.filter(report => report.data.status === status).length]))

  function resetPanel() {
    setError('')
    setNotice('')
    setShowMarkdown(false)
  }

  function startNew() {
    resetPanel()
    setForm('new')
  }

  async function save(fields: ReportFields) {
    setBusy(true)
    setError('')
    try {
      if (form === 'edit' && selected) {
        await onUpdate(selected.recordId, fields)
      } else {
        setSelectedId(await onCreate(fields))
        setFilter('All')
      }
      setForm(null)
      setNotice('Report saved.')
    } catch {
      setError('Could not save the report. Your edits are still here. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(status: ReportStatus) {
    if (!selected) return
    setBusy(true)
    resetPanel()
    try {
      await onUpdate(selected.recordId, { status })
      setFilter('All')
      setSelectedId(selected.recordId)
      setNotice(`Status updated to ${status.toLowerCase()}.`)
    } catch {
      setError('Could not update the status. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function copyMarkdown(report: Report) {
    try {
      await navigator.clipboard.writeText(toMarkdown(report.data))
      setShowMarkdown(false)
      setNotice('Markdown copied.')
    } catch {
      setShowMarkdown(true)
      setNotice('Select and copy the Markdown below.')
    }
  }

  return (
    <div className="rd-app" data-testid={sample ? 'static-landing' : 'private-workspace'}>
      {sample && <header className="rd-topbar">
        <div className="rd-topbar-inner">
          <Link className="rd-brand" to="/" aria-label="ReproDesk home"><span className="rd-mark" aria-hidden="true"><i /><i /><i /></span>ReproDesk</Link>
          <Link className="rd-top-action" to="/workspace">Open my workspace</Link>
        </div>
      </header>}
      <div className="rd-main">
        <div className="rd-page-heading">
          <div>
            <h1>{sample ? 'Make bugs reproducible.' : 'My reports'}</h1>
            <p>Record the steps and compare what happened with what you expected.</p>
          </div>
          <button type="button" className="rd-primary" disabled={busy || !writable || !!form || (!sample && queryStatus !== 'ready')} onClick={startNew}><span aria-hidden="true">＋</span> New report</button>
        </div>
        {sample && <p className="rd-demo"><strong>Sample workspace</strong><span>Try creating or editing a report. Changes reset when you refresh.</span></p>}
        <div className="rd-desk">
          <aside className="rd-sidebar" aria-label="Report list">
            <div className="rd-sidebar-head">
              <h2>Reports</h2>
              <span>{reports.length}</span>
            </div>
            <div className="rd-filters" aria-label="Filter by status">
              {(['All', ...STATUSES] as const).map(status => (
                <button key={status} type="button" disabled={busy || !!form} aria-pressed={filter === status} onClick={() => { resetPanel(); setFilter(status) }}>
                  {status}<span>{status === 'All' ? reports.length : counts[status]}</span>
                </button>
              ))}
            </div>
            <div className="rd-list">
              {visible.map(report => (
                <button className="rd-list-item" type="button" key={report.recordId} disabled={busy || !!form} aria-pressed={selected?.recordId === report.recordId && !form}
                  onClick={() => { resetPanel(); setSelectedId(report.recordId) }}>
                  <strong>{report.data.title}</strong>
                  <span className="rd-list-meta"><span>{report.data.area}</span><Status status={report.data.status} /></span>
                </button>
              ))}
              {!visible.length && (sample || queryStatus === 'ready') && <p className="rd-list-empty">{reports.length ? 'No reports match this filter.' : 'Saved reports will appear here.'}</p>}
            </div>
          </aside>
          <section className="rd-detail" aria-label="Report details">
            {error && <p className="rd-alert" role="alert">{error}</p>}
            {notice && <p className="rd-notice" role="status">{notice}</p>}
            {form ? <ReportForm key={form === 'new' ? 'new' : selected?.recordId}
              initial={form === 'edit' ? selected?.data : undefined} busy={busy} writable={writable} onSave={save}
              onCancel={() => { resetPanel(); setForm(null) }} />
              : queryStatus === 'loading' ? <p role="status">Loading your reports.</p>
              : queryStatus === 'error' ? <p role="alert">Could not load your reports. Refresh the page to try again.</p>
              : selected ? (
                    <>
                      <div className="rd-detail-heading">
                        <div className="rd-detail-meta"><Status status={selected.data.status} /><span>{selected.data.area}</span></div>
                        <h2>{selected.data.title}</h2>
                        <p>{selected.data.environment}</p>
                      </div>
                      <div className="rd-detail-actions">
                        <label className="rd-status-select">Status
                          <select aria-label="Change report status" value={selected.data.status} disabled={busy || !writable}
                            onChange={event => void changeStatus(event.target.value as ReportStatus)}>
                            {STATUSES.map(status => <option key={status}>{status}</option>)}
                          </select>
                        </label>
                        <div className="rd-actions">
                          <button type="button" className="rd-secondary" disabled={busy || !writable} onClick={() => { resetPanel(); setSelectedId(selected.recordId); setForm('edit') }}>Edit report</button>
                          <button type="button" className="rd-primary" onClick={() => void copyMarkdown(selected)}>Copy Markdown</button>
                        </div>
                      </div>
                      {showMarkdown && <label className="rd-markdown">Report Markdown
                        <textarea readOnly rows={10} value={toMarkdown(selected.data)} onFocus={event => event.target.select()} />
                      </label>}
                      <div className="rd-content">
                        <section>
                          <h3>Steps to reproduce</h3>
                          <ol className="rd-steps">{reportSteps(selected.data.steps).map((step, index) => <li key={index}>{step}</li>)}</ol>
                        </section>
                        <div className="rd-comparison">
                          <section className="rd-expected"><h3>Expected behavior</h3><p>{selected.data.expected}</p></section>
                          <section className="rd-actual"><h3>Actual behavior</h3><p>{selected.data.observed}</p></section>
                        </div>
                        {evidence?.(selected)}
                      </div>
                    </>
                  ) : (
                    <div className="rd-empty"><h2>{reports.length ? 'No matching reports' : 'Start with one bug'}</h2>
                      <p>{reports.length ? 'Choose another status to see more reports.' : 'Add steps and outcomes so someone else can verify it.'}</p>
                    </div>
                  )}
          </section>
        </div>
      </div>
    </div>
  )
}
