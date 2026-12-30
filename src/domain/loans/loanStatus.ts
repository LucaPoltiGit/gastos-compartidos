import type { DateString } from '../dates'
import type { Loan } from './loan'
import { pendingInstallments, type LoanInstallment } from './loanInstallments'

export interface LoanStatus {
  remainingCents: number
  percent: number
  isSettled: boolean
  isOverdue: boolean
  /** La próxima cuota sin cubrir. Null si está saldada. */
  next: LoanInstallment | null
}

const PERCENT = 100

export function loanStatus(loan: Loan, today: DateString): LoanStatus {
  const remainingCents = loan.amountCents - loan.paidCents
  const next = pendingInstallments(loan)[0] ?? null
  return {
    remainingCents,
    percent: Math.floor((loan.paidCents * PERCENT) / loan.amountCents),
    isSettled: remainingCents <= 0,
    isOverdue: Boolean(next?.dueOn && next.dueOn < today),
    next,
  }
}
