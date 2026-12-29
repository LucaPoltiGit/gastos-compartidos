import type { DateString } from '../dates'
import type { Goal } from '../goals'
import type { InstallmentPlan } from '../installments'
import type { LedgerEntry, ReferenceData } from '../ledger'
import type { Loan } from '../loans'
import type { MonthlyTotal } from '../summary'

export type ColumnType = 'text' | 'integer' | 'date' | 'month' | 'money' | 'percent'

export interface ReportColumn {
  header: string
  type: ColumnType
  width: number
}

/** Una fórmula lleva su resultado: así el total se ve aunque el programa no recalcule. */
export interface FormulaCell {
  formula: string
  result: number
}

export type ReportCell = string | number | null | FormulaCell

/** Una hoja, sin saber nada de Excel. Las filas de datos empiezan en la 2. */
export interface ReportSheet {
  name: string
  columns: ReportColumn[]
  rows: ReportCell[][]
  totals: ReportCell[][]
}

export interface ReportData {
  totals: MonthlyTotal[]
  entries: LedgerEntry[]
  plans: InstallmentPlan[]
  goals: Goal[]
  loans: Loan[]
}

export interface ReportContext {
  data: ReportData
  references: ReferenceData
  today: DateString
}
