import type { DateString, MonthString } from '../dates'
import type { Currency } from '../money'

export const ENTRY_KINDS = ['expense', 'income'] as const
export type EntryKind = (typeof ENTRY_KINDS)[number]

export const SCOPES = ['shared', 'personal'] as const
export type Scope = (typeof SCOPES)[number]

export const PAYMENT_TYPES = ['cash', 'debit', 'wallet', 'credit'] as const
export type PaymentType = (typeof PAYMENT_TYPES)[number]

export interface Member {
  id: string
  /** Null si comparte el correo con otra persona del hogar. */
  userId: string | null
  name: string
  colorToken: string
}

export interface Category {
  id: string
  name: string
  icon: string
  colorToken: string
  kind: EntryKind
  isArchived: boolean
}

export interface PaymentMethod {
  id: string
  name: string
  type: PaymentType
  ownerId: string | null
  closingDay: number | null
  dueDay: number | null
  isArchived: boolean
}

/** Un renglón que cuenta en el mes: un movimiento o una cuota. */
export interface LedgerEntry {
  id: string
  source: 'transaction' | 'installment'
  /** El movimiento o la compra que se abre al tocarlo. */
  sourceId: string
  kind: EntryKind
  cents: number
  currency: Currency
  date: DateString
  month: MonthString
  categoryId: string
  paymentMethodId: string
  paidBy: string
  scope: Scope
  description: string
  installment: { number: number; count: number } | null
}
