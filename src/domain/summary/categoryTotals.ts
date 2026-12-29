import type { MonthString } from '../dates'
import type { Currency } from '../money'
import type { MonthlyTotal } from './types'

export interface CategoryTotal {
  categoryId: string
  cents: number
  /** Porcentaje entero del total del mes. */
  percent: number
}

const PERCENT = 100

/** Gastos del mes por categoría, de mayor a menor. */
export function expensesByCategory(totals: MonthlyTotal[], month: MonthString, currency: Currency): CategoryTotal[] {
  const own = totals.flatMap(({ categoryId, cents, ...item }) => {
    const isExpense = item.kind === 'expense' && item.month === month && item.currency === currency
    return isExpense && categoryId ? [{ categoryId, cents }] : []
  })
  const total = own.reduce((sum, item) => sum + item.cents, 0)
  return own
    .map((item) => ({ ...item, percent: Math.round((item.cents * PERCENT) / total) }))
    .sort((a, b) => b.cents - a.cents)
}

export interface GroupedCategories {
  main: CategoryTotal[]
  /** Las menores, agrupadas en "Otras". Vacío si entran todas. */
  others: CategoryTotal[]
}

export function groupSmallCategories(items: CategoryTotal[], max: number): GroupedCategories {
  if (items.length <= max) return { main: items, others: [] }
  return { main: items.slice(0, max - 1), others: items.slice(max - 1) }
}
