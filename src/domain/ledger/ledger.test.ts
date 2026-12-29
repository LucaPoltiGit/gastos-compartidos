import { describe, expect, it } from 'vitest'
import { filterEntries, groupByDay, signedMoney, sortByUsage, type LedgerEntry } from '.'

const entry = (overrides: Partial<LedgerEntry>): LedgerEntry => ({
  id: 'a', source: 'transaction', sourceId: 'a', kind: 'expense', cents: 100, currency: 'ARS', date: '2026-12-28',
  month: '2026-12-01', categoryId: 'food', paymentMethodId: 'cash', paidBy: 'luca', scope: 'shared',
  description: '', installment: null, ...overrides,
})
const names: Record<string, string> = { food: 'Comida', health: 'Farmacia' }
const filter = (entries: LedgerEntry[], filters: Parameters<typeof filterEntries>[1]) =>
  filterEntries(entries, filters, (id) => names[id] ?? '').map((e) => e.id)

describe('filterEntries', () => {
  const entries = [
    entry({ id: '1', description: 'Café con Ana' }),
    entry({ id: '2', categoryId: 'health', scope: 'personal' }),
    entry({ id: '3', kind: 'income', currency: 'USD', paidBy: 'otro' }),
  ]

  it('busca en la nota y en la categoría, sin tildes ni mayúsculas', () => {
    expect(filter(entries, { text: 'CAFE' })).toEqual(['1'])
    expect(filter(entries, { text: 'farmácia ' })).toEqual(['2'])
  })

  it('combina filtros', () => {
    expect(filter(entries, {})).toEqual(['1', '2', '3'])
    expect(filter(entries, { kind: 'expense', scope: 'shared' })).toEqual(['1'])
    expect(filter(entries, { currency: 'USD', paidBy: 'otro' })).toEqual(['3'])
    expect(filter(entries, { categoryIds: ['health', 'x'] })).toEqual(['2'])
  })
})

describe('groupByDay', () => {
  it('ordena los días del más nuevo al más viejo, también entre años', () => {
    const groups = groupByDay([
      entry({ id: '1', date: '2026-12-31' }), entry({ id: '2', date: '2027-01-01' }), entry({ id: '3', date: '2026-12-31' }),
    ])
    expect(groups.map((g) => [g.date, g.entries.map((e) => e.id)])).toEqual([
      ['2027-01-01', ['2']], ['2026-12-31', ['1', '3']],
    ])
  })
})

describe('signedMoney', () => {
  it('resta gastos y suma ingresos', () => {
    expect(signedMoney(entry({}))).toEqual({ cents: -100, currency: 'ARS' })
    expect(signedMoney(entry({ kind: 'income' }))).toEqual({ cents: 100, currency: 'ARS' })
  })
})

describe('sortByUsage', () => {
  it('pone primero lo más usado y respeta el orden en los empates', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    expect(sortByUsage(items, ['c', 'b', 'c']).map((i) => i.id)).toEqual(['c', 'b', 'a'])
    expect(sortByUsage(items, []).map((i) => i.id)).toEqual(['a', 'b', 'c'])
  })
})
