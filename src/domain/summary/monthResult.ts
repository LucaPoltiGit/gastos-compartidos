import type { MonthString } from '../dates'
import type { Currency } from '../money'
import type { MonthlyTotal, TotalKind } from './types'

export interface MonthResult {
  incomeCents: number
  expenseCents: number
  /** Aportes menos retiros. */
  savingCents: number
  /** Lo que salió por préstamos menos lo que volvió. */
  loanCents: number
  availableCents: number
}

/** Resultado de lo cargado en el mes. No es el saldo del banco. */
export function monthResult(totals: MonthlyTotal[], month: MonthString, currency: Currency): MonthResult {
  const own = totals.filter((item) => item.month === month && item.currency === currency)
  const sum = (kind: TotalKind) => own.filter((item) => item.kind === kind).reduce((acc, item) => acc + item.cents, 0)
  const incomeCents = sum('income')
  const expenseCents = sum('expense')
  const savingCents = sum('saving_out') - sum('saving_in')
  const loanCents = sum('loan_out') - sum('loan_in')
  return {
    incomeCents, expenseCents, savingCents, loanCents,
    availableCents: incomeCents - expenseCents - savingCents - loanCents,
  }
}
