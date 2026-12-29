import { z } from 'zod'
import { amountSchema, CURRENCIES } from '@/domain/money'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { RECURRING_TEXTS } from '../texts'

const MAX_DAY = 31
const MAX_DESCRIPTION = 80
const isDay = (text: string) => /^\d{1,2}$/.test(text) && Number(text) >= 1 && Number(text) <= MAX_DAY

export const ruleSchema = z.object({
  description: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_DESCRIPTION),
  estimatedCents: amountSchema(COMMON_TEXTS.invalidAmount),
  currency: z.enum(CURRENCIES),
  dueDay: z.string().trim().refine(isDay, RECURRING_TEXTS.dayError).transform(Number),
  categoryId: z.string().min(1, COMMON_TEXTS.required),
  isActive: z.boolean(),
})

export const paymentSchema = z.object({
  cents: amountSchema(COMMON_TEXTS.invalidAmount),
  date: z.iso.date(COMMON_TEXTS.invalidDate),
  paymentMethodId: z.string().min(1, COMMON_TEXTS.required),
  paidBy: z.string(),
})
