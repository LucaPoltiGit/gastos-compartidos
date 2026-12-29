import type { Budget } from '@/domain/budgets'

export type BudgetInput = Omit<Budget, 'id'>
