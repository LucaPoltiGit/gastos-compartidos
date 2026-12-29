import type { CategoryTotal } from '@/domain/summary'

export const OTHERS = { colorToken: 'category-10' } as const

export const sumGroup = (items: CategoryTotal[]) => ({
  cents: items.reduce((sum, item) => sum + item.cents, 0),
  percent: items.reduce((sum, item) => sum + item.percent, 0),
})
