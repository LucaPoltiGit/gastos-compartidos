import { describe, expect, it } from 'vitest'
import { goalSchema, savingsSchema } from './goalSchemas'

describe('savingsSchema', () => {
  const schema = savingsSchema(() => 5000)
  const values = { direction: 'deposit', goalId: '', currency: 'USD', cents: '100', cost: '150.000', date: '2026-12-28' }

  it('guarda los pesos que costaron los dólares', () => {
    expect(schema.parse(values)).toMatchObject({ goalId: null, cents: 10_000, costArsCents: 15_000_000 })
    expect(schema.parse({ ...values, cost: '' }).costArsCents).toBeNull()
  })

  it('en pesos no hay costo aparte', () => {
    expect(schema.parse({ ...values, currency: 'ARS' }).costArsCents).toBeNull()
  })

  it('no deja retirar más de lo ahorrado', () => {
    expect(schema.safeParse({ ...values, direction: 'withdrawal', cents: '50' }).success).toBe(true)
    const error = schema.safeParse({ ...values, direction: 'withdrawal', cents: '50,01' }).error
    expect(error?.issues[0]?.message).toContain('Hay US$ 50 ahorrados')
  })
})

describe('goalSchema', () => {
  const values = { name: 'Viaje', icon: '✈️', targetCents: '1.000', currency: 'ARS', deadline: '' }

  it('la fecha es opcional', () => {
    expect(goalSchema.parse(values).deadline).toBeNull()
    expect(goalSchema.parse({ ...values, deadline: '2027-01-31' }).deadline).toBe('2027-01-31')
  })
})
