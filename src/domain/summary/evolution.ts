import { addMonths, monthRange, type MonthString } from '../dates'
import type { Currency } from '../money'
import { monthResult } from './monthResult'
import type { MonthlyTotal } from './types'

export interface EvolutionPoint {
  month: MonthString
  incomeCents: number
  expenseCents: number
}

/** Ingresos y gastos de los últimos meses, con cero donde no hubo nada. */
export function evolution(
  totals: MonthlyTotal[], lastMonth: MonthString, months: number, currency: Currency,
): EvolutionPoint[] {
  return monthRange(addMonths(lastMonth, 1 - months), months).map((month) => {
    const { incomeCents, expenseCents } = monthResult(totals, month, currency)
    return { month, incomeCents, expenseCents }
  })
}

export interface Comparison {
  differenceCents: number
  /** Null cuando el mes anterior fue cero: no hay porcentaje posible. */
  percent: number | null
}

const PERCENT = 100

export function compare(currentCents: number, previousCents: number): Comparison {
  const differenceCents = currentCents - previousCents
  const percent = previousCents === 0 ? null : Math.round((differenceCents * PERCENT) / previousCents)
  return { differenceCents, percent }
}
