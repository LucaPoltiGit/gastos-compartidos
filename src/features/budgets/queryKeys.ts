export const budgetKeys = {
  month: (month: string) => ['budgets', month] as const,
  totals: (month: string) => ['budgets', 'totals', month] as const,
}
