import { expect, it } from 'vitest'
import type { Loan } from '@/domain/loans'
import { loanSchema, paymentSchema } from './loanSchemas'

const loan: Loan = {
  id: 'l', personName: 'Ana', direction: 'owed_to_us', amountCents: 100_000, paidCents: 40_000, currency: 'ARS',
  occurredOn: '2026-12-01', dueOn: null,
}

it('un pago puede ser parcial pero no pasarse', () => {
  const schema = paymentSchema(loan)
  expect(schema.parse({ cents: '600', date: '2026-12-28' }).cents).toBe(60_000)
  const error = schema.safeParse({ cents: '600,01', date: '2026-12-28' }).error
  expect(error?.issues[0]?.message).toContain('Faltan $ 600')
})

it('el total no puede quedar por debajo de lo ya pagado', () => {
  const values = { ...loan, dueOn: '', amountCents: '399' }
  expect(loanSchema(loan).safeParse(values).error?.issues[0]?.message).toContain('Ya se pagaron $ 400')
  expect(loanSchema(loan).parse({ ...values, amountCents: '400' })).toMatchObject({ amountCents: 40_000, dueOn: null })
})
