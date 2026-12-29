import { nameOf, type EntryKind, type LedgerEntry, type ReferenceData } from '../ledger'
import { CURRENCIES } from '../money'
import { sumWhere, toUnits } from './formulas'
import { REPORT_TEXTS as TEXTS } from './texts'
import type { ReportCell, ReportSheet } from './types'

const { headers } = TEXTS
const KIND_COLUMN = 'B'
const CURRENCY_COLUMN = 'H'
const AMOUNT_COLUMN = 'I'

const sum = (entries: LedgerEntry[]) => entries.reduce((acc, entry) => acc + entry.cents, 0)

/** Ingresos y gastos sin crédito. Las cuotas tienen su propia hoja: así nada figura dos veces. */
export function entriesSheet(entries: LedgerEntry[], { categories, methods, members }: ReferenceData): ReportSheet {
  const own = entries.filter((entry) => entry.source === 'transaction').sort((a, b) => a.date.localeCompare(b.date))
  const rows = own.map((entry): ReportCell[] => [
    entry.date, TEXTS.kinds[entry.kind], nameOf(categories, entry.categoryId), entry.description,
    nameOf(methods, entry.paymentMethodId), nameOf(members, entry.paidBy), TEXTS.scopes[entry.scope],
    entry.currency, toUnits(entry.cents),
  ])

  const kinds: EntryKind[] = ['income', 'expense']
  const totals = CURRENCIES.flatMap((currency) => kinds.flatMap((kind): ReportCell[][] => {
    const matching = own.filter((entry) => entry.currency === currency && entry.kind === kind)
    if (matching.length === 0) return []
    const conditions = [{ column: CURRENCY_COLUMN, value: currency }, { column: KIND_COLUMN, value: TEXTS.kinds[kind] }]
    const name = kind === 'income' ? headers.income : headers.expense
    const label = TEXTS.total(name.toLowerCase(), currency)
    return [[label, null, null, null, null, null, null, currency, sumWhere(AMOUNT_COLUMN, rows.length, conditions, sum(matching))]]
  }))

  const text = (header: string, width: number) => ({ header, type: 'text' as const, width })
  return {
    name: TEXTS.sheets.entries,
    columns: [
      { header: headers.date, type: 'date', width: 22 }, text(headers.kind, 11), text(headers.category, 20),
      text(headers.detail, 36), text(headers.method, 18), text(headers.person, 14), text(headers.scope, 14),
      text(headers.currency, 10), { header: headers.amount, type: 'money', width: 18 },
    ],
    rows, totals,
  }
}
