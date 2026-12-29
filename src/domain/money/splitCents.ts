/** Divide sin perder centavos: los que sobran van de a uno en las primeras partes. */
export function splitCents(totalCents: number, parts: number): number[] {
  const base = Math.floor(totalCents / parts)
  const rest = totalCents % parts
  return Array.from({ length: parts }, (_, index) => base + (index < rest ? 1 : 0))
}
