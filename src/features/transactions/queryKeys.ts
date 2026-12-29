export const transactionKeys = {
  month: (month: string) => ['transactions', 'month', month] as const,
  search: (text: string) => ['transactions', 'search', text] as const,
  detail: (id: string) => ['transactions', 'detail', id] as const,
  usage: ['transactions', 'usage'] as const,
}
