import { useMutations, useQuery } from 'deepspace'
import { Evidence } from '../../../reprodesk/Evidence'
import type { ReportData } from '../../../reprodesk/report'
import { Workspace } from '../../../reprodesk/Workspace'
import { REPORTS_COLLECTION } from '../../../schemas/reports-schema'

export default function PrivateWorkspace() {
  const { records, status } = useQuery<ReportData>(REPORTS_COLLECTION, {
    orderBy: 'createdAt',
    orderDir: 'desc',
  })
  const { ready, createConfirmed, putConfirmed } = useMutations<ReportData>(REPORTS_COLLECTION)

  return (
    <Workspace
      reports={records}
      queryStatus={status}
      writable={ready}
      onCreate={fields => createConfirmed({ ...fields, status: 'Open', fileKey: '', fileName: '' })}
      onUpdate={putConfirmed}
      evidence={report => <Evidence key={report.recordId} report={report} writable={ready}
        onAttach={attachment => putConfirmed(report.recordId, attachment)} />}
    />
  )
}
