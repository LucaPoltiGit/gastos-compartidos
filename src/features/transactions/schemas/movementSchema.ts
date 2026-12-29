import { z } from 'zod'
import { CURRENCIES, parseMoney } from '@/domain/money'
import { ENTRY_KINDS, SCOPES, type PaymentMethod } from '@/domain/ledger'
import { MAX_AMOUNT_CENTS, MAX_INSTALLMENTS, MAX_NOTE_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { TRANSACTION_TEXTS as TEXTS } from '../texts'
import type { MovementInput } from '../types'
import { totalCents } from './totalCents'

/** Lo que hay en los campos, tal como se escribe. También es la forma del borrador guardado. */
export const movementValuesSchema = z.object({
  kind: z.enum(ENTRY_KINDS),
  amount: z.string(),
  currency: z.enum(CURRENCIES),
  categoryId: z.string(),
  date: z.string(),
  paymentMethodId: z.string(),
  paidBy: z.string(),
  scope: z.enum(SCOPES),
  note: z.string(),
  count: z.string(),
  amountMode: z.enum(['total', 'installment']),
  firstDueMonth: z.string(),
})
export type MovementValues = z.infer<typeof movementValuesSchema>

const isValidCount = (count: string) => /^\d{1,2}$/.test(count) && Number(count) >= 1 && Number(count) <= MAX_INSTALLMENTS

function toMovement(values: MovementValues, isCredit: boolean): MovementInput {
  const common = {
    currency: values.currency, categoryId: values.categoryId, paymentMethodId: values.paymentMethodId,
    paidBy: values.paidBy, scope: values.scope, description: values.note.trim(),
  }
  if (!isCredit) {
    const transaction = { ...common, kind: values.kind, cents: parseMoney(values.amount) ?? 0, date: values.date }
    return { type: 'transaction', transaction }
  }
  const { date, firstDueMonth, count } = values
  const plan = { ...common, totalCents: totalCents(values) ?? 0, count: Number(count), purchasedOn: date, firstDueMonth }
  return { type: 'plan', plan }
}

/** Las reglas de las cuotas se aplican solo si el medio elegido es una tarjeta de crédito. */
export function movementSchema(methods: PaymentMethod[]) {
  const isCredit = (id: string) => methods.find((method) => method.id === id)?.type === 'credit'
  return movementValuesSchema.extend({
    categoryId: z.string().min(1, TEXTS.chooseCategory),
    date: z.iso.date(COMMON_TEXTS.invalidDate),
    paymentMethodId: z.string().min(1, TEXTS.chooseMethod),
    note: z.string().max(MAX_NOTE_LENGTH),
  }).superRefine((values, context) => {
    const credit = isCredit(values.paymentMethodId)
    if (credit && !isValidCount(values.count)) {
      context.addIssue({ code: 'custom', path: ['count'], message: TEXTS.countError })
      return
    }
    const cents = credit ? totalCents(values) : parseMoney(values.amount)
    if (!cents || (credit && cents < Number(values.count))) {
      context.addIssue({ code: 'custom', path: ['amount'], message: COMMON_TEXTS.invalidAmount })
    } else if (cents > MAX_AMOUNT_CENTS) {
      context.addIssue({ code: 'custom', path: ['amount'], message: TEXTS.tooLarge })
    }
  }).transform((values) => toMovement(values, isCredit(values.paymentMethodId)))
}
