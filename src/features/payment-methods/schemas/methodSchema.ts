import { z } from 'zod'
import { PAYMENT_TYPES } from '@/domain/ledger'
import { MAX_NAME_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { METHOD_TEXTS } from '../texts'

const MAX_DAY = 31
const isDay = (text: string) => /^\d{1,2}$/.test(text) && Number(text) >= 1 && Number(text) <= MAX_DAY

/** Los días solo existen, y son obligatorios, en las tarjetas de crédito. */
export const methodSchema = z.object({
  name: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_NAME_LENGTH),
  type: z.enum(PAYMENT_TYPES),
  ownerId: z.string(),
  closingDay: z.string().trim(),
  dueDay: z.string().trim(),
}).superRefine((values, context) => {
  if (values.type !== 'credit') return
  for (const field of ['closingDay', 'dueDay'] as const) {
    if (!isDay(values[field])) context.addIssue({ code: 'custom', path: [field], message: METHOD_TEXTS.dayError })
  }
}).transform(({ closingDay, dueDay, ownerId, ...values }) => {
  const isCredit = values.type === 'credit'
  return {
    ...values,
    ownerId: ownerId || null,
    closingDay: isCredit ? Number(closingDay) : null,
    dueDay: isCredit ? Number(dueDay) : null,
  }
})
