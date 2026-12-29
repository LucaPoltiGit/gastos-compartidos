import type { MonthString } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'

export const PERIODS = ['month', 'year', 'range'] as const
export type Period = (typeof PERIODS)[number]

export interface ExportRequest {
  from: MonthString
  to: MonthString
  references: ReferenceData
}
