import type { DateString } from '../dates'
import type { Currency } from '../money'

export interface SavingsBalance {
  goalId: string | null
  currency: Currency
  cents: number
}

export interface SavingsMovement {
  id: string
  goalId: string | null
  direction: 'deposit' | 'withdrawal'
  cents: number
  currency: Currency
  /** Pesos que costaron los dólares, o que entraron al venderlos. */
  costArsCents: number | null
  date: DateString
}
