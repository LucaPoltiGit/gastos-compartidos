import { z } from 'zod'
import { amountSchema, CURRENCIES } from '@/domain/money'
import { COMMON_TEXTS } from '@/shared/texts/common'

export const budgetSchema = z.object({
  categoryId: z.string().min(1, COMMON_TEXTS.required),
  limitCents: amountSchema(COMMON_TEXTS.invalidAmount),
  currency: z.enum(CURRENCIES),
})
