export const recurringKeys = {
  rules: ['recurring', 'rules'] as const,
  occurrences: (month: string) => ['recurring', 'occurrences', month] as const,
}
