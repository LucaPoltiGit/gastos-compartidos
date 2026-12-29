import { expect, it } from 'vitest'
import { potSegments } from './potSegments'

const result = { incomeCents: 1000, expenseCents: 500, savingCents: 300, loanCents: 0, availableCents: 200 }

it('reparte el pozo y omite lo que no hubo', () => {
  expect(potSegments(result)).toEqual([
    { key: 'expense', percent: 50 }, { key: 'saving', percent: 30 }, { key: 'left', percent: 20 },
  ])
})

it('si se pasaron, el gasto ocupa todo', () => {
  const over = { incomeCents: 100, expenseCents: 400, savingCents: 0, loanCents: -50, availableCents: -250 }
  expect(potSegments(over)).toEqual([{ key: 'expense', percent: 100 }])
})

it('un mes sin nada no tiene partes', () => {
  expect(potSegments({ incomeCents: 0, expenseCents: 0, savingCents: 0, loanCents: 0, availableCents: 0 })).toEqual([])
})
