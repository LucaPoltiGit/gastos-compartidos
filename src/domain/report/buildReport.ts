import { entriesSheet } from './entriesSheet'
import { goalsSheet } from './goalsSheet'
import { installmentsSheet } from './installmentsSheet'
import { loansSheet } from './loansSheet'
import { summarySheet } from './summarySheet'
import type { ReportContext, ReportSheet } from './types'

export const buildReport = ({ data, references, today }: ReportContext): ReportSheet[] => [
  summarySheet(data.totals),
  entriesSheet(data.entries, references),
  installmentsSheet(data.entries, data.plans, references),
  goalsSheet(data.goals, today),
  loansSheet(data.loans),
]
