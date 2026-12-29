import { addMonths, formatMonth, type MonthString } from '@/domain/dates'
import { formatMoney, type Currency } from '@/domain/money'
import { compare, monthResult, type MonthlyTotal } from '@/domain/summary'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'

interface ComparisonContext {
  totals: MonthlyTotal[]
  month: MonthString
  currentMonth: MonthString
  currency: Currency
}

/** Gasto del mes contra el anterior. Con el mes en curso aclara que todavía no terminó. */
export function describeComparison({ totals, month, currentMonth, currency }: ComparisonContext): string {
  const previousMonth = addMonths(month, -1)
  const previous = monthResult(totals, previousMonth, currency).expenseCents
  const { differenceCents, percent } = compare(monthResult(totals, month, currency).expenseCents, previous)
  const name = formatMonth(previousMonth)
  if (percent === null) return TEXTS.noPrevious(name)
  if (differenceCents === 0) return `${TEXTS.same(name)}.`

  const amount = formatMoney({ cents: Math.abs(differenceCents), currency })
  const suffix = ` (${percent > 0 ? '+' : '−'}${Math.abs(percent)} %).`
  if (differenceCents > 0) return TEXTS.more(amount, name) + suffix
  return (month === currentMonth ? TEXTS.soFar(amount, name) : TEXTS.less(amount, name)) + suffix
}
