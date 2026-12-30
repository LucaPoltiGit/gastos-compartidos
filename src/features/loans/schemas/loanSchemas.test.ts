import { expect, it } from 'vitest'
import type { Loan } from '@/domain/loans'
import { loanSchema, paymentSchema, toLoanValues } from './loanSchemas'

const loan: Loan = {
  id: 'l', personName: 'Ana', direction: 'owed_to_us', amountCents: 100_000, paidCents: 40_000, currency: 'ARS',
  occurredOn: '2026-12-01', dueOn: null, count: 1, movesCash: true,
}
const TODAY = '2026-12-29'

it('un pago puede ser parcial pero no pasarse', () => {
  const schema = paymentSchema(loan)
  expect(schema.parse({ cents: '600', date: '2026-12-28' }).cents).toBe(60_000)
  const error = schema.safeParse({ cents: '600,01', date: '2026-12-28' }).error
  expect(error?.issues[0]?.message).toContain('Faltan $ 600')
})

it('el total no puede quedar por debajo de lo ya pagado', () => {
  const values = { ...toLoanValues(loan, TODAY), amount: '399' }
  expect(loanSchema(loan).safeParse(values).error?.issues[0]?.message).toContain('Ya se pagaron $ 400')
  expect(loanSchema(loan).parse({ ...values, amount: '400' })).toMatchObject({ amountCents: 40_000, dueOn: null, movesCash: true })
})

it('6 cuotas de $ 15.000 a Mati', () => {
  const values = {
    ...toLoanValues(undefined, TODAY), personName: 'Mati', amount: '15.000', amountMode: 'installment' as const, count: '6',
  }
  expect(loanSchema().safeParse(values).error?.issues.map((issue) => issue.path[0])).toEqual(['dueOn'])
  expect(loanSchema().parse({ ...values, dueOn: '2027-01-10' })).toMatchObject({
    direction: 'we_owe', movesCash: false, amountCents: 9_000_000, count: 6, dueOn: '2027-01-10',
  })
})

it('al volver a una cuota, el monto escrito es el total', () => {
  const values = { ...toLoanValues(loan, TODAY), amount: '500', amountMode: 'installment' as const }
  expect(loanSchema().parse(values).amountCents).toBe(50_000)
  expect(loanSchema().safeParse({ ...values, count: '61' }).success).toBe(false)
})
