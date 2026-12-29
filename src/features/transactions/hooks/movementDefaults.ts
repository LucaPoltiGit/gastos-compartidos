import type { InstallmentPlan } from '@/domain/installments'
import type { LedgerEntry, Member, PaymentMethod } from '@/domain/ledger'
import { formatEditable } from '@/domain/money'
import { STORAGE_KEYS } from '@/shared/config/storage'
import type { MovementValues } from '../schemas/movementSchema'

const CREDIT_DEFAULTS = { count: '1', amountMode: 'total', firstDueMonth: '' } as const

function defaultMethod(methods: PaymentMethod[]): string {
  const last = localStorage.getItem(STORAGE_KEYS.lastPaymentMethod)
  return (methods.find((method) => method.id === last) ?? methods[0])?.id ?? ''
}

/** Todo completo salvo monto y categoría: así se carga en pocos segundos. */
export function newMovementValues(methods: PaymentMethod[], member: Member, today: string): MovementValues {
  return {
    ...CREDIT_DEFAULTS, kind: 'expense', amount: '', currency: 'ARS', categoryId: '', date: today,
    paymentMethodId: defaultMethod(methods), paidBy: member.id, scope: 'shared', note: '',
  }
}

export function transactionValues(entry: LedgerEntry): MovementValues {
  return {
    ...CREDIT_DEFAULTS, kind: entry.kind, amount: formatEditable(entry.cents), currency: entry.currency,
    categoryId: entry.categoryId, date: entry.date, paymentMethodId: entry.paymentMethodId,
    paidBy: entry.paidBy, scope: entry.scope, note: entry.description,
  }
}

export function planValues(plan: InstallmentPlan): MovementValues {
  return {
    kind: 'expense', amount: formatEditable(plan.totalCents), currency: plan.currency, categoryId: plan.categoryId,
    date: plan.purchasedOn, paymentMethodId: plan.paymentMethodId, paidBy: plan.paidBy, scope: plan.scope,
    note: plan.description, count: String(plan.count), amountMode: 'total', firstDueMonth: plan.firstDueMonth,
  }
}

/** Con un correo compartido, el celu de cada uno recuerda a quién suele elegir. */
export const rememberPayer = (id: string) => localStorage.setItem(STORAGE_KEYS.lastPayer, id)

export const rememberPaymentMethod = (id: string) => localStorage.setItem(STORAGE_KEYS.lastPaymentMethod, id)
