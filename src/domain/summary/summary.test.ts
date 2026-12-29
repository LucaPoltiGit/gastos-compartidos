import { describe, expect, it } from 'vitest'
import { compare, evolution, expensesByCategory, groupSmallCategories, monthResult, type MonthlyTotal } from '.'

const total = (kind: MonthlyTotal['kind'], cents: number, overrides: Partial<MonthlyTotal> = {}): MonthlyTotal => ({
  month: '2026-12-01', kind, categoryId: null, currency: 'ARS', cents, ...overrides,
})

describe('monthResult', () => {
  it('aplica la fórmula de disponible', () => {
    const totals = [
      total('income', 1000), total('expense', 300), total('expense', 100),
      total('saving_out', 200), total('saving_in', 50), total('loan_out', 80), total('loan_in', 30),
    ]
    expect(monthResult(totals, '2026-12-01', 'ARS')).toEqual({
      incomeCents: 1000, expenseCents: 400, savingCents: 150, loanCents: 50, availableCents: 400,
    })
  })

  it('no mezcla monedas ni meses, y puede dar negativo', () => {
    const totals = [
      total('expense', 10), total('income', 500, { currency: 'USD' }), total('income', 500, { month: '2027-01-01' }),
    ]
    expect(monthResult(totals, '2026-12-01', 'ARS').availableCents).toBe(-10)
  })
})

describe('expensesByCategory', () => {
  it('ordena de mayor a menor con su porcentaje', () => {
    const totals = [
      total('expense', 250, { categoryId: 'a' }), total('expense', 750, { categoryId: 'b' }),
      total('income', 999, { categoryId: 'c' }),
    ]
    expect(expensesByCategory(totals, '2026-12-01', 'ARS')).toEqual([
      { categoryId: 'b', cents: 750, percent: 75 }, { categoryId: 'a', cents: 250, percent: 25 },
    ])
  })
})

describe('groupSmallCategories', () => {
  const items = Array.from({ length: 9 }, (_, i) => ({ categoryId: String(i), cents: 9 - i, percent: 1 }))

  it('agrupa las menores sin perder ninguna', () => {
    const { main, others } = groupSmallCategories(items, 7)
    expect(main).toHaveLength(6)
    expect(others).toHaveLength(3)
    expect([...main, ...others]).toEqual(items)
  })

  it('no agrupa si entran todas', () => {
    expect(groupSmallCategories(items.slice(0, 7), 7).others).toEqual([])
  })
})

describe('evolution', () => {
  it('completa con cero y cruza de año', () => {
    const points = evolution([total('income', 5)], '2027-01-01', 3, 'ARS')
    expect(points).toEqual([
      { month: '2026-11-01', incomeCents: 0, expenseCents: 0 },
      { month: '2026-12-01', incomeCents: 5, expenseCents: 0 },
      { month: '2027-01-01', incomeCents: 0, expenseCents: 0 },
    ])
  })
})

describe('compare', () => {
  it('compara con el mes anterior', () => {
    expect(compare(150, 100)).toEqual({ differenceCents: 50, percent: 50 })
    expect(compare(66, 100)).toEqual({ differenceCents: -34, percent: -34 })
    expect(compare(66, 0)).toEqual({ differenceCents: 66, percent: null })
  })
})
