import { describe, expect, it } from 'vitest'
import { buildSchedule, commitmentsByMonth, planProgress, proposeFirstDueMonth, totalsByCard, type InstallmentPlan } from '.'

describe('proposeFirstDueMonth', () => {
  it.each([
    ['compra antes del cierre, vence el mes siguiente', '2026-11-20', 24, 5, '2026-12-01'],
    ['el día del cierre todavía entra', '2026-11-24', 24, 5, '2026-12-01'],
    ['después del cierre pasa un mes más y cruza de año', '2026-11-25', 24, 5, '2027-01-01'],
    ['compra a fin de año', '2026-12-28', 24, 5, '2027-02-01'],
    ['si vence después del cierre, es el mismo mes', '2026-12-03', 5, 20, '2026-12-01'],
    ['cierre 31 en un mes de 28 días', '2027-02-28', 31, 10, '2027-03-01'],
  ])('%s', (_, purchasedOn, closingDay, dueDay, expected) => {
    expect(proposeFirstDueMonth(purchasedOn, { closingDay, dueDay })).toBe(expected)
  })
})

describe('buildSchedule', () => {
  it('reparte los centavos y cruza de año', () => {
    expect(buildSchedule(10_000_000, 3, '2026-12-01')).toEqual([
      { number: 1, month: '2026-12-01', cents: 3_333_334 },
      { number: 2, month: '2027-01-01', cents: 3_333_333 },
      { number: 3, month: '2027-02-01', cents: 3_333_333 },
    ])
  })
})

const plan = (overrides: Partial<InstallmentPlan>): InstallmentPlan => {
  const base = {
    id: 'p', description: '', totalCents: 100, currency: 'ARS' as const, count: 3, purchasedOn: '2026-11-01',
    firstDueMonth: '2026-11-01', categoryId: 'c', paymentMethodId: 'visa', paidBy: 'm', scope: 'shared' as const, ...overrides,
  }
  const installments = buildSchedule(base.totalCents, base.count, base.firstDueMonth)
    .map((item) => ({ ...item, planId: base.id }))
  return { ...base, installments }
}

describe('compromisos', () => {
  it('suma por mes sin mezclar monedas', () => {
    const plans = [plan({}), plan({ id: 'q', count: 1, firstDueMonth: '2026-12-01' }), plan({ id: 'u', currency: 'USD' })]
    expect(commitmentsByMonth(plans, 'ARS', '2026-12-01', 3)).toEqual([
      { month: '2026-12-01', cents: 133 }, { month: '2027-01-01', cents: 33 }, { month: '2027-02-01', cents: 0 },
    ])
  })

  it('calcula lo que falta de una compra', () => {
    expect(planProgress(plan({}), '2026-12-01')).toEqual({
      pastCount: 1, remainingCents: 66, lastMonth: '2027-01-01', isActive: true,
    })
    expect(planProgress(plan({}), '2027-02-01').isActive).toBe(false)
  })

  it('totaliza por tarjeta', () => {
    const plans = [plan({}), plan({ id: 'q', paymentMethodId: 'master', currency: 'USD', count: 1 })]
    expect(totalsByCard(plans, '2026-11-01')).toEqual([
      { paymentMethodId: 'visa', totals: [{ cents: 34, currency: 'ARS' }] },
      { paymentMethodId: 'master', totals: [{ cents: 100, currency: 'USD' }] },
    ])
    expect(totalsByCard(plans, '2028-01-01')).toEqual([])
  })
})
