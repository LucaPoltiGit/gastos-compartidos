import type { RecurringRule } from '@/domain/recurring'

/** Sin id es un fijo nuevo. */
export type RuleInput = Omit<RecurringRule, 'id' | 'startMonth'> & { id?: string | undefined }

export interface PaymentInput {
  ruleId: string
  month: string
  cents: number
  date: string
  paymentMethodId: string
  paidBy: string
}
