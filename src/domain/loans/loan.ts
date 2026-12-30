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
  /** Con varias cuotas, es el vencimiento de la primera. */
  dueOn: DateString | null
  count: number
  /** Falso si al anotarla no entró ni salió plata: ahí cuentan solo los pagos. */
  movesCash: boolean
}
