/** Lo oculto no se ofrece, salvo que el movimiento que se edita ya lo use. */
export const selectable = <T extends { id: string; isArchived: boolean }>(items: T[], usedId: string): T[] =>
  items.filter((item) => !item.isArchived || item.id === usedId)
