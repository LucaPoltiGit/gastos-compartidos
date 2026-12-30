import { expect, it } from 'vitest'
import { isValidCount, totalCents } from '.'

it('acepta el total o el valor de cada cuota', () => {
  expect(totalCents({ amount: '15.000', amountMode: 'installment', count: '6' })).toBe(9_000_000)
  expect(totalCents({ amount: '3.000,01', amountMode: 'total', count: '5' })).toBe(300_001)
  expect(totalCents({ amount: '', amountMode: 'total', count: '5' })).toBeNull()
})

it('las cuotas van de 1 a 60, sin decimales', () => {
  expect(['1', '60'].every(isValidCount)).toBe(true)
  expect(['0', '61', '1,5', '', '-2'].some(isValidCount)).toBe(false)
})
