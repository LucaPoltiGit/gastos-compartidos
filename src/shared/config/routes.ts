export const ROUTES = {
  home: '/',
  entries: '/movimientos',
  newEntry: '/movimientos/nuevo',
  editTransaction: '/movimientos/:id',
  installments: '/cuotas',
  editPlan: '/cuotas/:id',
  goals: '/metas',
  recurring: '/fijos',
  budgets: '/presupuestos',
  loans: '/deudas',
  settings: '/ajustes',
  more: '/mas',
  export: '/exportar',
  backup: '/copia',
  archive: '/archivar',
} as const

export const editTransactionPath = (id: string) => ROUTES.editTransaction.replace(':id', id)
export const editPlanPath = (id: string) => ROUTES.editPlan.replace(':id', id)

/** Nombres de los filtros en la dirección de Movimientos. */
export const ENTRY_PARAMS = { kind: 'tipo', categories: 'categorias', currency: 'moneda' } as const

export function entriesPath(filters: { kind?: string; categoryIds?: string[]; currency?: string }): string {
  const params = new URLSearchParams()
  if (filters.kind) params.set(ENTRY_PARAMS.kind, filters.kind)
  if (filters.categoryIds) params.set(ENTRY_PARAMS.categories, filters.categoryIds.join(','))
  if (filters.currency) params.set(ENTRY_PARAMS.currency, filters.currency)
  return `${ROUTES.entries}?${params.toString()}`
}
