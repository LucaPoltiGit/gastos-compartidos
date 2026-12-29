import { nameOf, signedMoney, type LedgerEntry, type ReferenceData } from '@/domain/ledger'

export const SORT_COLUMNS = ['date', 'detail', 'category', 'method', 'person', 'amount'] as const
export type SortColumn = (typeof SORT_COLUMNS)[number]

export interface Sort {
  column: SortColumn
  isDescending: boolean
}

function compareBy(column: SortColumn, { categories, methods, members }: ReferenceData) {
  const text = (read: (entry: LedgerEntry) => string) => (a: LedgerEntry, b: LedgerEntry) =>
    read(a).localeCompare(read(b), 'es')
  const comparators = {
    date: text((entry) => entry.date),
    detail: text((entry) => entry.description),
    category: text((entry) => nameOf(categories, entry.categoryId)),
    method: text((entry) => nameOf(methods, entry.paymentMethodId)),
    person: text((entry) => nameOf(members, entry.paidBy)),
    // Ordenar pesos contra dólares no dice nada: primero se separan por moneda.
    amount: (a: LedgerEntry, b: LedgerEntry) =>
      a.currency.localeCompare(b.currency) || signedMoney(a).cents - signedMoney(b).cents,
  }
  return comparators[column]
}

export function sortEntries(entries: LedgerEntry[], { column, isDescending }: Sort, references: ReferenceData) {
  const compare = compareBy(column, references)
  return [...entries].sort((a, b) => (isDescending ? compare(b, a) : compare(a, b)))
}
