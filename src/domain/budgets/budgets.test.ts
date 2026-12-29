import { describe, expect, it } from 'vitest'
import { budgetStatus, type Budget } from '.'

const budget: Budget = { id: 'b', categoryId: 'c', month: '2026-12-01', limitCents: 1000, currency: 'ARS' }
const spent = (cents: number, overrides = {}) => [
  { month: '2026-12-01', kind: 'expense' as const, categoryId: 'c', currency: 'ARS' as const, cents, ...overrides },
]

describe('budgetStatus', () => {
  it.each([
    [799, 'ok', 79, 201], [800, 'warning', 80, 200], [999, 'warning', 99, 1],
    [1000, 'reached', 100, 0], [1001, 'over', 100, -1],
  ])('con %i gastados está en %s', (cents, level, percent, remainingCents) => {
    expect(budgetStatus(budget, spent(cents))).toEqual({ spentCents: cents, level, percent, remainingCents })
  })

  it('ignora otros meses, otras monedas y otras categorías', () => {
    const others = [...spent(1, { month: '2027-01-01' }), ...spent(1, { currency: 'USD' }), ...spent(1, { categoryId: 'x' })]
    expect(budgetStatus(budget, others).spentCents).toBe(0)
  })
})
