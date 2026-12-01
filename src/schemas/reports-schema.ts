import type { CollectionSchema } from 'deepspace/schema'
import { AREAS, STATUSES } from '../reprodesk/report'

export const REPORTS_COLLECTION = 'reproReports'

export const reportsSchema: CollectionSchema = {
  name: REPORTS_COLLECTION,
  columns: [
    { name: 'title', storage: 'text', interpretation: 'plain' },
    { name: 'area', storage: 'text', interpretation: { kind: 'select', options: [...AREAS] } },
    { name: 'environment', storage: 'text', interpretation: 'plain' },
    { name: 'steps', storage: 'text', interpretation: 'plain' },
    { name: 'expected', storage: 'text', interpretation: 'plain' },
    { name: 'observed', storage: 'text', interpretation: 'plain' },
    { name: 'status', storage: 'text', interpretation: { kind: 'select', options: [...STATUSES] } },
    { name: 'fileKey', storage: 'text', interpretation: 'plain' },
    { name: 'fileName', storage: 'text', interpretation: 'plain' },
  ],
  permissions: {
    viewer: { read: false, create: false, update: false, delete: false },
    member: { read: 'own', create: true, update: 'own', delete: false },
    admin: { read: 'own', create: true, update: 'own', delete: false },
  },
}
