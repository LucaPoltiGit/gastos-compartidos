import { describe, expect, it } from 'vitest'
import { loanInstallments, loanStatus, type Loan } from '.'

const loan = (overrides: Partial<Loan>): Loan => ({
  id: 'l', personName: 'Ana', direction: 'owed_to_us', amountCents: 1000, paidCents: 0, currency: 'ARS',
  occurredOn: '2026-12-01', dueOn: '2026-12-31', count: 1, movesCash: true, ...overrides,
})

describe('loanStatus', () => {
  it('un pago parcial baja lo que falta', () => {
    expect(loanStatus(loan({ paidCents: 333 }), '2026-12-31')).toMatchObject({
      remainingCents: 667, percent: 33, isSettled: false, isOverdue: false,
    })
  })

  it('vence al cruzar de año, salvo que esté saldada o no tenga fecha', () => {
    expect(loanStatus(loan({}), '2027-01-01').isOverdue).toBe(true)
    expect(loanStatus(loan({ paidCents: 1000 }), '2027-01-01')).toMatchObject({ isOverdue: false, isSettled: true })
    expect(loanStatus(loan({ dueOn: null }), '2027-01-01').isOverdue).toBe(false)
  })
})

describe('loanInstallments', () => {
  it('reparte sin perder centavos y vence el mismo día de cada mes, cruzando de año', () => {
    expect(loanInstallments(loan({ count: 3 }))).toEqual([
      { number: 1, dueOn: '2026-12-31', cents: 334, remainingCents: 334 },
      { number: 2, dueOn: '2027-01-31', cents: 333, remainingCents: 333 },
      { number: 3, dueOn: '2027-02-28', cents: 333, remainingCents: 333 },
    ])
  })

  it('un pago que pasa de una cuota sigue con la próxima', () => {
    const partial = loan({ count: 3, paidCents: 400 })
    expect(loanInstallments(partial).map((item) => item.remainingCents)).toEqual([0, 267, 333])
    expect(loanStatus(partial, '2027-01-31')).toMatchObject({ isOverdue: false, next: { number: 2, remainingCents: 267 } })
    expect(loanStatus(partial, '2027-02-01').isOverdue).toBe(true)
  })

  it('saldada no tiene próxima cuota', () => {
    expect(loanStatus(loan({ count: 3, paidCents: 1000 }), '2028-01-01')).toMatchObject({ isOverdue: false, next: null })
  })
})
