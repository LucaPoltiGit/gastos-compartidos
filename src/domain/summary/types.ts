import type { MonthString } from '../dates'
import type { Currency } from '../money'

export const TOTAL_KINDS = ['income', 'expense', 'saving_out', 'saving_in', 'loan_out', 'loan_in'] as const
export type TotalKind = (typeof TOTAL_KINDS)[number]

/** Un renglón de la vista monthly_totals. */
export interface MonthlyTotal {
  month: MonthString
  kind: TotalKind
  categoryId: string | null
  currency: Currency
  cents: number
}
