import assert from 'node:assert/strict'
import test from 'node:test'
import { buildReport, SAMPLE_REPORTS, toMarkdown } from '../src/reprodesk/report.ts'

test('normalizes pasted numbered and unnumbered steps without changing their order', () => {
  const sample = SAMPLE_REPORTS[0].data
  const fields = buildReport({ ...sample, title: '  Refresh problem  ', steps: '1. Open settings\r\n\r\n  2) Switch theme\r\nRefresh' })
  assert.equal(fields.title, 'Refresh problem')
  assert.equal(fields.steps, 'Open settings\nSwitch theme\nRefresh')
  assert.equal('status' in fields, false)
})

test('exports numbered steps and outcomes without disclosing the private storage key', () => {
  const sample = SAMPLE_REPORTS[0].data
  const exported = toMarkdown({ ...sample, fileKey: 'apps/private-object-key', fileName: 'theme.png' })
  assert.match(exported, /1\. Open Settings and select Dark mode\./)
  assert.match(exported, /2\. Navigate back to the dashboard\./)
  assert.match(exported, /## Expected behavior/)
  assert.match(exported, /## Actual behavior/)
  assert.match(exported, /Screenshot: theme\.png/)
  assert.doesNotMatch(exported, /private-object-key/)
  assert.doesNotMatch(toMarkdown(sample), /## Evidence/)
})
