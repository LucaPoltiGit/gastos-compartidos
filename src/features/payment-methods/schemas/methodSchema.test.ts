import { expect, it } from 'vitest'
import { methodSchema } from './methodSchema'

const values = { name: 'Visa', type: 'credit', ownerId: '', closingDay: '24', dueDay: '5' }

it('convierte los días de una tarjeta', () => {
  expect(methodSchema.parse(values)).toEqual({ name: 'Visa', type: 'credit', ownerId: null, closingDay: 24, dueDay: 5 })
})

it.each(['', '0', '32', '1,5'])('rechaza el día "%s"', (closingDay) => {
  expect(methodSchema.safeParse({ ...values, closingDay }).success).toBe(false)
})

it('fuera de crédito ignora los días', () => {
  expect(methodSchema.parse({ ...values, type: 'cash', closingDay: 'x' })).toMatchObject({ closingDay: null, dueDay: null })
})
