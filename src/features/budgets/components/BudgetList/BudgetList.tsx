import { budgetStatus, type Budget } from '@/domain/budgets'
import { findById, type Category } from '@/domain/ledger'
import type { MonthlyTotal } from '@/domain/summary'
import { BudgetRow } from '../BudgetRow/BudgetRow'

interface BudgetListProps {
  budgets: Budget[]
  totals: MonthlyTotal[]
  categories: Category[]
  onEdit: (budget: Budget) => void
}

/** Lo más comprometido arriba: responde "¿en qué nos estamos pasando?". */
export function BudgetList({ budgets, totals, categories, onEdit }: BudgetListProps) {
  const rows = budgets
    .map((budget) => ({ budget, status: budgetStatus(budget, totals), category: findById(categories, budget.categoryId) }))
    .sort((a, b) => b.status.percent - a.status.percent)
  return (
    <ul>
      {rows.map(({ budget, status, category }) => category && (
        <BudgetRow key={budget.id} budget={budget} status={status} category={category} onEdit={() => onEdit(budget)} />
      ))}
    </ul>
  )
}
