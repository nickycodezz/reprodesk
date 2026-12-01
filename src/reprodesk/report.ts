export const AREAS = ['Frontend', 'Backend', 'Mobile', 'Other'] as const
export const STATUSES = ['Open', 'Reproduced', 'Fixed'] as const

export type ReportStatus = (typeof STATUSES)[number]
export type ReportFields = {
  title: string
  area: string
  environment: string
  steps: string
  expected: string
  observed: string
}

export type ReportData = ReportFields & {
  status: ReportStatus
  fileKey?: string
  fileName?: string
}

export type Report = { recordId: string; data: ReportData }

export const EMPTY_FIELDS: ReportFields = {
  title: '', area: 'Frontend', environment: '', steps: '', expected: '', observed: '',
}

export function reportSteps(text: string) {
  return text.split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
}

export function buildReport(fields: ReportFields): ReportFields {
  return {
    title: fields.title.trim(),
    area: fields.area,
    environment: fields.environment.trim(),
    steps: reportSteps(fields.steps).map(line => line.replace(/^\d+[.)]\s+/, '')).join('\n'),
    expected: fields.expected.trim(),
    observed: fields.observed.trim(),
  }
}

export function toMarkdown(report: ReportData) {
  const steps = reportSteps(report.steps).map((step, i) => `${i + 1}. ${step}`).join('\n')
  return [
    `# ${report.title}`,
    `**Area** ${report.area}  \n**Environment** ${report.environment}  \n**Status** ${report.status}`,
    `## Steps to reproduce\n\n${steps}`,
    `## Expected behavior\n\n${report.expected}`,
    `## Actual behavior\n\n${report.observed}`,
    ...(report.fileKey && report.fileName ? [`## Evidence\n\nScreenshot: ${report.fileName}\n\nAttach the downloaded image when sharing this report.`] : []),
  ].join('\n\n') + '\n'
}

export const SAMPLE_REPORTS: Report[] = [
  {
    recordId: 'sample-1',
    data: {
      title: 'Theme resets after page refresh', area: 'Frontend', status: 'Open',
      environment: 'Chrome · macOS · staging build',
      steps: 'Open Settings and select Dark mode.\nNavigate back to the dashboard.\nRefresh the page.',
      expected: 'The dashboard keeps the selected theme after a refresh.',
      observed: 'The dashboard switches to Light mode until Dark mode is selected again.',
    },
  },
  {
    recordId: 'sample-2',
    data: {
      title: 'Empty export after applying filters', area: 'Backend', status: 'Reproduced',
      environment: 'Firefox · Windows · staging build',
      steps: 'Open the reports page with at least one record.\nFilter by this week.\nSelect Export CSV.',
      expected: 'The CSV contains every record that matches the date filter.',
      observed: 'The CSV contains only the header row.',
    },
  },
  {
    recordId: 'sample-3',
    data: {
      title: 'Search bar overlaps results', area: 'Mobile', status: 'Fixed',
      environment: 'Safari · iPhone · staging build',
      steps: 'Open the search page in portrait orientation.\nSearch for “settings”.\nScroll the first result into view.',
      expected: 'The first result remains visible beneath the pinned search bar.',
      observed: 'The top edge of the first result is hidden behind the bar.',
    },
  },
]
