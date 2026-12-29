import { z } from 'zod'
import { amountSchema, CURRENCIES, formatMoney, type Currency } from '@/domain/money'
import { MAX_LONG_NAME_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { GOAL_TEXTS } from '../texts'

const MAX_ICON_LENGTH = 16

export const goalSchema = z.object({
  name: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_LONG_NAME_LENGTH),
  icon: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_ICON_LENGTH),
  targetCents: amountSchema(COMMON_TEXTS.invalidAmount),
  currency: z.enum(CURRENCIES),
  deadline: z.union([z.literal('').transform(() => null), z.iso.date(COMMON_TEXTS.invalidDate)]),
})

/** De dónde se puede retirar: una meta, o el ahorro sin meta de cada moneda. */
export type FindBalance = (goalId: string, currency: Currency) => number

export const savingsSchema = (findBalance: FindBalance) => z.object({
  direction: z.enum(['deposit', 'withdrawal']),
  goalId: z.string(),
  currency: z.enum(CURRENCIES),
  cents: amountSchema(COMMON_TEXTS.invalidAmount),
  cost: z.union([z.literal('').transform(() => null), amountSchema(COMMON_TEXTS.invalidAmount)]),
  date: z.iso.date(COMMON_TEXTS.invalidDate),
}).superRefine(({ direction, goalId, currency, cents }, context) => {
  const available = findBalance(goalId, currency)
  if (direction === 'deposit' || cents <= available) return
  const message = GOAL_TEXTS.notEnough(formatMoney({ cents: available, currency }))
  context.addIssue({ code: 'custom', path: ['cents'], message })
}).transform(({ goalId, cost, ...values }) => ({
  ...values,
  goalId: goalId || null,
  costArsCents: values.currency === 'USD' ? cost : null,
}))
