import { CURRENCIES, type Currency } from '../money'
import { monthResult, type MonthlyTotal, type MonthResult } from '../summary'
import { rowNumber, sumWhere, toUnits } from './formulas'
import { REPORT_TEXTS as TEXTS } from './texts'
import type { ReportCell, ReportSheet } from './types'

const { headers } = TEXTS
const AMOUNT_WIDTH = 18

/** Columna de Excel y dato que le corresponde. */
const AMOUNTS: { letter: string; key: Exclude<keyof MonthResult, 'availableCents'> }[] = [
  { letter: 'C', key: 'incomeCents' }, { letter: 'D', key: 'expenseCents' },
  { letter: 'E', key: 'savingCents' }, { letter: 'F', key: 'loanCents' },
]

const availableFormula = (row: number, cents: number) => ({ formula: `C${row}-D${row}-E${row}-F${row}`, result: toUnits(cents) })

function monthsWith(totals: MonthlyTotal[], currency: Currency): string[] {
  return [...new Set(totals.filter((item) => item.currency === currency).map((item) => item.month))].sort()
}

export function summarySheet(totals: MonthlyTotal[]): ReportSheet {
  const results = CURRENCIES.flatMap((currency) =>
    monthsWith(totals, currency).map((month) => ({ month, currency, result: monthResult(totals, month, currency) })))
  const rows = results.map(({ month, currency, result }, index): ReportCell[] => [
    month, currency, ...AMOUNTS.map(({ key }) => toUnits(result[key])), availableFormula(rowNumber(index), result.availableCents),
  ])

  const used = CURRENCIES.filter((currency) => results.some((item) => item.currency === currency))
  const totalRows = used.map((currency, index): ReportCell[] => {
    const own = results.filter((item) => item.currency === currency).map((item) => item.result)
    const sum = (key: keyof MonthResult) => own.reduce((acc, item) => acc + item[key], 0)
    const amounts = AMOUNTS.map(({ letter, key }) =>
      sumWhere(letter, rows.length, [{ column: 'B', value: currency }], sum(key)))
    // Los totales van después de una fila en blanco.
    const row = rowNumber(rows.length + 1 + index)
    return [TEXTS.total('', currency).replace('  ', ' '), currency, ...amounts, availableFormula(row, sum('availableCents'))]
  })

  const money = (header: string) => ({ header, type: 'money' as const, width: AMOUNT_WIDTH })
  return {
    name: TEXTS.sheets.summary,
    columns: [
      { header: headers.month, type: 'month', width: 16 }, { header: headers.currency, type: 'text', width: 10 },
      money(headers.income), money(headers.expense), money(headers.saving), money(headers.loan), money(headers.available),
    ],
    rows, totals: totalRows,
  }
}
