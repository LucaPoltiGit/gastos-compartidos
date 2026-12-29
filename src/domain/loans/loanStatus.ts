import type { DateString } from '../dates'
import type { Currency } from '../money'

export type LoanDirection = 'owed_to_us' | 'we_owe'

export interface Loan {
  id: string
  personName: string
  direction: LoanDirection
  amountCents: number
  paidCents: number
  currency: Currency
  occurredOn: DateString
  dueOn: DateString | null
}

export interface LoanStatus {
  remainingCents: number
  percent: number
  isSettled: boolean
  isOverdue: boolean
}

const PERCENT = 100

export function loanStatus(loan: Loan, today: DateString): LoanStatus {
  const remainingCents = loan.amountCents - loan.paidCents
  const isSettled = remainingCents <= 0
  return {
    remainingCents,
    percent: Math.floor((loan.paidCents * PERCENT) / loan.amountCents),
    isSettled,
    isOverdue: !isSettled && loan.dueOn !== null && loan.dueOn < today,
  }
}
