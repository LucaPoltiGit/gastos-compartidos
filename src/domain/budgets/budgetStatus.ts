import { BUDGET_LIMIT_RATIO, BUDGET_WARNING_RATIO } from '@/shared/config/limits'
import type { MonthString } from '../dates'
import type { Currency } from '../money'
import type { MonthlyTotal } from '../summary'

export interface Budget {
  id: string
  categoryId: string
  month: MonthString
  limitCents: number
  currency: Currency
}

export type BudgetLevel = 'ok' | 'warning' | 'reached' | 'over'

export interface BudgetStatus {
  spentCents: number
  /** Negativo cuando se pasaron. */
  remainingCents: number
  percent: number
  level: BudgetLevel
}

const PERCENT = 100

function levelFor(spentCents: number, limitCents: number): BudgetLevel {
  if (spentCents > limitCents) return 'over'
  if (spentCents >= limitCents * BUDGET_LIMIT_RATIO) return 'reached'
  return spentCents >= limitCents * BUDGET_WARNING_RATIO ? 'warning' : 'ok'
}

export function budgetStatus(budget: Budget, totals: MonthlyTotal[]): BudgetStatus {
  const spentCents = totals
    .filter((item) => item.kind === 'expense' && item.month === budget.month
      && item.currency === budget.currency && item.categoryId === budget.categoryId)
    .reduce((sum, item) => sum + item.cents, 0)
  return {
    spentCents,
    remainingCents: budget.limitCents - spentCents,
    percent: Math.floor((spentCents * PERCENT) / budget.limitCents),
    level: levelFor(spentCents, budget.limitCents),
  }
}
