import { describe, expect, it } from 'vitest'
import type { PaymentMethod } from '@/domain/ledger'
import { movementSchema, type MovementValues } from './movementSchema'

const method = (id: string, type: PaymentMethod['type']): PaymentMethod => ({
  id, name: id, type, ownerId: null, closingDay: null, dueDay: null, isArchived: false,
})
const schema = movementSchema([method('cash', 'cash'), method('visa', 'credit')])
const values = (overrides: Partial<MovementValues> = {}): MovementValues => ({
  kind: 'expense', amount: '100.000', currency: 'ARS', categoryId: 'food', date: '2026-12-28', paymentMethodId: 'cash',
  paidBy: 'luca', scope: 'shared', note: ' Pan ', count: '3', amountMode: 'total', firstDueMonth: '2027-01-01', ...overrides,
})
const issues = (overrides: Partial<MovementValues>) =>
  schema.safeParse(values(overrides)).error?.issues.map((issue) => issue.path[0])

describe('movementSchema', () => {
  it('sin crédito arma un movimiento en centavos', () => {
    expect(schema.parse(values())).toEqual({
      type: 'transaction',
      transaction: {
        kind: 'expense', cents: 10_000_000, currency: 'ARS', categoryId: 'food', date: '2026-12-28',
        paymentMethodId: 'cash', paidBy: 'luca', scope: 'shared', description: 'Pan',
      },
    })
  })

  it('con crédito arma una compra en cuotas', () => {
    expect(schema.parse(values({ paymentMethodId: 'visa' }))).toMatchObject({
      type: 'plan', plan: { totalCents: 10_000_000, count: 3, purchasedOn: '2026-12-28', firstDueMonth: '2027-01-01' },
    })
  })

  it('se puede cargar el valor de cada cuota', () => {
    const result = schema.parse(values({ paymentMethodId: 'visa', amountMode: 'installment', amount: '1.000,50' }))
    expect(result).toMatchObject({ plan: { totalCents: 300_150 } })
  })

  it('señala el campo que falta', () => {
    expect(issues({ amount: '' })).toEqual(['amount'])
    expect(issues({ amount: '0' })).toEqual(['amount'])
    expect(issues({ categoryId: '' })).toEqual(['categoryId'])
    expect(issues({ date: '' })).toEqual(['date'])
    expect(issues({ paymentMethodId: 'visa', count: '61' })).toEqual(['count'])
    expect(issues({ paymentMethodId: 'visa', amount: '0,02' })).toEqual(['amount'])
  })

  it('sin crédito no importa lo que diga cuotas', () => expect(issues({ count: '' })).toBeUndefined())
})
