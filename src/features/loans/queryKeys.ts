export const loanKeys = {
  all: ['loans', 'list'] as const,
  flows: (month: string) => ['loans', 'flows', month] as const,
}
