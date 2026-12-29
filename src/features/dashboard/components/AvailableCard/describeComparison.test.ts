import { expect, it } from 'vitest'
import { describeComparison } from './describeComparison'

const spent = (month: string, cents: number) => ({ month, kind: 'expense' as const, categoryId: 'c', currency: 'ARS' as const, cents })
const context = { month: '2027-01-01', currentMonth: '2027-02-01', currency: 'ARS' as const }

it('compara con el mes anterior, cruzando de año', () => {
  const totals = [spent('2026-12-01', 10_000), spent('2027-01-01', 7_500)]
  expect(describeComparison({ ...context, totals })).toBe('Gastaron $ 25 menos que en diciembre 2026 (−25 %).')
  expect(describeComparison({ ...context, totals, currentMonth: '2027-01-01' })).toContain('Hasta hoy')
})

it('sin gastos antes no inventa un porcentaje', () => {
  expect(describeComparison({ ...context, totals: [spent('2027-01-01', 5)] })).toContain('no hay con qué comparar')
})
