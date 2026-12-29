export const BUDGET_TEXTS = {
  title: 'Presupuestos',
  add: 'Nuevo presupuesto',
  edit: 'Editar presupuesto',
  limit: 'Límite del mes',
  spentOf: (spent: string, limit: string) => `${spent} de ${limit}`,
  levels: {
    ok: (amount: string) => `Quedan ${amount}`,
    warning: (amount: string) => `Quedan ${amount}, están cerca del límite`,
    reached: () => 'Llegaron justo al límite',
    over: (amount: string) => `Se pasaron ${amount}`,
  },
  copyPrevious: (month: string) => `Copiar los de ${month}`,
  deleteTitle: '¿Borrar este presupuesto?',
  deleteMessage: 'Se borra solo el límite de este mes. Los gastos quedan como están.',
  emptyTitle: 'No hay presupuestos este mes',
  emptyDescription: 'Poné un límite a una categoría y la app les avisa antes de pasarse, al llegar al 80 %.',
} as const
