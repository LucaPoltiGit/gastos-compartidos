export const goalKeys = {
  goals: ['goals', 'list'] as const,
  balances: ['goals', 'balances'] as const,
  movements: (month: string) => ['goals', 'movements', month] as const,
}
