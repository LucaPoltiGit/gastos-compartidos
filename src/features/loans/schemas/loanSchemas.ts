import { z } from 'zod'
import type { DateString } from '@/domain/dates'
import type { Loan } from '@/domain/loans'
import { amountSchema, CURRENCIES, formatEditable, formatMoney, isValidCount, totalCents } from '@/domain/money'
import { MAX_AMOUNT_CENTS, MAX_LONG_NAME_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { LOAN_TEXTS as TEXTS } from '../texts'
import type { LoanInput } from '../types'

const loanValuesSchema = z.object({
  personName: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_LONG_NAME_LENGTH),
  direction: z.enum(['owed_to_us', 'we_owe']),
  origin: z.enum(['pending', 'cash']),
  amount: z.string(),
  amountMode: z.enum(['total', 'installment']),
  count: z.string().trim().refine(isValidCount, TEXTS.countError),
  currency: z.enum(CURRENCIES),
  occurredOn: z.iso.date(COMMON_TEXTS.invalidDate),
  dueOn: z.union([z.literal(''), z.iso.date(COMMON_TEXTS.invalidDate)]),
})
export type LoanValues = z.infer<typeof loanValuesSchema>

export const toLoanValues = (loan: Loan | undefined, today: DateString): LoanValues => ({
  personName: loan?.personName ?? '', direction: loan?.direction ?? 'we_owe', origin: loan?.movesCash ? 'cash' : 'pending',
  amount: loan ? formatEditable(loan.amountCents) : '', amountMode: 'total', count: String(loan?.count ?? 1),
  currency: loan?.currency ?? 'ARS', occurredOn: loan?.occurredOn ?? today, dueOn: loan?.dueOn ?? '',
})

/** Con una sola cuota el modo no se ve, así que el monto es el total. */
const readTotal = (values: LoanValues): number =>
  totalCents(values.count === '1' ? { ...values, amountMode: 'total' } : values) ?? 0

function amountError(cents: number, count: number, loan: Loan | undefined): string | null {
  if (cents < count) return COMMON_TEXTS.invalidAmount
  if (cents > MAX_AMOUNT_CENTS) return TEXTS.tooLarge
  if (loan && cents < loan.paidCents) return TEXTS.belowPaid(formatMoney({ cents: loan.paidCents, currency: loan.currency }))
  return null
}

export const loanSchema = (loan?: Loan) => loanValuesSchema.superRefine((values, context) => {
  const message = amountError(readTotal(values), Number(values.count), loan)
  if (message) context.addIssue({ code: 'custom', path: ['amount'], message })
  if (Number(values.count) > 1 && !values.dueOn) {
    context.addIssue({ code: 'custom', path: ['dueOn'], message: COMMON_TEXTS.invalidDate })
  }
}).transform((values): Omit<LoanInput, 'id'> => ({
  personName: values.personName, direction: values.direction, movesCash: values.origin === 'cash',
  amountCents: readTotal(values), count: Number(values.count), currency: values.currency,
  occurredOn: values.occurredOn, dueOn: values.dueOn || null,
}))

export const paymentSchema = ({ amountCents, paidCents, currency }: Loan) => {
  const remainingCents = amountCents - paidCents
  return z.object({
    cents: amountSchema(COMMON_TEXTS.invalidAmount).refine((cents) => cents <= remainingCents, {
      error: TEXTS.paymentTooHigh(formatMoney({ cents: remainingCents, currency })),
    }),
    date: z.iso.date(COMMON_TEXTS.invalidDate),
  })
}
