/** Nombres de los tokens de categoría. Los valores están en tokens.css. */
export const COLOR_TOKENS = [
  'category-1', 'category-2', 'category-3', 'category-4', 'category-5',
  'category-6', 'category-7', 'category-8', 'category-9', 'category-10',
] as const

export const colorVar = (token: string) => `var(--${token})`
