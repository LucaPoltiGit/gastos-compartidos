import { addDays, addMonths, dayInMonth, monthOf, type DateString } from '../dates'
import { totalsByCard, type InstallmentPlan } from '../installments'
import type { PaymentMethod } from '../ledger'
import { pendingInstallments, type Loan } from '../loans'
import type { Money } from '../money'
import { recurringForMonth, type RecurringOccurrence, type RecurringRule } from '../recurring'

export interface Due {
  id: string
  source: 'recurring' | 'card' | 'loan' | 'collection'
  name: string
  date: DateString
  isOverdue: boolean
  amounts: Money[]
  /** Solo en deudas en cuotas. */
  installment?: { number: number; count: number }
}

export interface DueSources {
  rules: RecurringRule[]
  occurrences: RecurringOccurrence[]
  plans: InstallmentPlan[]
  methods: PaymentMethod[]
  loans: Loan[]
}

function recurringDues({ rules, occurrences }: DueSources, months: string[], today: DateString): Due[] {
  return months.flatMap((month) => recurringForMonth(rules, occurrences, month, today))
    .filter((item) => !item.isPaid)
    .map(({ rule, dueOn, isOverdue }) => ({
      id: `${rule.id}-${dueOn}`, source: 'recurring', name: rule.description, date: dueOn, isOverdue,
      amounts: [{ cents: rule.estimatedCents, currency: rule.currency }],
    }))
}

/** La app no sabe si se pagó el resumen: después del vencimiento deja de mostrarlo. */
function cardDues({ plans, methods }: DueSources, months: string[], today: DateString): Due[] {
  return months.flatMap((month) => totalsByCard(plans, month).flatMap(({ paymentMethodId, totals }): Due[] => {
    const card = methods.find((method) => method.id === paymentMethodId)
    if (!card?.dueDay) return []
    const date = dayInMonth(month, card.dueDay)
    return [{ id: `${card.id}-${date}`, source: 'card', name: card.name, date, isOverdue: false, amounts: totals }]
  })).filter((due) => due.date >= today)
}

/** Se avisa lo que debemos y lo que nos deben, cuota por cuota. */
function loanDues({ loans }: DueSources, today: DateString): Due[] {
  return loans.flatMap((loan) => pendingInstallments(loan).flatMap(({ number, dueOn, remainingCents }): Due[] => {
    if (!dueOn) return []
    return [{
      id: `${loan.id}-${number}`, source: loan.direction === 'we_owe' ? 'loan' : 'collection', name: loan.personName,
      date: dueOn, isOverdue: dueOn < today, amounts: [{ cents: remainingCents, currency: loan.currency }],
      ...(loan.count > 1 && { installment: { number, count: loan.count } }),
    }]
  }))
}

/** Lo que hay que pagar o cobrar en los próximos días, más lo atrasado, en orden. */
export function upcomingDues(sources: DueSources, today: DateString, days: number): Due[] {
  const months = [monthOf(today), addMonths(monthOf(today), 1)]
  return [...recurringDues(sources, months, today), ...cardDues(sources, months, today), ...loanDues(sources, today)]
    .filter((due) => due.date <= addDays(today, days))
    .sort((a, b) => a.date.localeCompare(b.date))
}
