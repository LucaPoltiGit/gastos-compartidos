export const installmentKeys = {
  plans: ['installments', 'plans'] as const,
  plan: (id: string) => ['installments', 'plan', id] as const,
}
