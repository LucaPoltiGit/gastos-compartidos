import { z } from 'zod'
import type { Loan } from '@/domain/loans'
import { amountSchema, CURRENCIES, formatMoney } from '@/domain/money'
import { MAX_LONG_NAME_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { LOAN_TEXTS } from '../texts'

const amount = amountSchema(COMMON_TEXTS.invalidAmount)

export const loanSchema = (loan?: Loan) => z.object({
  personName: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_LONG_NAME_LENGTH),
  direction: z.enum(['owed_to_us', 'we_owe']),
  amountCents: amount.refine((cents) => cents >= (loan?.paidCents ?? 0), {
    error: LOAN_TEXTS.belowPaid(formatMoney({ cents: loan?.paidCents ?? 0, currency: loan?.currency ?? 'ARS' })),
  }),
  currency: z.enum(CURRENCIES),
  occurredOn: z.iso.date(COMMON_TEXTS.invalidDate),
  dueOn: z.union([z.literal('').transform(() => null), z.iso.date(COMMON_TEXTS.invalidDate)]),
})

export const paymentSchema = ({ amountCents, paidCents, currency }: Loan) => {
  const remainingCents = amountCents - paidCents
  return z.object({
    cents: amount.refine((cents) => cents <= remainingCents, {
      error: LOAN_TEXTS.paymentTooHigh(formatMoney({ cents: remainingCents, currency })),
    }),
    date: z.iso.date(COMMON_TEXTS.invalidDate),
  })
}
