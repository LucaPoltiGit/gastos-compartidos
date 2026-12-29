import { dayInMonth, type DateString, type MonthString } from '../dates'
import type { Currency } from '../money'

export interface RecurringRule {
  id: string
  description: string
  estimatedCents: number
  currency: Currency
  dueDay: number
  categoryId: string
  isActive: boolean
  /** Antes de este mes el fijo no existía. */
  startMonth: MonthString
}

export interface RecurringOccurrence {
  ruleId: string
  month: MonthString
  /** Null si el movimiento ya se archivó. */
  transactionId: string | null
}

export interface RecurringItem {
  rule: RecurringRule
  dueOn: DateString
  isPaid: boolean
  isOverdue: boolean
  transactionId: string | null
}

/** Los fijos de un mes: primero lo que falta pagar, por vencimiento. */
export function recurringForMonth(
  rules: RecurringRule[], occurrences: RecurringOccurrence[], month: MonthString, today: DateString,
): RecurringItem[] {
  const paid = new Map(occurrences.filter((item) => item.month === month).map((item) => [item.ruleId, item]))
  return rules
    // Uno pausado se sigue viendo en los meses en que se pagó.
    .filter((rule) => paid.has(rule.id) || (rule.isActive && rule.startMonth <= month))
    .map((rule) => {
      const occurrence = paid.get(rule.id)
      const dueOn = dayInMonth(month, rule.dueDay)
      const isPaid = occurrence !== undefined
      return { rule, dueOn, isPaid, isOverdue: !isPaid && dueOn < today, transactionId: occurrence?.transactionId ?? null }
    })
    .sort((a, b) => Number(a.isPaid) - Number(b.isPaid) || a.dueOn.localeCompare(b.dueOn))
}
