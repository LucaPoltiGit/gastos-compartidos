import type { DateString } from '../dates'
import type { Currency } from '../money'

/** Plata que entró o salió por una deuda: el préstamo mismo o un pago. */
export interface LoanFlow {
  id: string
  loanId: string
  personName: string
  source: 'loan' | 'payment'
  kind: 'loan_out' | 'loan_in'
  cents: number
  currency: Currency
  date: DateString
}
