import { describe, expect, it } from 'vitest'
import { loanStatus, type Loan } from '.'

const loan = (overrides: Partial<Loan>): Loan => ({
  id: 'l', personName: 'Ana', direction: 'owed_to_us', amountCents: 1000, paidCents: 0, currency: 'ARS',
  occurredOn: '2026-12-01', dueOn: '2026-12-31', ...overrides,
})

describe('loanStatus', () => {
  it('un pago parcial baja lo que falta', () => {
    expect(loanStatus(loan({ paidCents: 333 }), '2026-12-31')).toEqual({
      remainingCents: 667, percent: 33, isSettled: false, isOverdue: false,
    })
  })

  it('vence al cruzar de año, salvo que esté saldada o no tenga fecha', () => {
    expect(loanStatus(loan({}), '2027-01-01').isOverdue).toBe(true)
    expect(loanStatus(loan({ paidCents: 1000 }), '2027-01-01')).toMatchObject({ isOverdue: false, isSettled: true })
    expect(loanStatus(loan({ dueOn: null }), '2027-01-01').isOverdue).toBe(false)
  })
})
