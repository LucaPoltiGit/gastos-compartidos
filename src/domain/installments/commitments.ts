import { addMonths, monthRange, type MonthString } from '../dates'
import { sumByCurrency, type Currency, type Money } from '../money'

export interface Installment {
  planId: string
  number: number
  month: MonthString
  cents: number
}

export interface InstallmentPlan {
  id: string
  description: string
  totalCents: number
  currency: Currency
  count: number
  purchasedOn: string
  firstDueMonth: MonthString
  categoryId: string
  paymentMethodId: string
  paidBy: string
  scope: 'shared' | 'personal'
  installments: Installment[]
}

/** Lo que se carga: las cuotas las arma la base. */
export type PlanInput = Omit<InstallmentPlan, 'id' | 'installments'>

export interface MonthCommitment {
  month: MonthString
  cents: number
}

/** Cuánto hay comprometido en cada uno de los próximos meses, en una moneda. */
export function commitmentsByMonth(
  plans: InstallmentPlan[], currency: Currency, firstMonth: MonthString, months: number,
): MonthCommitment[] {
  const installments = plans.filter((plan) => plan.currency === currency).flatMap((plan) => plan.installments)
  return monthRange(firstMonth, months).map((month) => ({
    month,
    cents: installments.filter((item) => item.month === month).reduce((sum, item) => sum + item.cents, 0),
  }))
}

export interface PlanProgress {
  /** Cuotas de meses anteriores al actual. */
  pastCount: number
  remainingCents: number
  lastMonth: MonthString
  isActive: boolean
}

export function planProgress(plan: InstallmentPlan, currentMonth: MonthString): PlanProgress {
  const pending = plan.installments.filter((item) => item.month >= currentMonth)
  return {
    pastCount: plan.installments.length - pending.length,
    remainingCents: pending.reduce((sum, item) => sum + item.cents, 0),
    lastMonth: addMonths(plan.firstDueMonth, plan.count - 1),
    isActive: pending.length > 0,
  }
}

export interface CardTotal {
  paymentMethodId: string
  totals: Money[]
}

/** Lo que vence en un mes, por tarjeta. */
export function totalsByCard(plans: InstallmentPlan[], month: MonthString): CardTotal[] {
  const cardIds = [...new Set(plans.map((plan) => plan.paymentMethodId))]
  return cardIds.flatMap((paymentMethodId) => {
    const own = plans.filter((plan) => plan.paymentMethodId === paymentMethodId)
    const due = own.flatMap(({ currency, installments }) =>
      installments.filter((item) => item.month === month).map(({ cents }) => ({ cents, currency })))
    return due.length > 0 ? [{ paymentMethodId, totals: sumByCurrency(due) }] : []
  })
}
