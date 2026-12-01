import { useState } from 'react'
import { Seo } from '../components/Seo'
import { Workspace } from '../reprodesk/Workspace'
import { SAMPLE_REPORTS } from '../reprodesk/report'
import type { Report, ReportFields, ReportStatus } from '../reprodesk/report'
import { seo } from '../seo'

export default function SampleWorkspace() {
  const [reports, setReports] = useState<Report[]>(SAMPLE_REPORTS)

  async function createReport(fields: ReportFields) {
    const recordId = crypto.randomUUID()
    setReports(current => [{ recordId, data: { ...fields, status: 'Open' } }, ...current])
    return recordId
  }

  async function updateReport(id: string, fields: Partial<ReportFields & { status: ReportStatus }>) {
    setReports(current => current.map(report => report.recordId === id
      ? { ...report, data: { ...report.data, ...fields } }
      : report))
  }

  return (
    <>
      <Seo {...seo} path="/" />
      <Workspace reports={reports} onCreate={createReport} onUpdate={updateReport} />
    </>
  )
}
