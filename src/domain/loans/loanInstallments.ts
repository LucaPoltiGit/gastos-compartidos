import { addMonths, dayInMonth, dayOf, monthOf, type DateString } from '../dates'
import { splitCents } from '../money'
import type { Loan } from './loan'

export interface LoanInstallment {
  number: number
  dueOn: DateString | null
  cents: number
  remainingCents: number
}

/** El mismo día de cada mes, o el último si ese día no existe. */
const dueDate = (first: DateString, index: number): DateString =>
  dayInMonth(addMonths(monthOf(first), index), dayOf(first))

/** Los pagos cubren las cuotas en orden, aunque no coincidan con el valor de una. */
export function loanInstallments({ amountCents, paidCents, count, dueOn }: Loan): LoanInstallment[] {
  let availableCents = paidCents
  return splitCents(amountCents, count).map((cents, index) => {
    const coveredCents = Math.min(cents, availableCents)
    availableCents -= coveredCents
    return { number: index + 1, dueOn: dueOn && dueDate(dueOn, index), cents, remainingCents: cents - coveredCents }
  })
}

export const pendingInstallments = (loan: Loan): LoanInstallment[] =>
  loanInstallments(loan).filter(({ remainingCents }) => remainingCents > 0)
