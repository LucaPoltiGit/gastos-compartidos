import { describe, expect, it } from 'vitest'
import { recurringForMonth, type RecurringRule } from '.'

const rule = (id: string, overrides: Partial<RecurringRule> = {}): RecurringRule => ({
  id, description: id, estimatedCents: 100, currency: 'ARS', dueDay: 10, categoryId: 'c', isActive: true,
  startMonth: '2026-11-01', ...overrides,
})

describe('recurringForMonth', () => {
  it('pone primero lo pendiente, ordenado por vencimiento', () => {
    const items = recurringForMonth(
      [rule('pagado', { dueDay: 1 }), rule('tarde', { dueDay: 31 }), rule('temprano')],
      [{ ruleId: 'pagado', month: '2027-02-01', transactionId: 't' }], '2027-02-01', '2027-02-15',
    )
    expect(items.map((i) => [i.rule.id, i.dueOn, i.isPaid, i.isOverdue])).toEqual([
      ['temprano', '2027-02-10', false, true], ['tarde', '2027-02-28', false, false], ['pagado', '2027-02-01', true, false],
    ])
  })

  it('no reclama meses anteriores a que existiera', () => {
    expect(recurringForMonth([rule('a')], [], '2026-10-01', '2026-12-01')).toEqual([])
  })

  it('un fijo pausado se ve solo donde se pagó', () => {
    const paused = [rule('a', { isActive: false })]
    const paid = [{ ruleId: 'a', month: '2026-11-01', transactionId: null }]
    expect(recurringForMonth(paused, paid, '2026-12-01', '2026-12-01')).toEqual([])
    expect(recurringForMonth(paused, paid, '2026-11-01', '2026-12-01')).toHaveLength(1)
  })
})
