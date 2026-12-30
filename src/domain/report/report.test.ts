import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../ledger'
import { buildReport, type ReportData } from '.'

const entry = (overrides: Partial<LedgerEntry>): LedgerEntry => ({
  id: 'e', source: 'transaction', sourceId: 'e', kind: 'expense', cents: 1050, currency: 'ARS', date: '2026-12-10',
  month: '2026-12-01', categoryId: 'c', paymentMethodId: 'm', paidBy: 'p', scope: 'shared', description: '=1+1',
  installment: null, ...overrides,
})
const data: ReportData = {
  totals: [
    { month: '2027-01-01', kind: 'income', categoryId: 'c', currency: 'ARS', cents: 5000 },
    { month: '2026-12-01', kind: 'expense', categoryId: 'c', currency: 'ARS', cents: 1583 },
    { month: '2026-12-01', kind: 'income', categoryId: 'c', currency: 'USD', cents: 700 },
  ],
  entries: [
    entry({}), entry({ id: 'i', kind: 'income', cents: 5000, date: '2027-01-02' }),
    entry({ id: 'q', source: 'installment', cents: 533, installment: { number: 1, count: 3 } }),
  ],
  plans: [],
  goals: [{ id: 'g', name: 'Viaje', icon: '', targetCents: 1000, currency: 'USD', deadline: null, completedAt: null, savedCents: 250 }],
  loans: [{ id: 'l', personName: 'Ana', direction: 'we_owe', amountCents: 900, paidCents: 300, currency: 'ARS', occurredOn: '2026-12-01', dueOn: null, count: 1, movesCash: true }],
}
const references = {
  categories: [{ id: 'c', name: 'Comida', icon: '', colorToken: '', kind: 'expense' as const, isArchived: false }], methods: [], members: [],
}
const sheets = buildReport({ data, references, today: '2026-12-28' })
const sheet = (name: string) => sheets.find((item) => item.name === name)

describe('buildReport', () => {
  it('arma las cinco hojas', () => {
    expect(sheets.map((item) => item.name)).toEqual(['Resumen', 'Movimientos', 'Cuotas', 'Metas', 'Deudas'])
    for (const { columns, rows, totals } of sheets) {
      for (const row of [...rows, ...totals]) expect(row).toHaveLength(columns.length)
    }
  })

  it('el resumen separa monedas y sus totales son fórmulas con el resultado puesto', () => {
    expect(sheet('Resumen')?.rows).toEqual([
      ['2026-12-01', 'ARS', 0, 15.83, 0, 0, { formula: 'C2-D2-E2-F2', result: -15.83 }],
      ['2027-01-01', 'ARS', 50, 0, 0, 0, { formula: 'C3-D3-E3-F3', result: 50 }],
      ['2026-12-01', 'USD', 7, 0, 0, 0, { formula: 'C4-D4-E4-F4', result: 7 }],
    ])
    const [ars] = sheet('Resumen')?.totals ?? []
    expect(ars?.[2]).toEqual({ formula: 'SUMIFS(C$2:C$4,B$2:B$4,"ARS")', result: 50 })
    expect(ars?.[6]).toEqual({ formula: 'C6-D6-E6-F6', result: 34.17 })
  })

  it('las cuotas no se repiten en movimientos, y entre las dos hojas dan el gasto del resumen', () => {
    expect(sheet('Movimientos')?.rows).toHaveLength(2)
    expect(sheet('Cuotas')?.rows).toHaveLength(1)
    const expense = sheet('Movimientos')?.totals.find((row) => row[0] === 'Total gastos ARS')?.at(-1)
    const installments = sheet('Cuotas')?.totals[0]?.at(-1)
    expect([expense, installments]).toMatchObject([{ result: 10.5 }, { result: 5.33 }])
  })

  it('calcula lo que falta de metas y deudas', () => {
    expect(sheet('Metas')?.rows[0]?.slice(4, 6)).toMatchObject([{ result: 7.5 }, { result: 0.25 }])
    expect(sheet('Deudas')?.rows[0]?.[5]).toEqual({ formula: 'D2-E2', result: 6 })
  })
})
