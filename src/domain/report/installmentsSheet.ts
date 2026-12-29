import { findById, nameOf, type LedgerEntry, type ReferenceData } from '../ledger'
import type { InstallmentPlan } from '../installments'
import { CURRENCIES } from '../money'
import { sumWhere, toUnits } from './formulas'
import { REPORT_TEXTS as TEXTS } from './texts'
import type { ReportCell, ReportSheet } from './types'

const { headers } = TEXTS

/** Las cuotas que vencen en el período, con la compra a la que pertenecen. */
export function installmentsSheet(entries: LedgerEntry[], plans: InstallmentPlan[], references: ReferenceData): ReportSheet {
  const own = entries.filter((entry) => entry.source === 'installment').sort((a, b) => a.date.localeCompare(b.date))
  const rows = own.map((entry): ReportCell[] => [
    entry.date, findById(plans, entry.sourceId)?.purchasedOn ?? null, entry.description,
    nameOf(references.categories, entry.categoryId), nameOf(references.methods, entry.paymentMethodId),
    entry.installment?.number ?? null, entry.installment?.count ?? null, entry.currency, toUnits(entry.cents),
  ])

  const totals = CURRENCIES.flatMap((currency): ReportCell[][] => {
    const matching = own.filter((entry) => entry.currency === currency)
    if (matching.length === 0) return []
    const cents = matching.reduce((sum, entry) => sum + entry.cents, 0)
    const total = sumWhere('I', rows.length, [{ column: 'H', value: currency }], cents)
    const label = TEXTS.total(TEXTS.sheets.installments.toLowerCase(), currency)
    return [[label, null, null, null, null, null, null, currency, total]]
  })

  return {
    name: TEXTS.sheets.installments,
    columns: [
      { header: headers.dueMonth, type: 'date', width: 20 }, { header: headers.purchase, type: 'date', width: 12 },
      { header: headers.detail, type: 'text', width: 36 }, { header: headers.category, type: 'text', width: 20 },
      { header: headers.card, type: 'text', width: 18 }, { header: headers.number, type: 'integer', width: 8 },
      { header: headers.count, type: 'integer', width: 6 }, { header: headers.currency, type: 'text', width: 10 },
      { header: headers.amount, type: 'money', width: 18 },
    ],
    rows, totals,
  }
}
