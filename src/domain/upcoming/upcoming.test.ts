import { expect, it } from 'vitest'
import { upcomingDues, type DueSources } from '.'

const sources: DueSources = {
  rules: [
    { id: 'luz', description: 'Luz', estimatedCents: 100, currency: 'ARS', dueDay: 20, categoryId: 'c', isActive: true, startMonth: '2026-12-01' },
    { id: 'gas', description: 'Gas', estimatedCents: 200, currency: 'ARS', dueDay: 3, categoryId: 'c', isActive: true, startMonth: '2026-12-01' },
  ],
  occurrences: [{ ruleId: 'gas', month: '2026-12-01', transactionId: null }],
  plans: [{
    id: 'p', description: '', totalCents: 90, currency: 'ARS', count: 1, purchasedOn: '2026-12-01', firstDueMonth: '2027-01-01',
    categoryId: 'c', paymentMethodId: 'visa', paidBy: 'm', scope: 'shared',
    installments: [{ planId: 'p', number: 1, month: '2027-01-01', cents: 90 }],
  }],
  methods: [{ id: 'visa', name: 'Visa', type: 'credit', ownerId: null, closingDay: 24, dueDay: 5, isArchived: false }],
  loans: [
    { id: 'l', personName: 'Ana', direction: 'we_owe', amountCents: 50, paidCents: 20, currency: 'USD', occurredOn: '2026-12-01', dueOn: '2027-01-02', count: 1, movesCash: true },
    { id: 'x', personName: 'Leo', direction: 'owed_to_us', amountCents: 50, paidCents: 0, currency: 'USD', occurredOn: '2026-12-01', dueOn: '2027-01-02', count: 1, movesCash: true },
  ],
}

it('junta fijos, tarjetas y deudas en orden, cruzando de año', () => {
  const dues = upcomingDues(sources, '2026-12-28', 15)
  expect(dues.map((due) => [due.name, due.date, due.isOverdue, due.amounts[0]?.cents])).toEqual([
    ['Luz', '2026-12-20', true, 100], ['Ana', '2027-01-02', false, 30],
    ['Leo', '2027-01-02', false, 50],
    ['Gas', '2027-01-03', false, 200], ['Visa', '2027-01-05', false, 90],
  ])
})

it('no se adelanta más allá de los días pedidos ni muestra resúmenes vencidos', () => {
  expect(upcomingDues(sources, '2026-12-28', 3).map((due) => due.name)).toEqual(['Luz'])
  expect(upcomingDues(sources, '2027-01-06', 3).map((due) => due.name)).not.toContain('Visa')
})

it('avisa cada cuota de una deuda, también las atrasadas, y distingue pagar de cobrar', () => {
  const loan = { personName: 'Mati', amountCents: 600, paidCents: 100, currency: 'ARS', occurredOn: '2026-11-01', count: 6, movesCash: false } as const
  const loans = [
    { ...loan, id: 'pagar', direction: 'we_owe' as const, dueOn: '2026-11-10' },
    { ...loan, id: 'cobrar', direction: 'owed_to_us' as const, dueOn: '2026-12-05' },
  ]
  const dues = upcomingDues({ rules: [], occurrences: [], plans: [], methods: [], loans }, '2026-12-28', 15)
  expect(dues.map((due) => [due.source, due.date, due.isOverdue, due.installment?.number])).toEqual([
    ['loan', '2026-12-10', true, 2], ['collection', '2027-01-05', false, 2], ['loan', '2027-01-10', false, 3],
  ])
})
