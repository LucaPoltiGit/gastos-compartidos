import { CURRENCIES } from '../money'
import type { Loan, LoanDirection } from '../loans'
import { rowNumber, sumWhere, toUnits } from './formulas'
import { REPORT_TEXTS as TEXTS } from './texts'
import type { ReportCell, ReportSheet } from './types'

const { headers } = TEXTS
const DIRECTIONS: LoanDirection[] = ['owed_to_us', 'we_owe']
const missingCents = (loan: Loan) => loan.amountCents - loan.paidCents

/** Estado de hoy: no depende del período exportado. */
export function loansSheet(loans: Loan[]): ReportSheet {
  const rows = loans.map((loan, index): ReportCell[] => {
    const row = rowNumber(index)
    return [
      loan.personName, TEXTS.directions[loan.direction], loan.currency, toUnits(loan.amountCents), toUnits(loan.paidCents),
      { formula: `D${row}-E${row}`, result: toUnits(missingCents(loan)) }, loan.occurredOn, loan.dueOn,
    ]
  })
  const totals = CURRENCIES.flatMap((currency) => DIRECTIONS.flatMap((direction): ReportCell[][] => {
    const own = loans.filter((loan) => loan.currency === currency && loan.direction === direction)
    if (own.length === 0) return []
    const name = TEXTS.directions[direction]
    const conditions = [{ column: 'B', value: name }, { column: 'C', value: currency }]
    const total = sumWhere('F', rows.length, conditions, own.reduce((sum, loan) => sum + missingCents(loan), 0))
    return [[TEXTS.total(name.toLowerCase(), currency), name, currency, null, null, total, null, null]]
  }))
  const money = (header: string) => ({ header, type: 'money' as const, width: 18 })
  return {
    name: TEXTS.sheets.loans,
    columns: [
      { header: headers.person, type: 'text', width: 26 }, { header: headers.direction, type: 'text', width: 12 },
      { header: headers.currency, type: 'text', width: 10 }, money(headers.amount), money(headers.paid), money(headers.missing),
      { header: headers.date, type: 'date', width: 12 }, { header: headers.dueOn, type: 'date', width: 16 },
    ],
    rows, totals,
  }
}
