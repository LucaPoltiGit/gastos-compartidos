import type { Loan } from '@/domain/loans'

export type { LoanFlow } from '@/domain/loans'

/** Sin id es una deuda nueva. */
export type LoanInput = Omit<Loan, 'id' | 'paidCents'> & { id?: string | undefined }

export interface PaymentInput {
  loanId: string
  cents: number
  date: string
}
