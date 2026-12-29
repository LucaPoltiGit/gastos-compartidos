/** Lo más usado primero. Lo que empata conserva su orden, así la grilla no salta. */
export function sortByUsage<T extends { id: string }>(items: T[], usedIds: string[]): T[] {
  const counts = new Map<string, number>()
  for (const id of usedIds) counts.set(id, (counts.get(id) ?? 0) + 1)
  return [...items].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0))
}
