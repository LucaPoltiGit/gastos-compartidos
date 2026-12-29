import type { Currency } from '../money'
import type { EntryKind, LedgerEntry, Scope } from './types'

export interface EntryFilters {
  text?: string | undefined
  kind?: EntryKind | undefined
  currency?: Currency | undefined
  categoryIds?: string[] | undefined
  paymentMethodId?: string | undefined
  paidBy?: string | undefined
  scope?: Scope | undefined
}

/** Para comparar sin tildes ni mayúsculas: "farmácia" encuentra "Farmacia". */
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

const matches = <T>(wanted: T | undefined, actual: T) => wanted === undefined || wanted === actual

export function filterEntries(
  entries: LedgerEntry[],
  filters: EntryFilters,
  categoryName: (id: string) => string,
): LedgerEntry[] {
  const text = normalize(filters.text ?? '')
  return entries.filter((entry) =>
    matches(filters.kind, entry.kind)
    && matches(filters.currency, entry.currency)
    && matches(filters.paymentMethodId, entry.paymentMethodId)
    && matches(filters.paidBy, entry.paidBy)
    && matches(filters.scope, entry.scope)
    && (!filters.categoryIds || filters.categoryIds.includes(entry.categoryId))
    && normalize(`${entry.description} ${categoryName(entry.categoryId)}`).includes(text))
}
